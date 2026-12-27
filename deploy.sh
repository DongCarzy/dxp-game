#!/usr/bin/env bash
#
# DXP 游戏盒 —— 一键发布安卓新版
#
# 用法(仓库根目录):
#   ./deploy.sh                构建 APK → 发布到服务器(用户打开 App 即可自动更新)
#   ./deploy.sh --no-build     不重新构建,直接用 app/dist/ 里已有的 APK
#   NOTES="新增关卡" ./deploy.sh        带更新说明(App 内更新提示和安装页都会显示)
#   ./deploy.sh --force        跳过版本号检查(仅在服务器上的版本还没人安装时使用)
#
# 前置条件:
#   - 能 ssh 到服务器(deploy/deploy.sh 里的 SERVER,可用环境变量覆盖)
#   - 构建 APK 需要 JDK 21 + Android SDK(app/android/local.properties)
#
# 流程:
#   1. 读取 app/android/app/build.gradle 里的版本号
#   2. 和服务器上的 latest.json 比对,版本号没有变大就提示先改版本号
#   3. 构建 APK(同步游戏 → cap sync → gradle)→ 打包到 app/dist/dxp-game-box-v<版本>.apk
#   4. deploy/publish-apk.sh:生成 APK 下载文件、版本清单、安装页
#   5. deploy/deploy.sh:上传 → 配置 Nginx → 健康检查
#   6. 把 APK 复制到桌面,方便手动安装
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
APP="$ROOT/app"
GRADLE="$APP/android/app/build.gradle"
SERVER="${SERVER:-deploy@8.146.206.196}"
NGINX_PORT="${NGINX_PORT:-8080}"
# 构建后是否复制 APK 到桌面(0 关闭)
COPY_TO_DESKTOP="${COPY_TO_DESKTOP:-1}"

MODE="build"       # build | no-build
FORCE=0
for arg in "$@"; do
  case "$arg" in
    --no-build)  MODE="no-build" ;;
    --force)     FORCE=1 ;;
    -h|--help)   sed -n '2,18p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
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

# ---------- 2. 版本号检查 ----------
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

# ---------- 3. 构建 APK ----------
if [ "$MODE" = "build" ]; then
  info "构建 APK(同步游戏 → cap sync → gradle assembleDebug)..."
  (cd "$APP" && npm run build 2>&1 | grep -E "✔|BUILD|错误|error:|FAIL" || true)
  (cd "$APP" && bash scripts/package-apk.sh)
else
  ls "$APP"/dist/dxp-game-box-v*.apk >/dev/null 2>&1 || fail "app/dist/ 里没有 APK,请直接执行 ./deploy.sh 构建"
  log "使用已有 APK: $(ls -t "$APP"/dist/dxp-game-box-v*.apk | head -1 | xargs basename)"
fi

# ---------- 4. 发布 + 部署 ----------
info "生成发布文件 ..."
PUBLISH_DIR="$ROOT/deploy/site" NOTES="${NOTES:-}" bash "$ROOT/deploy/publish-apk.sh" | sed 's/^/   /'
info "部署到服务器 $SERVER ..."
bash "$ROOT/deploy/deploy.sh"

# ---------- 5. 汇总 ----------
BASE_URL="http://${SERVER#*@}:$NGINX_PORT"
APK_PATH="$ROOT/deploy/site/downloads/dxp-game-box-v${VERSION_NAME}-${VERSION_CODE}.apk"
echo
log "全部完成 🎉  v$VERSION_NAME ($VERSION_CODE)"
echo "   已安装用户打开 App 即会提示更新"
echo "   安装页: $BASE_URL/"
echo "   下载:   $BASE_URL/downloads/$(basename "$APK_PATH")"
if [ "$COPY_TO_DESKTOP" = "1" ] && [ -f "$APK_PATH" ]; then
  cp "$APK_PATH" "$HOME/Desktop/DXP游戏盒-v${VERSION_NAME}.apk"
  log "APK 已复制到桌面: ~/Desktop/DXP游戏盒-v${VERSION_NAME}.apk"
fi
