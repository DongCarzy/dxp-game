#!/usr/bin/env bash
# 一键部署 DXP 游戏到服务器(Nginx,静态站点)
# 用法:在仓库根目录执行  bash deploy/deploy.sh
#
# 流程:
#   1. 同步三个游戏源码到 app/www(复用 app/scripts/sync-games.sh)
#   2. rsync 上传 www 到服务器 /opt/dxp-games/www
#   3. 安装 Nginx 站点配置并 reload
#   4. 健康检查
set -euo pipefail

# ---------- 配置(可用环境变量覆盖) ----------
SERVER="${SERVER:-deploy@8.146.206.196}"
REMOTE_DIR="${REMOTE_DIR:-/opt/dxp-games}"
# 对外端口。国内服务器 80/443 需域名备案,默认用 8080
NGINX_PORT="${NGINX_PORT:-8080}"
# 是否发布 APK(0 = 只部署网页,不上传 downloads/ 和 update/)
PUBLISH_APK="${PUBLISH_APK:-1}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WWW="$ROOT/app/www"
# APK 与版本清单的本地发布目录(独立于 app/www,避免被打进 APK)
PUBLISH_DIR="$ROOT/deploy/site"
LATEST_JSON="$PUBLISH_DIR/update/latest.json"
SSH_OPTS=(-o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)
# 每个游戏的入口路径(相对站点根),用于最终健康检查
GAME_PATHS=(
  "games/light-prism-mage/index.html"
  "games/monster-cipher-vault/src/index.html"
  "games/little-burger-factory/index.html"
)
# 若存在 APK 发布清单,也纳入健康检查
[ "$PUBLISH_APK" = "1" ] && [ -f "$LATEST_JSON" ] && GAME_PATHS+=("update/latest.json")

log()  { printf '\033[1;32m✔\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m✘\033[0m %s\n' "$*" >&2; exit 1; }

# ---------- 1. 同步游戏到 www ----------
log "同步游戏源码到 app/www ..."
bash "$ROOT/app/scripts/sync-games.sh" >/dev/null
[ -f "$WWW/index.html" ] || fail "app/www/index.html 不存在"

# 若 dist/ 里有已打包的 APK,自动生成下载文件和版本清单(输出到 deploy/site/)
if [ "$PUBLISH_APK" = "1" ] && ls "$ROOT"/app/dist/dxp-game-box-v*.apk >/dev/null 2>&1; then
  log "发布 APK 到站点 ..."
  bash "$ROOT/deploy/publish-apk.sh" | sed 's/^/   /'
fi

# ---------- 2. 上传到服务器 ----------
log "上传到 $SERVER:$REMOTE_DIR ..."
ssh "${SSH_OPTS[@]}" "$SERVER" "sudo mkdir -p '$REMOTE_DIR' && sudo chown deploy:deploy '$REMOTE_DIR'"
# 网页文件:--delete 清理已删除的旧文件,但不动 downloads/ 和 update/(它们由下面单独同步)
rsync -az --delete --exclude 'downloads/' --exclude 'update/' -e "ssh ${SSH_OPTS[*]}" "$WWW/" "$SERVER:$REMOTE_DIR/www/"
# APK 与版本清单:各自目录内 --delete,服务器上只保留最新一版
if [ "$PUBLISH_APK" = "1" ] && [ -d "$PUBLISH_DIR" ]; then
  rsync -az --delete -e "ssh ${SSH_OPTS[*]}" "$PUBLISH_DIR/downloads/" "$SERVER:$REMOTE_DIR/www/downloads/"
  rsync -az --delete -e "ssh ${SSH_OPTS[*]}" "$PUBLISH_DIR/update/" "$SERVER:$REMOTE_DIR/www/update/"
fi

# ---------- 3. 安装 Nginx 配置并 reload ----------
log "配置 Nginx ..."
rsync -az -e "ssh ${SSH_OPTS[*]}" "$ROOT/deploy/nginx.conf" "$SERVER:$REMOTE_DIR/nginx.conf"
ssh "${SSH_OPTS[@]}" "$SERVER" "set -e
  # 把配置里的端口占位符替换成实际端口
  sed -i 's/__PORT__/$NGINX_PORT/g' '$REMOTE_DIR/nginx.conf'
  command -v nginx >/dev/null || { sudo apt-get update -qq && sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq nginx; }
  sudo rm -f /etc/nginx/sites-enabled/default
  sudo ln -sf '$REMOTE_DIR/nginx.conf' /etc/nginx/sites-enabled/dxp-games
  sudo nginx -t
  sudo systemctl enable nginx >/dev/null
  sudo systemctl reload nginx"

# ---------- 4. 健康检查 ----------
log "健康检查 ..."
sleep 1
HOST="${SERVER#*@}"
check() { # $1=URL ; 返回 http 状态码
  curl -s -o /dev/null -w '%{http_code}' --connect-timeout 5 "$1" || true
}

# 1) 服务器内部检查(必过)
for path in "" "${GAME_PATHS[@]}"; do
  code="$(ssh "${SSH_OPTS[@]}" "$SERVER" "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:$NGINX_PORT/$path")"
  [ "$code" = "200" ] || fail "服务器内部健康检查失败: /$path 返回 HTTP $code,请查看: ssh $SERVER 'sudo tail -n 50 /var/log/nginx/error.log'"
done
log "服务器内部检查通过"

# 2) 公网检查(失败通常是云厂商安全组未放行 80 端口)
BASE_URL="http://$HOST:$NGINX_PORT"
if [ "$(check "$BASE_URL/")" = "200" ]; then
  log "公网访问正常"
else
  printf '\033[1;33m⚠\033[0m 公网暂时无法访问 %s/ (TCP %s 端口不通)\n' "$BASE_URL" "$NGINX_PORT"
  printf '   请到阿里云控制台 -> ECS -> 安全组 -> 添加入方向规则: TCP %s 端口, 授权对象 0.0.0.0/0\n' "$NGINX_PORT"
  printf '   放行后可用临时隧道先预览: ssh -L 8080:127.0.0.1:%s %s  然后打开 http://localhost:8080/\n\n' "$NGINX_PORT" "$SERVER"
fi

log "部署完成: $BASE_URL/"
log "  首页:         $BASE_URL/"
log "  光影魔法师:   $BASE_URL/games/light-prism-mage/"
log "  怪兽密码箱:   $BASE_URL/games/monster-cipher-vault/src/"
log "  小小汉堡工厂: $BASE_URL/games/little-burger-factory/"
if [ "$PUBLISH_APK" = "1" ] && [ -f "$LATEST_JSON" ]; then
  log "  APK 下载:     $(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["url"])' "$LATEST_JSON" 2>/dev/null || echo "$BASE_URL/downloads/")"
fi
