#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Memory-optimized for CI/CD with <1GB RAM limit.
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
echo "  HOTTOL Build (Memory Optimized - CN)"
echo "  Project: $(pwd)"
echo "========================================"
echo

# ── 1. 设置国内源 ───────────────────────────────────────────────────────
step "Configuring China mirrors"
export npm_config_registry=https://registry.npmmirror.com
export PIP_INDEX_URL=https://pypi.tuna.tsinghua.edu.cn/simple 2>/dev/null || true

# ── 2. 安装 Node.js 24 (使用 nodesource 官方源) ──────────────────────────────
step "Installing Node.js 24"
if ! command -v node &>/dev/null; then
    info "Node.js not found, installing..."
    # 尝试使用 nodesource 安装
    if command -v curl &>/dev/null; then
        curl -fsSL https://deb.nodesource.com/setup_24.x | bash - || {
            warn "nodesource failed, trying alternative method..."
            # 备选：使用 curl 下载二进制
           curl -fsSL https://nodejs.org/dist/v24.15.0/node-v24.15.0-linux-x64.tar.xz | tar -xJ -C /tmp && \
            mv /tmp/node-v24.15.0-linux-x64 /usr/local/node && \
            export PATH="/usr/local/node/bin:$PATH" && \
            echo "export PATH=\$PATH:/usr/local/node/bin" >> ~/.bashrc
        }
    fi
    if ! command -v node &>/dev/null; then
        error "Failed to install Node.js"
        exit 1
    fi
fi
NODE_VER=$(node --version 2>&1)
info "node $NODE_VER"

# ── 3. 安装 pnpm ────────────────────────────────────────────────────────
step "Installing pnpm"
if ! command -v pnpm &>/dev/null; then
    info "pnpm not found, installing from npmmirror..."
    npm install -g pnpm --registry=https://registry.npmmirror.com
fi
PNPM_VER=$(pnpm --version 2>&1)
info "pnpm $PNPM_VER"

# ── 4. 安装项目依赖 ──────────────────────────────────────────────────────
step "Installing dependencies"
if [ ! -d "node_modules" ]; then
    info "Running pnpm install..."
    pnpm install --registry=https://registry.npmmirror.com --prefer-offline
else
    info "node_modules exists, checking vite..."
    if [ ! -f "node_modules/.bin/vite" ]; then
        warn "vite not found in node_modules, reinstalling..."
        pnpm install --registry=https://registry.npmmirror.com
    fi
fi
info "Dependencies ready"

# ── 5. 构建 (Memory Optimized) ──────────────────────────────────────────
step "Building"

# Memory optimization - CRITICAL for <1GB limit
export NODE_OPTIONS="--max-old-space-size=2048"
export VITE_WORKER_THREADS=1
export NODE_ENV=production
export DISABLE_ESLINT_PLUGIN=true

# 确保 node_modules/.bin 在 PATH 中
export PATH="./node_modules/.bin:$PATH"

echo "  Current dir: $(pwd)"
echo "  node: $NODE_VER"
echo "  pnpm: $PNPM_VER"
echo "  PATH: $PATH"

# Clean previous build
if [ -d "build" ]; then
    info "Cleaning previous build..."
    rm -rf build
fi

# 构建
echo "  Building with pnpm..."
if pnpm run build > build.log 2>&1; then
    info "Build completed successfully"
else
    error "Build failed"
    echo "  Last 30 lines:"
    tail -30 build.log 2>/dev/null
    rm -f build.log
    exit 1
fi

rm -f build.log

# ── 6. 验证构建输出 ─────────────────────────────────────────────────────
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
echo "  Build complete"
echo "  Output: $BUILD_DIR"
echo "  Files: $FILE_COUNT"
echo "  Size: $BUILD_SIZE"
echo "========================================"
echo ""
echo "  Next step (rsync):"
echo "    ansible gateway -m synchronize -a \"src=build/ dest=/home/webapps/iam.hottol.com/ mode=push\""
