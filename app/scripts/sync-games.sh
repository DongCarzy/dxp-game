#!/usr/bin/env bash
# 把三个游戏的静态文件复制到 www/games/<name>/,供 Capacitor 打包
# 用法:在 app/ 目录下执行  bash scripts/sync-games.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(cd "$APP_DIR/.." && pwd)"
WWW="$APP_DIR/www/games"
mkdir -p "$WWW"

copy() {
  local name="$1"; shift
  local dest="$WWW/$name"
  rm -rf "$dest"
  mkdir -p "$dest"
  for src in "$@"; do
    [ -e "$ROOT/$name/$src" ] && cp -R "$ROOT/$name/$src" "$dest/"
  done
  echo "✔ 已同步 $name ($(find "$dest" -type f | wc -l | tr -d ' ') 个文件)"
}

# 光影魔法师:入口 index.html + src
# 光影魔法师:先把关卡 JSON 编译成 JS(老版本 WebView 不支持 JSON 模块导入)
node "$ROOT/light-prism-mage/scripts/build-levels.mjs" >/dev/null

# 光影魔法师:入口 index.html + src
copy light-prism-mage index.html src

# 怪兽密码箱:入口在 src/index.html,整个 src 目录即游戏
copy monster-cipher-vault src

# 小小汉堡工厂:入口 index.html + src
copy little-burger-factory index.html src

# 共享 UI 层(设计令牌 / UI 原语 / SVG 图标 / 首页按钮)→ www/shared/
rm -rf "$APP_DIR/www/shared"
mkdir -p "$APP_DIR/www/shared"
cp "$ROOT/shared/tokens.css" "$ROOT/shared/themes.css" "$ROOT/shared/ui.css" "$ROOT/shared/icons.js" "$ROOT/shared/home-button.js" "$APP_DIR/www/shared/"
echo "✔ 已同步 shared/ ($(find "$APP_DIR/www/shared" -type f | wc -l | tr -d ' ') 个文件)"

# 首页 + 更新脚本
cp "$APP_DIR/home/index.html" "$APP_DIR/www/index.html"
cp "$APP_DIR/home/update.js" "$APP_DIR/www/update.js"
echo "✔ 已更新首页 www/index.html + update.js"
