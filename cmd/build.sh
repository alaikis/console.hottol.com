#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux)
# Usage: ./cmd/build.sh

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

echo "========================================"
echo "  HOTTOL Build (bun)"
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
DEPS_OK=1
[ ! -d "node_modules/react" ]    && DEPS_OK=0
[ ! -d "node_modules/antd" ]     && DEPS_OK=0
[ ! -d "node_modules/webpack" ]  && DEPS_OK=0

if [ "$DEPS_OK" -eq 0 ]; then
    warn "Missing dependencies, installing ..."
    bun install
else
    info "Dependencies ready"
fi

# 4. Build
echo
echo "[4/4] Building ..."
bun run build
echo
echo "========================================"
echo "  Build complete -> build/"
echo "========================================"
