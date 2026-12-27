#!/usr/bin/env bash
# 把 app/dist/ 里最新的 APK 发布到 deploy/site/,供服务器提供:
#   /downloads/<file>.apk     APK 文件
#   /update/latest.json       版本清单(App 自更新读取)
#   /index.html               手机安装页(显示最新版本与下载按钮)
# 之后执行 ./deploy.sh 即会上传到服务器。
#
# 用法(仓库根目录):  bash deploy/publish-apk.sh
# 可选:              NOTES="修复了xx" bash deploy/publish-apk.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/app"
GRADLE="$APP/android/app/build.gradle"
SITE="${PUBLISH_DIR:-$ROOT/deploy/site}"
DOWNLOADS="$SITE/downloads"

# 公开地址(与 app/home/update.js 里的 UPDATE_BASE 保持一致)
PUBLIC_BASE="${PUBLIC_BASE:-http://8.146.206.196:8080}"

APK="$(ls -t "$APP"/dist/dxp-game-box-v*.apk 2>/dev/null | head -1 || true)"
[ -n "$APK" ] && [ -f "$APK" ] || { echo "✘ app/dist/ 里没有 APK,请先执行 ./deploy.sh 构建" >&2; exit 1; }

VERSION_NAME="$(grep -oE 'versionName "[^"]+"' "$GRADLE" | head -1 | cut -d'"' -f2)"
VERSION_CODE="$(grep -oE 'versionCode [0-9]+' "$GRADLE" | head -1 | awk '{print $2}')"
[ -n "$VERSION_NAME" ] && [ -n "$VERSION_CODE" ] || { echo "✘ 无法从 build.gradle 读取版本号" >&2; exit 1; }

# APK 必须比 build.gradle 的新,避免把旧包标成新版本
if [ "$APK" -ot "$GRADLE" ]; then
  echo "✘ APK ($(basename "$APK")) 比 build.gradle 旧,请重新构建后再发布" >&2
  exit 1
fi

FILE_NAME="$(basename "$APK")"
mkdir -p "$DOWNLOADS" "$SITE/update"
find "$DOWNLOADS" -name '*.apk' ! -name "$FILE_NAME" -delete   # 只保留最新一版
cp "$APK" "$DOWNLOADS/$FILE_NAME"

SIZE="$(stat -f%z "$DOWNLOADS/$FILE_NAME")"
if command -v shasum >/dev/null; then
  SHA="$(shasum -a 256 "$DOWNLOADS/$FILE_NAME" | awk '{print $1}')"
else
  SHA="$(sha256sum "$DOWNLOADS/$FILE_NAME" | awk '{print $1}')"
fi
PUBLISHED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
NOTES="${NOTES:-}"
SIZE_MB="$(awk "BEGIN { printf \"%.1f\", $SIZE / 1048576 }")"
DATE_CN="$(TZ=Asia/Shanghai date +%Y-%m-%d)"

cat > "$SITE/update/latest.json" <<EOF
{
  "versionCode": $VERSION_CODE,
  "versionName": "$VERSION_NAME",
  "fileName": "$FILE_NAME",
  "url": "$PUBLIC_BASE/downloads/$FILE_NAME",
  "size": $SIZE,
  "sha256": "$SHA",
  "notes": "$NOTES",
  "publishedAt": "$PUBLISHED_AT"
}
EOF

# 手机安装页:扫码/打开链接即可安装最新版
cat > "$SITE/index.html" <<EOF
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>DXP 游戏盒 · 安装</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: ui-rounded, "PingFang SC", "Microsoft YaHei", sans-serif; color: #431407;
    background: linear-gradient(160deg, #fff7ed 0%, #fde68a 55%, #fbcfe8 100%);
    min-height: 100vh; display: flex; flex-direction: column; align-items: center;
    padding: calc(env(safe-area-inset-top, 0px) + 32px) 20px calc(env(safe-area-inset-bottom, 0px) + 32px); }
  h1 { font-size: 30px; letter-spacing: 2px; margin: 18px 0 6px; }
  .sub { font-size: 14px; opacity: .7; }
  .card { width: 100%; max-width: 420px; background: #fff; border-radius: 24px; padding: 24px 22px; margin-top: 24px;
    box-shadow: 0 10px 24px rgba(67,20,7,.12); text-align: center; }
  .ver { font-size: 40px; font-weight: 800; color: #b45309; }
  .meta { font-size: 13px; opacity: .65; margin-top: 6px; }
  .notes { font-size: 14px; line-height: 1.6; margin-top: 14px; text-align: left; background: #fffbeb; border-radius: 12px; padding: 10px 12px; }
  a.btn { display: block; margin-top: 20px; padding: 16px; border-radius: 999px; background: #f59e0b; color: #431407;
    font-size: 18px; font-weight: 800; text-decoration: none; box-shadow: inset 0 -5px 0 rgba(0,0,0,.15); }
  a.btn:active { transform: scale(.98); }
  .tip { font-size: 12px; opacity: .6; margin-top: 18px; line-height: 1.6; text-align: center; max-width: 420px; }
</style>
</head>
<body>
  <div style="font-size:60px">🎮</div>
  <h1>DXP 游戏盒</h1>
  <div class="sub">光影魔法师 · 怪兽密码箱 · 小小汉堡工厂</div>
  <div class="card">
    <div class="sub">最新版本</div>
    <div class="ver">v$VERSION_NAME</div>
    <div class="meta">$SIZE_MB MB · $DATE_CN 发布</div>
    ${NOTES:+<div class="notes">$NOTES</div>}
    <a class="btn" href="downloads/$FILE_NAME">下载安装</a>
  </div>
  <div class="tip">安装时如提示「不允许安装未知应用」,请选择允许。<br>已安装旧版本的用户打开 App 即可自动更新,无需重新下载。</div>
</body>
</html>
EOF

echo "✔ 已发布 v$VERSION_NAME ($VERSION_CODE) -> deploy/site/downloads/$FILE_NAME"
echo "  清单: deploy/site/update/latest.json  sha256=${SHA:0:12}…  安装页: deploy/site/index.html"
