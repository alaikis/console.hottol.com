#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)
#
# This script resolves the project root, detects and installs required tools (pnpm/npm/node),
# runs the Vite build, and verifies the output before exiting.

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

# ── 2. Check and install pnpm ────────────────────────────────────────────────
step "Checking pnpm"
PNPM_CMD=""
if command -v pnpm &>/dev/null; then
    PNPM_VER=$(pnpm --version 2>&1)
    info "pnpm $PNPM_VER (primary)"
    PNPM_CMD="pnpm"
fi

if [ -z "$PNPM_CMD" ]; then
    warn "pnpm not found, installing ..."
    INSTALL_LOG=$(mktemp /tmp/pnpm-install-XXXXXX.log)
    PNPM_INSTALL_OK=false

    # Try npm install -g pnpm with retries
    for attempt in 1 2 3; do
        warn "Attempt $attempt/3..."
        if npm install -g pnpm --registry=https://registry.npmmirror.com >"$INSTALL_LOG" 2>&1; then
            export PATH="$HOME/.local/share/pnpm:$PATH"
            if command -v pnpm &>/dev/null; then
                PNPM_CMD="pnpm"
                PNPM_VER=$(pnpm --version 2>&1)
                info "pnpm $PNPM_VER installed"
                PNPM_INSTALL_OK=true
                break
            fi
        fi
        sleep 2
    done

    if [ "$PNPM_INSTALL_OK" = false ]; then
        error "pnpm installation failed after 3 attempts"
        echo "--- Install log (last 20 lines) ---"
        tail -20 "$INSTALL_LOG" 2>/dev/null
        echo "--- End install log ---"
        rm -f "$INSTALL_LOG"
        warn "Falling back to npm ..."
        PNPM_CMD="npm"
    else
        rm -f "$INSTALL_LOG"
    fi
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
    if [ "$PNPM_CMD" = "pnpm" ]; then
        info "Using pnpm to install ..."
        if pnpm install --registry=https://registry.npmmirror.com >"$INSTALL_LOG" 2>&1; then
            info "Dependencies installed"
        else
            warn "pnpm install failed, trying npm ..."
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

# Set environment
export NODE_ENV=production
export DISABLE_ESLINT_PLUGIN=true
export NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=4096"

echo "  Current dir: $(pwd)"
echo "  node: $NODE_VER"
echo "  npm:  $NPM_VER"
echo "  pnpm: ${PNPM_VER:-not installed}"
echo "  NODE_ENV=$NODE_ENV"

# Build with pnpm or npm
BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
BUILD_FAILED=false

if [ "$PNPM_CMD" = "pnpm" ]; then
    echo "  Trying: pnpm run build ..."
    if pnpm run build >"$BUILD_LOG" 2>&1; then
        info "Build completed successfully"
    else
        warn "pnpm build failed (exit $?), trying npm ..."
        BUILD_FAILED=true
    fi
fi

if [ "$BUILD_FAILED" = true ]; then
    echo "  Trying: npm run build ..."
    rm -f "$BUILD_LOG"
    BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
    if npm run build >"$BUILD_LOG" 2>&1; then
        info "Build completed successfully (via npm)"
    else
        error "Build failed"
        echo "--- Build log (last 50 lines) ---"
        tail -50 "$BUILD_LOG"
        echo "--- End build log ---"
        rm -f "$BUILD_LOG"
        exit 1
    fi
fi

echo ""
if [ -f "$BUILD_LOG" ]; then
    rm -f "$BUILD_LOG"
fi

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
    echo "    3. Vite crashed before writing output"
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
