#!/usr/bin/env bash
# HOTTOL Build Script (macOS / Linux / Jenkins)
# Usage: ./cmd/build.sh  (run from any directory)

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
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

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
    if curl -fsSL https://bun.sh/install | bash 2>&1; then
        export PATH="$HOME/.bun/bin:$PATH"
        if command -v bun &>/dev/null; then
            BUN_CMD="bun"
            info "bun installed OK"
        else
            error "bun installed but not in PATH"
            exit 1
        fi
    else
        error "bun installation failed"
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

export NODE_ENV=production
export BABEL_ENV=production
export NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=4096"

echo "  Current dir: $(pwd)"
echo "  NODE_ENV=$NODE_ENV"
echo "  Command: $BUN_CMD run build"
echo

# Create build dir before build (so emptyDirSync has something to work with)
mkdir -p build
echo "  Build dir created: $(ls -la build/ | head -5)"

# Build with timeout (CRA can hang)
BUILD_LOG=$(mktemp /tmp/hottol-build-XXXXXX.log)
"$BUN_CMD" run build >"$BUILD_LOG" 2>&1 &
BUILD_PID=$!

# Wait for build with timeout (30 minutes)
TIMEOUT=1800
ELAPSED=0
while kill -0 $BUILD_PID 2>/dev/null; do
    sleep 10
    ELAPSED=$((ELAPSED + 10))
    if [ $ELAPSED -ge $TIMEOUT ]; then
        echo ""
        error "Build timed out after ${TIMEOUT}s"
        kill $BUILD_PID 2>/dev/null || true
        rm -f "$BUILD_LOG"
        exit 1
    fi
done
wait $BUILD_PID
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
grep -E "Compiled|compiled|webpack" "$BUILD_LOG" | head -10 || true
echo ""

rm -f "$BUILD_LOG"

# ── 5. Verify build output ─────────────────────────────────────────────────
step "Verifying build output"
BUILD_DIR="$(pwd)/build"

echo "  Checking: $BUILD_DIR"
echo "  Directory exists: $([ -d "$BUILD_DIR" ] && echo YES || echo NO)"
echo "  File count: $(find "$BUILD_DIR" -type f 2>/dev/null | wc -l)"
echo ""

if [ ! -f "$BUILD_DIR/index.html" ]; then
    error "build/index.html NOT FOUND"
    echo ""
    echo "  Build directory contents:"
    find "$BUILD_DIR" -maxdepth 3 2>/dev/null | head -30
    echo ""
    echo "  This usually means:"
    echo "    1. Build script failed silently"
    echo "    2. Output path was wrong (cwd mismatch)"
    echo "    3. Webpack crashed before writing output"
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

info "build/index.html     $HTML_SIZE OK"
info "build/static/js/$JS_FILE  $JS_SIZE OK"
info "build/static/css/$CSS_FILE  OK"

echo ""
echo "========================================"
echo "  Build complete"
echo "  Output: $BUILD_DIR"
echo "  Files: $(find "$BUILD_DIR" -type f | wc -l)"
echo "========================================"
echo ""
echo "  Next step (rsync):"
echo "    ansible gateway -m synchronize -a \"src=build/ dest=/home/webapps/iam.hottol.com/ mode=push\""
