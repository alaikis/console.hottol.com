#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)
#
# Memory-optimized build script with Chinese mirror support.

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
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
echo "  HOTTOL Build (Memory Optimized)"
echo "  Project: $(pwd)"
echo "========================================"
echo

# ── 1. Check Node.js ────────────────────────────────────────────────────
step "Checking Node.js"
if ! command -v node &>/dev/null; then
    error "node not found"
    exit 1
fi
NODE_VER=$(node --version 2>&1)
info "node $NODE_VER"

# ── 2. Check pnpm ────────────────────────────────────────────────────────
step "Checking pnpm"
PNPM_CMD=""
if command -v pnpm &>/dev/null; then
    PNPM_VER=$(pnpm --version 2>&1)
    info "pnpm $PNPM_VER"
    PNPM_CMD="pnpm"
fi

if [ -z "$PNPM_CMD" ]; then
    warn "pnpm not found, installing via npm ..."
    if npm install -g pnpm --registry=https://registry.npmmirror.com > /dev/null 2>&1; then
        export PATH="$HOME/.local/share/pnpm:$PATH"
        if command -v pnpm &>/dev/null; then
            PNPM_CMD="pnpm"
            PNPM_VER=$(pnpm --version 2>&1)
            info "pnpm $PNPM_VER installed"
        fi
    fi
    if [ -z "$PNPM_CMD" ]; then
        warn "Falling back to npm ..."
        PNPM_CMD="npm"
        PNPM_VER=$(npm --version 2>&1)
    fi
fi

# ── 3. Check npm ────────────────────────────────────────────────────────
step "Checking npm"
if ! command -v npm &>/dev/null; then
    error "npm not found"
    exit 1
fi
NPM_VER=$(npm --version 2>&1)
info "npm $NPM_VER"

# ── 4. Set registry ─────────────────────────────────────────────────────
step "Configuring registry"
CUR_REG=$(npm config get registry 2>/dev/null || echo "unknown")
case "$CUR_REG" in
    *npmmirror*|*registry.cn*)
        info "China registry OK"
        ;;
    *)
        npm config set registry https://registry.npmmirror.com/ 2>/dev/null || true
        info "Switched to npmmirror"
        ;;
esac

# ── 5. Check dependencies ────────────────────────────────────────────────
step "Checking dependencies"
DEPS_OK=true
[ ! -d "node_modules/react" ]    && DEPS_OK=false
[ ! -d "node_modules/antd" ]     && DEPS_OK=false
[ ! -d "node_modules/vite" ]     && DEPS_OK=false

if [ "$DEPS_OK" = false ]; then
    warn "Installing dependencies ..."
    if [ "$PNPM_CMD" = "pnpm" ]; then
        pnpm install --registry=https://registry.npmmirror.com --prefer-offline > /dev/null 2>&1
    else
        npm install --prefer-cached > /dev/null 2>&1
    fi
    info "Dependencies ready"
else
    info "Dependencies ready"
fi

# ── 6. Build (Memory Optimized) ──────────────────────────────────────────
step "Building"

# Memory optimization settings
export NODE_ENV=production
export DISABLE_ESLINT_PLUGIN=true
# Limit Node.js heap to 2GB (default is ~1.5GB, safe for CI)
export NODE_OPTIONS="--max-old-space-size=2048 --max-semi-space-size=64"
# Limit Vite worker threads to prevent OOM
export VITE_WORKER_THREADS=2

echo "  Current dir: $(pwd)"
echo "  node: $NODE_VER"
echo "  npm:  $NPM_VER"
echo "  pnpm: ${PNPM_VER:-not installed}"
echo "  NODE_OPTIONS: $NODE_OPTIONS"
echo "  VITE_WORKER_THREADS: $VITE_WORKER_THREADS"

# Clean previous build to free disk space
if [ -d "build" ]; then
    info "Cleaning previous build ..."
    rm -rf build
fi

# Build with pnpm or npm
BUILD_FAILED=false

if [ "$PNPM_CMD" = "pnpm" ]; then
    echo "  Building with pnpm ..."
    if pnpm run build > build.log 2>&1; then
        info "Build completed successfully"
    else
        warn "pnpm build failed, trying npm ..."
        BUILD_FAILED=true
    fi
fi

if [ "$BUILD_FAILED" = true ]; then
    echo "  Building with npm ..."
    if npm run build > build.log 2>&1; then
        info "Build completed successfully (via npm)"
    else
        error "Build failed"
        echo "  Last 30 lines of build.log:"
        tail -30 build.log 2>/dev/null
        rm -f build.log
        exit 1
    fi
fi

rm -f build.log

# ── 7. Verify build output ───────────────────────────────────────────────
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

# Calculate build size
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
