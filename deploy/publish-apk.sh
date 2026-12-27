#!/usr/bin/env bash
# 把 dist/ 里最新的 APK 发布到网站:生成 deploy/site/downloads/<file>.apk 和 deploy/site/update/latest.json
# (放在 app/www 之外,避免 cap sync 把旧 APK 打进新 APK)
# 之后执行 deploy/deploy.sh 即会上传到服务器。
#
# 用法(仓库根目录):  bash deploy/publish-apk.sh
# 可选:              NOTES="修复了xx" bash deploy/publish-apk.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/app"
GRADLE="$APP/android/app/build.gradle"
SITE="${PUBLISH_DIR:-$ROOT/deploy/site}"   # 独立于 app/www
DOWNLOADS="$SITE/downloads"

# 发布地址(和 app/home/update.js 里的 UPDATE_BASE 保持一致)
PUBLIC_BASE="${PUBLIC_BASE:-http://8.146.206.196:8080}"

APK="$(ls -t "$APP"/dist/dxp-game-box-v*.apk 2>/dev/null | head -1 || true)"
[ -n "$APK" ] && [ -f "$APK" ] || { echo "✘ dist/ 里没有 APK，请先执行: cd app && npm run build && bash scripts/package-apk.sh" >&2; exit 1; }

VERSION_NAME="$(grep -oE 'versionName "[^"]+"' "$GRADLE" | head -1 | cut -d'"' -f2)"
VERSION_CODE="$(grep -oE 'versionCode [0-9]+' "$GRADLE" | head -1 | awk '{print $2}')"
[ -n "$VERSION_NAME" ] && [ -n "$VERSION_CODE" ] || { echo "✘ 无法从 build.gradle 读取版本号" >&2; exit 1; }

# APK 必须比 build.gradle 里的版本新或同时构建，避免发布了旧包却标成新版本
if [ "$APK" -ot "$GRADLE" ]; then
  echo "✘ APK ($(basename "$APK")) 比 build.gradle 旧，请重新构建后再发布" >&2
  exit 1
fi

FILE_NAME="$(basename "$APK")"
mkdir -p "$DOWNLOADS" "$SITE/update"
find "$DOWNLOADS" -name '*.apk' ! -name "$FILE_NAME" -delete   # 只保留最新
cp "$APK" "$DOWNLOADS/$FILE_NAME"

SIZE="$(stat -f%z "$DOWNLOADS/$FILE_NAME")"
if command -v shasum >/dev/null; then
  SHA="$(shasum -a 256 "$DOWNLOADS/$FILE_NAME" | awk '{print $1}')"
else
  SHA="$(sha256sum "$DOWNLOADS/$FILE_NAME" | awk '{print $1}')"
fi
PUBLISHED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
NOTES="${NOTES:-}"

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

echo "✔ 已发布 v$VERSION_NAME ($VERSION_CODE) -> deploy/site/downloads/$FILE_NAME"
echo "  清单: deploy/site/update/latest.json  sha256=${SHA:0:12}…"
echo "  现在执行  bash deploy/deploy.sh  上传到服务器"
