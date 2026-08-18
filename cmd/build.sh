#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)
#
# This script resolves the project root, detects and installs required tools (bun/npm/node),
# runs the CRA build, and verifies the output before exiting.

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; }
step()  { echo -e "${CYAN}[$*]${NC}"; }

# ── 0. Resolve project root from script location ───────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT" || { error "Cannot cd to $PROJECT_ROOT"; exit 1; }

echo "========================================"
echo "  HOTTOL Build"
echo "  Project: $(pwd)"
echo "========================================"
echo

# ── 1. Check and install Node.js ────────────────────────────────────────────
step "Checking Node.js"
if ! command -v node &>/dev/null; then
    error "node not found"
    echo ""
    echo "Node.js is required but not installed."
    echo "Please install Node.js first:"
    echo "  macOS:   brew install node"
    echo "  Ubuntu:  curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash - && sudo apt-get install -y nodejs"
    echo "  Windows: https://nodejs.org/"
    echo ""
    exit 1
fi
NODE_VER=$(node --version 2>&1)
info "node $NODE_VER"

# ── 2. Check and install bun ────────────────────────────────────────────────
step "Checking bun"
BUN_CMD=""
if command -v bun &>/dev/null; then
    BUN_VER=$(bun --version 2>&1)
    info "bun $BUN_VER (primary)"
    BUN_CMD="bun"
fi

if [ -z "$BUN_CMD" ]; then
    warn "bun not found, installing ..."
    INSTALL_LOG=$(mktemp /tmp/bun-install-XXXXXX.log)
    if curl -fsSL https://bun.sh/install | bash >"$INSTALL_LOG" 2>&1; then
        export PATH="$HOME/.bun/bin:$PATH"
        if command -v bun &>/dev/null; then
            BUN_CMD="bun"
            BUN_VER=$(bun --version 2>&1)
            info "bun $BUN_VER installed"
        else
            error "bun installed but not in PATH"
            warn "Falling back to npm ..."
        fi
    else
        error "bun installation failed"
        echo "--- Install log (last 20 lines) ---"
        tail -20 "$INSTALL_LOG"
        echo "--- End install log ---"
        rm -f "$INSTALL_LOG"
        warn "Falling back to npm ..."
    fi
    rm -f "$INSTALL_LOG"
fi

# ── 3. Check npm ────────────────────────────────────────────────────────────
step "Checking npm"
if ! command -v npm &>/dev/null; then
    error "npm not found (required as fallback)"
    echo ""
    echo "npm is required. Please install Node.js which includes npm."
    echo "Download from: https://nodejs.org/"
    exit 1
fi
NPM_VER=$(npm --version 2>&1)
info "npm $NPM_VER"

# ── 4. Check registry ──────────────────────────────────────────────────────
step "Checking registry"
CUR_REG=$(npm config get registry 2>/dev/null || echo "unknown")
echo "  Current: $CUR_REG"
case "$CUR_REG" in
    *npmmirror*|*registry.cn*)
        info "China registry OK"
        ;;
    *)
        warn "Switching to npmmirror ..."
        npm config set registry https://registry.npmmirror.com/ 2>/dev/null || true
        ;;
esac

# ── 5. Check dependencies ──────────────────────────────────────────────────
step "Checking dependencies"
DEPS_OK=true
[ ! -d "node_modules/react" ]    && DEPS_OK=false
[ ! -d "node_modules/antd" ]     && DEPS_OK=false
[ ! -d "node_modules/vite" ]     && DEPS_OK=false

if [ "$DEPS_OK" = false ]; then
    warn "Missing dependencies, installing ..."
    INSTALL_LOG=$(mktemp /tmp/deps-install-XXXXXX.log)
    if [ -n "$BUN_CMD" ]; then
        info "Using bun to install ..."
        if "$BUN_CMD" install >"$INSTALL_LOG" 2>&1; then
            info "Dependencies installed"
        else
            warn "bun install failed, trying npm ..."
            if npm install >"$INSTALL_LOG" 2>&1; then
                info "Dependencies installed (via npm)"
            else
                error "Dependency installation failed"
                echo "--- Install log (last 50 lines) ---"
                tail -50 "$INSTALL_LOG"
                echo "--- End install log ---"
                rm -f "$INSTALL_LOG"
                exit 1
            fi
        fi
    else
        info "Using npm to install ..."
        if npm install >"$INSTALL_LOG" 2>&1; then
            info "Dependencies installed"
        else
            error "npm install failed"
            echo "--- Install log (last 50 lines) ---"
            tail -50 "$INSTALL_LOG"
            echo "--- End install log ---"
            rm -f "$INSTALL_LOG"
            exit 1
        fi
    fi
    rm -f "$INSTALL_LOG"
else
    info "Dependencies ready"
fi

# ── 6. Build ───────────────────────────────────────────────────────────────
step "Building"

# Set environment for CRA
export NODE_ENV=production
export BABEL_ENV=production
export DISABLE_ESLINT_PLUGIN=true
export NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=4096"

echo "  Current dir: $(pwd)"
echo "  node: $NODE_VER"
echo "  npm:  $NPM_VER"
echo "  bun:  ${BUN_VER:-not installed}"
echo "  NODE_ENV=$NODE_ENV  BABEL_ENV=$BABEL_ENV"

# Verify CRA paths before building
echo ""
echo "  CRA build path check:"
node -e "process.env.NODE_ENV='production';process.env.BABEL_ENV='production';console.log('  appBuild:',require('./config/paths').appBuild)" 2>&1

# Try bun first, fallback to npm
BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
BUILD_FAILED=false

if [ -n "$BUN_CMD" ]; then
    echo "  Trying: $BUN_CMD run build ..."
    # Use tee to show output in real-time AND capture to log
    "$BUN_CMD" run build 2>&1 | tee "$BUILD_LOG"
    BUILD_RC=${PIPESTATUS[0]}
    if [ $BUILD_RC -ne 0 ]; then
        warn "$BUN_CMD build failed (exit $BUILD_RC), trying npm ..."
        BUILD_FAILED=true
    fi
fi

if [ "$BUILD_FAILED" = true ] || [ -z "$BUN_CMD" ]; then
    echo "  Trying: npm run build ..."
    rm -f "$BUILD_LOG"
    BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
    npm run build 2>&1 | tee "$BUILD_LOG"
    BUILD_RC=${PIPESTATUS[0]}
fi

echo ""
if [ $BUILD_RC -ne 0 ]; then
    error "Build failed (exit code $BUILD_RC)"
    rm -f "$BUILD_LOG"
    exit $BUILD_RC
fi

echo "  Build completed successfully"
rm -f "$BUILD_LOG"

# ── 7. Verify build output ─────────────────────────────────────────────────
step "Verifying build output"
BUILD_DIR="$(pwd)/build"

echo "  Checking: $BUILD_DIR"

# Check directory exists
if [ ! -d "$BUILD_DIR" ]; then
    error "build directory not found at: $BUILD_DIR"
    exit 1
fi

# Check file count
FILE_COUNT=$(find "$BUILD_DIR" -type f 2>/dev/null | wc -l)
echo "  File count: $FILE_COUNT"

if [ "$FILE_COUNT" -eq 0 ]; then
    error "build directory is EMPTY (0 files)"
    echo "  Contents of build/:"
    find "$BUILD_DIR" -maxdepth 3 2>/dev/null | head -30
    echo ""
    echo "  Possible causes:"
    echo "    1. Build script failed but exit code was not caught"
    echo "    2. Output path was wrong (cwd mismatch)"
    echo "    3. Webpack crashed before writing output"
    echo "    4. Disk space full: $(df -h . | tail -1)"
    exit 1
fi

if [ ! -f "$BUILD_DIR/index.html" ]; then
    error "build/index.html NOT FOUND"
    echo "  Build directory contents:"
    find "$BUILD_DIR" -maxdepth 3 2>/dev/null | head -30
    exit 1
fi

# Vite build structure: assets/ directory with hash-named files
if [ ! -d "$BUILD_DIR/assets" ]; then
    error "build/assets NOT FOUND"
    echo "  Build directory contents:"
    find "$BUILD_DIR" -maxdepth 3 2>/dev/null | head -30
    exit 1
fi

JS_FILE=$(ls "$BUILD_DIR/assets"/*.js 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")
CSS_FILE=$(ls "$BUILD_DIR/assets"/*.css 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")
HTML_SIZE=$(du -h "$BUILD_DIR/index.html" 2>/dev/null | cut -f1)
JS_SIZE=$(du -h "$BUILD_DIR/assets/$JS_FILE" 2>/dev/null | cut -f1)

info "build/index.html       $HTML_SIZE OK ($FILE_COUNT files total)"
info "build/assets/$JS_FILE  $JS_SIZE OK"
info "build/assets/$CSS_FILE OK"

echo ""
echo "========================================"
echo "  Build complete"
echo "  Output: $BUILD_DIR"
echo "  Files: $FILE_COUNT"
echo "========================================"
echo ""
echo "  Next step (rsync):"
echo "    ansible gateway -m synchronize -a \"src=build/ dest=/home/webapps/iam.hottol.com/ mode=push\""
