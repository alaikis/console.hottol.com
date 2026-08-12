#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)
#
# This script resolves the project root, ensures bun is available,
# runs the CRA build, and verifies the output before exiting.
#
# Key design decisions:
#   - NO "set -e": we want to see ALL errors, not abort silently
#   - NO background build: run synchronously for reliable exit codes
#   - NO pre-created build dir: let CRA create it (avoids empty dir on failure)
#   - Explicit error handling at every step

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
echo "  HOTTOL Build (bun)"
echo "  Project: $(pwd)"
echo "========================================"
echo

# ── 1. Check bun ───────────────────────────────────────────────────────────
step "Checking bun"
BUN_CMD=""
for candidate in bun bunx; do
    if command -v "$candidate" &>/dev/null; then
        BUN_CMD="$candidate"
        break
    fi
done

if [ -z "$BUN_CMD" ]; then
    warn "bun not found, installing ..."
    INSTALL_LOG=$(mktemp /tmp/bun-install-XXXXXX.log)
    if curl -fsSL https://bun.sh/install | bash >"$INSTALL_LOG" 2>&1; then
        export PATH="$HOME/.bun/bin:$PATH"
        if command -v bun &>/dev/null; then
            BUN_CMD="bun"
            info "bun installed OK"
        else
            error "bun installed but not in PATH"
            error "PATH=$PATH"
            rm -f "$INSTALL_LOG"
            exit 1
        fi
    else
        error "bun installation failed"
        echo "--- Install log ---"
        cat "$INSTALL_LOG"
        echo "--- End install log ---"
        rm -f "$INSTALL_LOG"
        exit 1
    fi
else
    BUN_VER=$("$BUN_CMD" --version 2>&1) || { error "bun --version failed"; exit 1; }
    info "bun $BUN_VER"
fi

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
        npm config set registry https://registry.npmmirror.com/ 2>/dev/null || true
        ;;
esac

# ── 3. Check dependencies ──────────────────────────────────────────────────
step "Checking dependencies"
DEPS_OK=true
[ ! -d "node_modules/react" ]    && DEPS_OK=false
[ ! -d "node_modules/antd" ]     && DEPS_OK=false
[ ! -d "node_modules/webpack" ]  && DEPS_OK=false

if [ "$DEPS_OK" = false ]; then
    warn "Missing dependencies, running $BUN_CMD install ..."
    INSTALL_LOG=$(mktemp /tmp/bun-install-XXXXXX.log)
    if "$BUN_CMD" install >"$INSTALL_LOG" 2>&1; then
        info "Dependencies installed"
    else
        error "$BUN_CMD install failed"
        echo "--- Install log (last 50 lines) ---"
        tail -50 "$INSTALL_LOG"
        echo "--- End install log ---"
        rm -f "$INSTALL_LOG"
        exit 1
    fi
    rm -f "$INSTALL_LOG"
else
    info "Dependencies ready"
fi

# ── 4. Build ───────────────────────────────────────────────────────────────
step "Building"

# Set environment for CRA
export NODE_ENV=production
export BABEL_ENV=production
export NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=4096"

echo "  Current dir: $(pwd)"
echo "  NODE_ENV=$NODE_ENV  BABEL_ENV=$BABEL_ENV"
echo "  Command: $BUN_CMD run build"
echo

# Run build SYNCHRONOUSLY (not background) so exit code is reliable
BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
"$BUN_CMD" run build >"$BUILD_LOG" 2>&1
BUILD_RC=$?

# Show build output
echo ""
if [ $BUILD_RC -ne 0 ]; then
    error "Build failed (exit code $BUILD_RC)"
    echo ""
    echo "--- Build log (last 100 lines) ---"
    tail -100 "$BUILD_LOG"
    echo "--- End build log ---"
    rm -f "$BUILD_LOG"
    exit $BUILD_RC
fi

# Show summary
echo "  Build output:"
grep -E "Compiled|compiled|webpack|error|Error" "$BUILD_LOG" | head -20 || true
echo ""

rm -f "$BUILD_LOG"

# ── 5. Verify build output ─────────────────────────────────────────────────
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

if [ ! -d "$BUILD_DIR/static/js" ]; then
    error "build/static/js NOT FOUND"
    exit 1
fi

JS_FILE=$(ls "$BUILD_DIR/static/js"/*.js 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")
CSS_FILE=$(ls "$BUILD_DIR/static/css"/*.css 2>/dev/null | head -1 | xargs basename 2>/dev/null || echo "unknown")
HTML_SIZE=$(du -h "$BUILD_DIR/index.html" 2>/dev/null | cut -f1)
JS_SIZE=$(du -h "$BUILD_DIR/static/js/$JS_FILE" 2>/dev/null | cut -f1)

info "build/index.html       $HTML_SIZE OK ($FILE_COUNT files total)"
info "build/static/js/$JS_FILE  $JS_SIZE OK"
info "build/static/css/$CSS_FILE  OK"

echo ""
echo "========================================"
echo "  Build complete"
echo "  Output: $BUILD_DIR"
echo "  Files: $FILE_COUNT"
echo "========================================"
echo ""
echo "  Next step (rsync):"
echo "    ansible gateway -m synchronize -a \"src=build/ dest=/home/webapps/iam.hottol.com/ mode=push\""
