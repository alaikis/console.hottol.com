#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)
# Changes to project root before building so CRA resolves paths correctly.

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# Resolve project root from script location (works in Jenkins and local)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."

echo "========================================"
echo "  HOTTOL Build (bun)"
echo "  Project: $(pwd)"
echo "========================================"
echo

# 1. Check bun
echo "[1/4] Checking bun ..."
if ! command -v bun &>/dev/null; then
    warn "bun not found, installing ..."
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
    info "bun installed OK"
else
    BUN_VER=$(bun --version)
    info "bun $BUN_VER"
fi

# 2. Check registry
echo
echo "[2/4] Checking registry ..."
CUR_REG=$(npm config get registry 2>/dev/null || echo "")
echo "  Current: $CUR_REG"
case "$CUR_REG" in
    *npmmirror*)
        info "China registry OK"
        ;;
    *)
        warn "Switching to npmmirror ..."
        npm config set registry https://registry.npmmirror.com/
        ;;
esac

# 3. Check deps
echo
echo "[3/4] Checking dependencies ..."
DEPS_OK=true
[ ! -d "node_modules/react" ]    && DEPS_OK=false
[ ! -d "node_modules/antd" ]     && DEPS_OK=false
[ ! -d "node_modules/webpack" ]  && DEPS_OK=false

if [ "$DEPS_OK" = false ]; then
    warn "Missing dependencies, installing ..."
    bun install
else
    info "Dependencies ready"
fi

# 4. Build (CRA reads NODE_ENV from env; no BUILD_PATH needed since we cd'd)
echo
echo "[4/4] Building ..."
export NODE_ENV=production
export BABEL_ENV=production
bun run build

# 5. Verify build output
echo
echo "Verifying build output ..."
if [ ! -f "build/index.html" ]; then
    error "build/index.html not found at: $(pwd)/build/index.html"
fi
if [ ! -d "build/static/js" ]; then
    error "build/static/js not found at: $(pwd)/build/static/js"
fi
JS_FILE=$(ls build/static/js/*.js 2>/dev/null | head -1 | xargs basename)
if [ -z "$JS_FILE" ]; then
    error "No JS bundle found in build/static/js/"
fi
info "build/index.html       OK"
info "build/static/js/$JS_FILE  OK"

echo
echo "========================================"
echo "  Build complete"
echo "  Output: $(pwd)/build/"
echo "========================================"
