#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)
# Resolves project root, checks bun/registry/deps, builds with bun.

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }
step()  { echo -e "${CYAN}[$*]${NC}"; }

# ── 0. Resolve project root from script location ──────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR/.."
cd "$PROJECT_ROOT"

echo "========================================"
echo "  HOTTOL Build (bun)"
echo "  Project: $(pwd)"
echo "========================================"
echo

# ── 1. Check bun ───────────────────────────────────────────────────────────
step "Checking bun"
if ! command -v bun &>/dev/null; then
    warn "bun not found, installing ..."
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
    if ! command -v bun &>/dev/null; then
        error "bun installation failed. Visit https://bun.sh"
    fi
fi
BUN_VER=$(bun --version)
info "bun $BUN_VER"

# ── 2. Check registry ──────────────────────────────────────────────────────
step "Checking registry"
CUR_REG=$(npm config get registry 2>/dev/null || echo "unknown")
echo "  Current: $CUR_REG"
case "$CUR_REG" in
    *npmmirror*|*registry.cn*)
        info "China registry OK"
        ;;
    *)
        warn "Switching to npmmirror ..."
        npm config set registry https://registry.npmmirror.com/
        ;;
esac

# ── 3. Check dependencies ──────────────────────────────────────────────────
step "Checking dependencies"
DEPS_OK=true
[ ! -d "node_modules/react" ]    && DEPS_OK=false
[ ! -d "node_modules/antd" ]     && DEPS_OK=false
[ ! -d "node_modules/webpack" ]  && DEPS_OK=false

if [ "$DEPS_OK" = false ]; then
    warn "Missing dependencies, running bun install ..."
    bun install
    if [ $? -ne 0 ]; then
        error "bun install failed"
    fi
    info "Dependencies installed"
else
    info "Dependencies ready"
fi

# ── 4. Build ───────────────────────────────────────────────────────────────
step "Building"
export NODE_ENV=production
export BABEL_ENV=production

# Show what command we're actually running (for debugging)
echo "  Command: bun run build"
echo "  NODE_ENV=$NODE_ENV  BABEL_ENV=$BABEL_ENV"
echo "  CWD=$(pwd)"
echo

bun run build
if [ $? -ne 0 ]; then
    echo
    error "bun run build exited with code $?"
fi

# ── 5. Verify build output ─────────────────────────────────────────────────
step "Verifying build output"
BUILD_DIR="$(pwd)/build"

if [ ! -f "$BUILD_DIR/index.html" ]; then
    error "build/index.html not found at: $BUILD_DIR/index.html"
fi
if [ ! -d "$BUILD_DIR/static/js" ]; then
    error "build/static/js not found at: $BUILD_DIR/static/js"
fi

JS_FILE=$(ls "$BUILD_DIR/static/js"/*.js 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")
CSS_FILE=$(ls "$BUILD_DIR/static/css"/*.css 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")

info "build/index.html       OK"
info "build/static/js/$JS_FILE  OK"
info "build/static/css/$CSS_FILE  OK"

echo
echo "========================================"
echo "  Build complete"
echo "  Output: $BUILD_DIR"
echo "========================================"
echo ""
echo "  Next step (rsync):"
echo "    ansible gateway -m synchronize -a \"src=build/ dest=/home/webapps/iam.hottol.com/ mode=push\""
