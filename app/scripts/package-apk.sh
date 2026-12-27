#!/usr/bin/env bash
# 把构建好的 APK 复制到 dist/，文件名带上版本号
# 用法:在 app/ 目录下执行  bash scripts/package-apk.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
GRADLE="$APP_DIR/android/app/build.gradle"
SRC="$APP_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
[ -f "$SRC" ] || { echo "✘ 未找到 APK，请先执行 npm run build" >&2; exit 1; }

VERSION_NAME="$(grep -oE 'versionName "[^"]+"' "$GRADLE" | head -1 | cut -d'"' -f2)"
VERSION_CODE="$(grep -oE 'versionCode [0-9]+' "$GRADLE" | head -1 | awk '{print $2}')"
[ -n "$VERSION_NAME" ] && [ -n "$VERSION_CODE" ] || { echo "✘ 无法从 build.gradle 读取版本号" >&2; exit 1; }

mkdir -p "$APP_DIR/dist"
# 文件名: dxp-game-box-v1.1-2.apk（版本名 + 版本号，版本号保证不同版本文件名不同）
OUT="$APP_DIR/dist/dxp-game-box-v${VERSION_NAME}-${VERSION_CODE}.apk"
cp "$SRC" "$OUT"
# 同步维护一个固定名字的软链，方便手动取用
ln -sf "$(basename "$OUT")" "$APP_DIR/dist/dxp-game-box-latest.apk"

echo "✔ 已打包 $OUT ($(du -h "$OUT" | cut -f1))"
