#!/bin/bash
# Impetus Repos — resolve the set of target git repositories for the current change.
# Usage: impetus-repos.sh <subcommand> [args...]
#
# Subcommands:
#   list          — Print one absolute git repository root per line (stdout)
#   mode          — Print "single", "multi", or "none"
#
# Resolution rules (in priority order):
#   1. If the current working directory is exactly the root (top level) of a git
#      repository, operate in "single" mode and return that root.
#   2. Else, if the cwd is not itself a repo root but its immediate
#      sub-directories contain git repositories, operate in "multi" mode and
#      return every such sub-repository root. This handles a non-git (or
#      ancestor-covered) parent folder holding several sub-repositories.
#   3. Else, if the cwd is nonetheless inside an ancestor git repository,
#      operate in "single" mode and return that ancestor's root. This keeps the
#      traditional "work from a subdirectory of a single repo" flow working.
#   4. Otherwise operate in "none" mode and return nothing.
#
# Diagnostics go to stderr; the machine-readable list goes to stdout.

set -euo pipefail

red() { echo -e "\033[31m$1\033[0m" >&2; }

# Resolve the git top level of a directory, or empty if it is not a git repo.
# Uses `git -C <dir>` so the caller's cwd is never mutated.
toplevel_of() {
  local dir="$1"
  git -C "$dir" rev-parse --show-toplevel 2>/dev/null || true
}

# Physical path of the current working directory (symlinks resolved), so it can
# be compared against a git top level on equal footing.
current_dir() {
  pwd -P
}

# True if the cwd is exactly the root of a git repository (not a subdirectory).
cwd_is_repo_root() {
  local top
  top=$(git rev-parse --show-toplevel 2>/dev/null || true)
  [ -n "$top" ] && [ "$top" = "$(current_dir)" ]
}

# Print immediate sub-directory git repository roots, sorted and de-duplicated.
list_sub_repos() {
  local entry top
  for entry in */; do
    [ -d "$entry" ] || continue
    top=$(toplevel_of "$entry")
    if [ -n "$top" ]; then
      echo "$top"
    fi
  done | sort -u
}

# True if at least one immediate sub-directory is a git repository.
has_sub_repos() {
  [ -n "$(list_sub_repos)" ]
}

# Determine the operating mode without printing the repo list.
resolve_mode() {
  # 1. cwd is exactly a git repo root.
  if cwd_is_repo_root; then
    echo "single"
    return 0
  fi

  # 2. cwd is not a repo root, but immediate sub-directories are repos.
  if has_sub_repos; then
    echo "multi"
    return 0
  fi

  # 3. cwd is inside an ancestor git repository.
  if git rev-parse --show-toplevel >/dev/null 2>&1; then
    echo "single"
    return 0
  fi

  # 4. Nothing applies.
  echo "none"
}

cmd_list() {
  local mode
  mode=$(resolve_mode)

  case "$mode" in
    single)
      git rev-parse --show-toplevel
      ;;
    multi)
      list_sub_repos
      ;;
    none)
      : # nothing to print
      ;;
  esac
}

cmd_mode() {
  resolve_mode
}

SUBCOMMAND="${1:-}"
shift || true

case "$SUBCOMMAND" in
  list)
    cmd_list
    ;;
  mode)
    cmd_mode
    ;;
  *)
    red "Unknown subcommand: $SUBCOMMAND"
    echo "" >&2
    echo "Usage: impetus-repos.sh <subcommand>" >&2
    echo "" >&2
    echo "Subcommands:" >&2
    echo "  list  — Print one absolute git repository root per line" >&2
    echo "  mode  — Print single, multi, or none" >&2
    exit 1
    ;;
esac
