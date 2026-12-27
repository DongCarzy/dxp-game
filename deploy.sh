#!/usr/bin/env bash
#
# DXP 游戏盒 —— 一键部署(网页 + APK)
#
# 用法(仓库根目录):
#   ./deploy.sh                构建 APK → 发布到服务器 → 部署网页          (发新版)
#   ./deploy.sh --no-build     不重新构建,直接用 app/dist/ 里已有的 APK     (网页改动/补传)
#   ./deploy.sh --web          只部署网页,不碰 APK
#   NOTES="新增关卡" ./deploy.sh        带更新说明(App 内更新提示会显示)
#   ./deploy.sh --force        跳过版本号检查(不建议)
#
# 前置条件:
#   - 能 ssh 到服务器(deploy/deploy.sh 里的 SERVER,可用环境变量覆盖)
#   - 构建 APK 需要 JDK 21 + Android SDK(app/android/local.properties)
#
# 流程:
#   1. 读取 app/android/app/build.gradle 里的版本号
#   2. 和服务器上的 latest.json 比对,版本号没有变大就提示先改版本号
#   3. 构建 APK(app) → 打包到 app/dist/dxp-game-box-v<版本>.apk
#   4. 调用 deploy/deploy.sh:同步游戏 → 生成下载文件与版本清单 → 上传 → 健康检查
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
APP="$ROOT/app"
GRADLE="$APP/android/app/build.gradle"
SERVER="${SERVER:-deploy@8.146.206.196}"
NGINX_PORT="${NGINX_PORT:-8080}"

MODE="build"       # build | no-build | web
FORCE=0
for arg in "$@"; do
  case "$arg" in
    --web)       MODE="web" ;;
    --no-build)  MODE="no-build" ;;
    --force)     FORCE=1 ;;
    -h|--help)   sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "未知参数: $arg  (用 --help 查看用法)" >&2; exit 1 ;;
  esac
done

log()  { printf '\033[1;32m✔\033[0m %s\n' "$*"; }
info() { printf '\033[1;36m➜\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m⚠\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m✘\033[0m %s\n' "$*" >&2; exit 1; }

# ---------- 1. 读版本号 ----------
VERSION_NAME="$(grep -oE 'versionName "[^"]+"' "$GRADLE" | head -1 | cut -d'"' -f2)"
VERSION_CODE="$(grep -oE 'versionCode [0-9]+' "$GRADLE" | head -1 | awk '{print $2}')"
[ -n "$VERSION_NAME" ] && [ -n "$VERSION_CODE" ] || fail "无法从 app/android/app/build.gradle 读取版本号"
info "本地版本: v$VERSION_NAME (versionCode $VERSION_CODE)"

# ---------- 2. 版本号检查(仅发新版时) ----------
if [ "$MODE" = "build" ]; then
  REMOTE_JSON="$(curl -s --connect-timeout 5 "http://${SERVER#*@}:$NGINX_PORT/update/latest.json" || true)"
  if [ -n "$REMOTE_JSON" ]; then
    REMOTE_CODE="$(printf '%s' "$REMOTE_JSON" | grep -oE '"versionCode": *[0-9]+' | grep -oE '[0-9]+' || echo 0)"
    if [ "$REMOTE_CODE" -ge "$VERSION_CODE" ]; then
      if [ "$FORCE" = "1" ]; then
        warn "服务器上已是 versionCode $REMOTE_CODE,--force 强制覆盖(已安装的用户不会收到更新提示)"
      else
        fail "服务器上已经是 versionCode $REMOTE_CODE,请先把 app/android/app/build.gradle 里的 versionCode 改成更大的数字(例如 $((REMOTE_CODE + 1))),再重新执行"
      fi
    fi
  else
    warn "无法读取服务器版本清单(网络原因?),跳过版本号检查"
  fi
fi

# ---------- 3. 构建 APK ----------
if [ "$MODE" = "build" ]; then
  info "构建 APK(同步游戏 → cap sync → gradle assembleDebug)..."
  (cd "$APP" && npm run build 2>&1 | grep -E "✔|BUILD|错误|error:|FAIL" || true)
  (cd "$APP" && bash scripts/package-apk.sh)
elif [ "$MODE" = "no-build" ]; then
  ls "$APP"/dist/dxp-game-box-v*.apk >/dev/null 2>&1 || fail "app/dist/ 里没有 APK,请直接执行 ./deploy.sh 构建"
  log "使用已有 APK: $(ls -t "$APP"/dist/dxp-game-box-v*.apk | head -1 | xargs basename)"
fi

# ---------- 4. 部署 ----------
info "部署到服务器 $SERVER ..."
if [ "$MODE" = "web" ]; then
  PUBLISH_APK=0 bash "$ROOT/deploy/deploy.sh"
else
  PUBLISH_APK=1 NOTES="${NOTES:-}" bash "$ROOT/deploy/deploy.sh"
fi

# ---------- 5. 汇总 ----------
BASE_URL="http://${SERVER#*@}:$NGINX_PORT"
echo
log "全部完成 🎉"
if [ "$MODE" != "web" ] && [ -f "$ROOT/deploy/site/update/latest.json" ]; then
  echo "   App 内会提示更新到 v$VERSION_NAME,下载地址:"
  echo "     $(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["url"])' "$ROOT/deploy/site/update/latest.json")"
fi
echo "   网页: $BASE_URL/"
