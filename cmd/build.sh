#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)
#
# This script:
# 1. Resolves project root from its own location
# 2. Checks and installs bun if needed
# 3. Checks and configures China registry
# 4. Checks and installs dependencies
# 5. Runs the build with explicit environment
# 6. Verifies build output exists
#
# Key fix for Jenkins: always cd to project root BEFORE building,
# because CRA's paths.js uses process.cwd() to resolve output path.

set -u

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
# This is critical: Jenkins may run the script from any directory.
# We must cd to the project root so CRA's paths.js resolves correctly.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo "========================================"
echo "  HOTTOL Build (bun)"
echo "  Script dir: $SCRIPT_DIR"
echo "  Project:    $PROJECT_ROOT"
echo "========================================"
echo

# ── 1. Check bun ───────────────────────────────────────────────────────────
step "Checking bun"
BUN_CMD=""
for candidate in bun bunx bun-build; do
    if command -v "$candidate" &>/dev/null; then
        BUN_CMD="$candidate"
        break
    fi
done

if [ -z "$BUN_CMD" ]; then
    warn "bun not found in PATH, installing ..."
    if curl -fsSL https://bun.sh/install | bash 2>&1; then
        # Add bun to PATH for current session and future sessions
        export PATH="$HOME/.bun/bin:$PATH"
        export PATH="/usr/local/bin:$PATH"
        # Verify installation
        if command -v bun &>/dev/null; then
            BUN_CMD="bun"
            info "bun installed OK"
        else
            error "bun installed but not found in PATH"
            error "Please install bun manually: https://bun.sh"
            exit 1
        fi
    else
        error "bun installation failed"
        exit 1
    fi
else
    BUN_VER=$("$BUN_CMD" --version 2>&1) || { error "bun --version failed"; exit 1; }
    info "bun $BUN_VER ($BUN_CMD)"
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
    warn "Missing dependencies, running $BUN_CMD install ..."
    if ! "$BUN_CMD" install 2>&1; then
        error "$BUN_CMD install failed"
        exit 1
    fi
    info "Dependencies installed"
else
    info "Dependencies ready"
fi

# ── 4. Build ───────────────────────────────────────────────────────────────
step "Building"

# Set explicit environment variables for CRA
export NODE_ENV=production
export BABEL_ENV=production
export NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=4096"

echo "  Current dir: $(pwd)"
echo "  NODE_ENV=$NODE_ENV  BABEL_ENV=$BABEL_ENV"
echo "  NODE_OPTIONS=$NODE_OPTIONS"
echo "  bun command: $BUN_CMD"
echo "  package.json build script: $(node -e "console.log(require('./package.json').scripts.build)" 2>/dev/null || echo 'not found')"
echo

# Try bun run build first
BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
"$BUN_CMD" run build >"$BUILD_LOG" 2>&1
BUILD_RC=$?

# If bun run build fails, try direct node execution
if [ $BUILD_RC -ne 0 ]; then
    warn "bun run build failed (exit code $BUILD_RC), trying node directly ..."
    rm -f "$BUILD_LOG"
    BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
    node scripts/build.js >"$BUILD_LOG" 2>&1
    BUILD_RC=$?
fi

# Show build output
if [ $BUILD_RC -ne 0 ]; then
    error "Build failed (exit code $BUILD_RC)"
    echo ""
    echo "--- Build log (last 100 lines) ---"
    tail -100 "$BUILD_LOG"
    echo "--- End build log ---"
    rm -f "$BUILD_LOG"
    exit $BUILD_RC
fi

# Show build summary
echo "  Build output:"
grep -E "Compiled|error|Error|failed|Failed|compiled|webpack compiled" "$BUILD_LOG" | head -20 || true
echo ""

rm -f "$BUILD_LOG"

# ── 5. Verify build output ─────────────────────────────────────────────────
step "Verifying build output"
BUILD_DIR="$(pwd)/build"

echo "  Checking: $BUILD_DIR"
echo "  Build dir exists: $([ -d "$BUILD_DIR" ] && echo YES || echo NO)"
echo "  index.html exists: $([ -f "$BUILD_DIR/index.html" ] && echo YES || echo NO)"
echo "  static/js exists: $([ -d "$BUILD_DIR/static/js" ] && echo YES || echo NO)"

if [ ! -d "$BUILD_DIR" ]; then
    error "build directory not found at: $BUILD_DIR"
    echo "  Contents of $(pwd):"
    ls -la "$PWD" | head -20
    exit 1
fi

if [ ! -f "$BUILD_DIR/index.html" ]; then
    error "build/index.html not found at: $BUILD_DIR/index.html"
    echo "  Contents of build/:"
    ls -la "$BUILD_DIR/" 2>/dev/null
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
