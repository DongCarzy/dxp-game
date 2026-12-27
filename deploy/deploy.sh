#!/usr/bin/env bash
# 部署到服务器:上传 APK 发布目录(deploy/site/)、配置 Nginx、健康检查
# 由根目录 ./deploy.sh 调用,一般不单独执行。
#
# 服务器上只提供三样东西:
#   /                       手机安装页
#   /downloads/<file>.apk   APK 下载
#   /update/latest.json     App 自更新读取的版本清单
set -euo pipefail

SERVER="${SERVER:-deploy@8.146.206.196}"
REMOTE_DIR="${REMOTE_DIR:-/opt/dxp-games}"
# 对外端口。国内服务器 80/443 需域名备案,默认用 8080
NGINX_PORT="${NGINX_PORT:-8080}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITE="$ROOT/deploy/site"
LATEST_JSON="$SITE/update/latest.json"
SSH_OPTS=(-o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)

log()  { printf '\033[1;32m✔\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m✘\033[0m %s\n' "$*" >&2; exit 1; }

[ -f "$LATEST_JSON" ] || fail "未找到 $LATEST_JSON,请先执行 deploy/publish-apk.sh"
APK_FILE="$(grep -oE '"fileName": *"[^"]+"' "$LATEST_JSON" | cut -d'"' -f4)"

# ---------- 1. 上传 ----------
log "上传到 $SERVER:$REMOTE_DIR ..."
ssh "${SSH_OPTS[@]}" "$SERVER" "sudo mkdir -p '$REMOTE_DIR' && sudo chown deploy:deploy '$REMOTE_DIR'"
# 站点目录整体同步:--delete 清理旧版本 APK,服务器上只保留最新一版
rsync -az --delete -e "ssh ${SSH_OPTS[*]}" "$SITE/" "$SERVER:$REMOTE_DIR/www/"

# ---------- 2. 配置 Nginx 并 reload ----------
log "配置 Nginx ..."
rsync -az -e "ssh ${SSH_OPTS[*]}" "$ROOT/deploy/nginx.conf" "$SERVER:$REMOTE_DIR/nginx.conf"
ssh "${SSH_OPTS[@]}" "$SERVER" "set -e
  sed -i 's/__PORT__/$NGINX_PORT/g' '$REMOTE_DIR/nginx.conf'
  command -v nginx >/dev/null || { sudo apt-get update -qq && sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq nginx; }
  sudo rm -f /etc/nginx/sites-enabled/default
  sudo ln -sf '$REMOTE_DIR/nginx.conf' /etc/nginx/sites-enabled/dxp-games
  sudo nginx -t
  sudo systemctl enable nginx >/dev/null
  sudo systemctl reload nginx"

# ---------- 3. 健康检查 ----------
log "健康检查 ..."
sleep 1
HOST="${SERVER#*@}"
BASE_URL="http://$HOST:$NGINX_PORT"
for path in "" "update/latest.json" "downloads/$APK_FILE"; do
  code="$(ssh "${SSH_OPTS[@]}" "$SERVER" "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:$NGINX_PORT/$path")"
  [ "$code" = "200" ] || fail "服务器内部健康检查失败: /$path 返回 HTTP $code,请查看: ssh $SERVER 'sudo tail -n 50 /var/log/nginx/error.log'"
done
log "服务器内部检查通过"

if [ "$(curl -s -o /dev/null -w '%{http_code}' --connect-timeout 5 "$BASE_URL/" || true)" = "200" ]; then
  log "公网访问正常"
else
  printf '\033[1;33m⚠\033[0m 公网暂时无法访问 %s/ (TCP %s 端口不通)\n' "$BASE_URL" "$NGINX_PORT"
  printf '   请到阿里云控制台 -> ECS -> 安全组 -> 添加入方向规则: TCP %s 端口, 授权对象 0.0.0.0/0\n\n' "$NGINX_PORT"
fi

log "部署完成"
log "  安装页:   $BASE_URL/"
log "  APK 下载: $BASE_URL/downloads/$APK_FILE"
