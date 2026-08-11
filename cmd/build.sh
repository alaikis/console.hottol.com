#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)

set -u  # don't use set -e: we want to see ALL errors, not abort silently

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; }
step()  { echo -e "${CYAN}[$*]${NC}"; }

# ── Resolve project root from script location ──────────────────────────────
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
    if curl -fsSL https://bun.sh/install | bash; then
        export PATH="$HOME/.bun/bin:$PATH"
        info "bun installed OK"
    else
        error "bun installation failed. Visit https://bun.sh"
        exit 1
    fi
fi
BUN_VER=$(bun --version 2>&1) || { error "bun --version failed"; exit 1; }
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
        if npm config set registry https://registry.npmmirror.com/; then
            info "Registry updated"
        else
            warn "Failed to update registry, continuing anyway"
        fi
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
    if ! bun install 2>&1; then
        error "bun install failed"
        exit 1
    fi
    info "Dependencies installed"
else
    info "Dependencies ready"
fi

# ── 4. Build ───────────────────────────────────────────────────────────────
step "Building"
export NODE_ENV=production
export BABEL_ENV=production

echo "  Command: bun run build"
echo "  NODE_ENV=$NODE_ENV  BABEL_ENV=$BABEL_ENV"
echo "  CWD=$(pwd)"
echo

# Capture build output for debugging
BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
bun run build >"$BUILD_LOG" 2>&1
BUILD_RC=$?

# Always show build output (first 100 lines of error, last 50 of normal)
if [ $BUILD_RC -ne 0 ]; then
    error "bun run build failed (exit code $BUILD_RC)"
    echo ""
    echo "--- Build log (last 80 lines) ---"
    tail -80 "$BUILD_LOG"
    echo "--- End build log ---"
    rm -f "$BUILD_LOG"
    exit $BUILD_RC
fi

# Show summary of build output
echo "  Build output:"
grep -E "Compiled|error|Error|failed|Failed|compiled" "$BUILD_LOG" | head -20 || true
echo ""

rm -f "$BUILD_LOG"

# ── 5. Verify build output ─────────────────────────────────────────────────
step "Verifying build output"
BUILD_DIR="$(pwd)/build"

if [ ! -f "$BUILD_DIR/index.html" ]; then
    error "build/index.html not found at: $BUILD_DIR/index.html"
    echo "  Contents of build/:"
    ls -la "$BUILD_DIR/" 2>/dev/null || echo "  (build directory does not exist)"
    exit 1
fi
if [ ! -d "$BUILD_DIR/static/js" ]; then
    error "build/static/js not found at: $BUILD_DIR/static/js"
    exit 1
fi

JS_FILE=$(ls "$BUILD_DIR/static/js"/*.js 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")
CSS_FILE=$(ls "$BUILD_DIR/static/css"/*.css 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")

info "build/index.html       OK"
info "build/static/js/$JS_FILE  OK"
info "build/static/css/$CSS_FILE  OK"

echo ""
echo "========================================"
echo "  Build complete"
echo "  Output: $BUILD_DIR"
echo "========================================"
echo ""
echo "  Next step (rsync):"
echo "    ansible gateway -m synchronize -a \"src=build/ dest=/home/webapps/iam.hottol.com/ mode=push\""
