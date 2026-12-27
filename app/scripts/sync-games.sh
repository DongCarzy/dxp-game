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
copy light-prism-mage index.html src

# 怪兽密码箱:入口在 src/index.html,整个 src 目录即游戏
copy monster-cipher-vault src

# 小小汉堡工厂:入口 index.html + src
copy little-burger-factory index.html src

# 首页
cp "$APP_DIR/home/index.html" "$APP_DIR/www/index.html"
echo "✔ 已更新首页 www/index.html"
