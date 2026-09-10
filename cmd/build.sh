#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Memory-optimized using Bun (native Zig compiler)
# 使用国内源加速安装

set -e  # 遇到错误立即退出

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\e[0;36m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; }
step()  { echo -e "${CYAN}[$*]${NC}"; }

# ── 0. Resolve project root ─────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT" || { error "Cannot cd to $PROJECT_ROOT"; exit 1; }

echo "========================================"
echo "  HOTTOL Build (Bun - Memory Optimized)"
echo "  Project: $(pwd)"
echo "========================================"
echo

# ── 1. 设置国内源 ───────────────────────────────────────────────────────
step "Configuring China mirrors"
export npm_config_registry=https://registry.npmmirror.com
export BUN_CONFIG_REGISTRY=https://registry.npmmirror.com

# ── 2. 检测/安装 Bun ─────────────────────────────────────────────────────
step "Checking Bun"
if ! command -v bun &>/dev/null; then
    info "Bun not found, installing (CN mirror)..."
    BUN_VERSION="1.4.2"
    mkdir -p "$HOME/.bun/bin"
    
    # 尝试多个镜像源
    MIRRORS=(
        "https://gitee.com/mirrors/bun/releases/download/v${BUN_VERSION}/bun-linux-x64.zip"
        "https://registry.npmmirror.com/-/binary/bun/v${BUN_VERSION}/bun-linux-x64.zip"
        "https://mirror.ghproxy.com/https://github.com/oven-sh/bun/releases/download/bun-v${BUN_VERSION}/bun-linux-x64.zip"
    )
    
    for url in "${MIRRORS[@]}"; do
        info "Trying: $url"
        if curl -fsSL --connect-timeout 30 --max-time 120 "$url" -o /tmp/bun.zip 2>/dev/null; then
            if unzip -q /tmp/bun.zip -d /tmp 2>/dev/null; then
                mv /tmp/bun-linux-x64/bun "$HOME/.bun/bin/" 2>/dev/null && break
            fi
        fi
    done
    
    # 验证安装
    if [ -f "$HOME/.bun/bin/bun" ]; then
        chmod +x "$HOME/.bun/bin/bun"
        rm -rf /tmp/bun.zip /tmp/bun-linux-x64 2>/dev/null
    else
        error "Failed to install Bun from all mirrors"
        exit 1
    fi
fi
# 确保 bun 在 PATH 中
export BUN_INSTALL="$HOME/.bun"
export PATH="$BUN_INSTALL/bin:$PATH"
BUN_VER=$(bun --version 2>&1)
info "bun $BUN_VER"

# ── 3. 安装项目依赖 (使用 Bun) ──────────────────────────────────────────
step "Installing dependencies"
if [ ! -d "node_modules" ]; then
    info "Running bun install..."
    bun install --registry=https://registry.npmmirror.com
else
    info "node_modules exists, checking vite..."
    if [ ! -f "node_modules/.bin/vite" ]; then
        warn "vite not found in node_modules, reinstalling..."
        bun install --registry=https://registry.npmmirror.com
    fi
fi
info "Dependencies ready"

# ── 4. 构建 (Bun - 极低内存) ─────────────────────────────────────────────
step "Building"

# Bun 构建内存占用极低 (~300-500MB)，但 vite 仍使用 Node.js，需限制内存
export NODE_ENV=production
export DISABLE_ESLINT_PLUGIN=true
export NODE_OPTIONS="--max-old-space-size=1024"

# 确保 node_modules/.bin 在 PATH 中
export PATH="./node_modules/.bin:$PATH"

echo "  Current dir: $(pwd)"
echo "  bun: $BUN_VER"
echo "  PATH: $PATH"

# Clean previous build
if [ -d "build" ]; then
    info "Cleaning previous build..."
    rm -rf build
fi

# 构建
echo "  Building with bun..."
if bun run build > build.log 2>&1; then
    info "Build completed successfully"
else
    error "Build failed"
    echo "  Last 30 lines:"
    tail -30 build.log 2>/dev/null
    rm -f build.log
    exit 1
fi

rm -f build.log

# ── 5. 验证构建输出 ─────────────────────────────────────────────────────
step "Verifying build output"
BUILD_DIR="$(pwd)/build"

if [ ! -d "$BUILD_DIR" ]; then
    error "build directory not found"
    exit 1
fi

FILE_COUNT=$(find "$BUILD_DIR" -type f 2>/dev/null | wc -l)
echo "  File count: $FILE_COUNT"

if [ "$FILE_COUNT" -eq 0 ]; then
    error "build directory is EMPTY"
    exit 1
fi

if [ ! -f "$BUILD_DIR/index.html" ] || [ ! -d "$BUILD_DIR/assets" ]; then
    error "build structure invalid"
    exit 1
fi

BUILD_SIZE=$(du -sh "$BUILD_DIR" 2>/dev/null | cut -f1)
info "build/index.html OK ($FILE_COUNT files, $BUILD_SIZE total)"

echo ""
echo "========================================"
echo "  Build complete (Bun)"
echo "  Output: $BUILD_DIR"
echo "  Files: $FILE_COUNT"
echo "  Size: $BUILD_SIZE"
echo "========================================"
echo ""
echo "  Next step (rsync):"
echo "    ansible gateway -m synchronize -a \"src=build/ dest=/home/webapps/iam.hottol.com/ mode=push\""
