#!/bin/bash
# Impetus State — unified interface for .impetus.yaml state management
# Usage: impetus-state.sh <subcommand> <change-name> [args...]
#
# Subcommands:
#   init <change-name> <workflow> [issue_id] [issue_type] — Initialize .impetus.yaml with workflow defaults
#   get <change-name> <field>       — Read a field value from .impetus.yaml
#   set <change-name> <field> <val> — Update a field value
#   transition <change-name> <event> — Apply a validated state transition
#   check <change-name> <phase>    — Verify entry requirements for a phase
#   check <change-name> <phase> --recover — Output structured recovery context for compaction resume
#   scale <change-name>             — Assess and set verification mode based on metrics
#   next <change-name>              — Print the next skill handoff action
#   issue-siblings <change-name>    — Count other active changes sharing this change's issue_id
#
# Workflows: full, hotfix, tweak, solution
# Phases for check: open, design, build, verify, archive, review, published

set -euo pipefail

# --- Color output helpers ---

red() { echo -e "\033[31m$1\033[0m" >&2; }
green() { echo -e "\033[32m$1\033[0m" >&2; }
yellow() { echo -e "\033[33m$1\033[0m" >&2; }

# --- Script location ---

# shellcheck disable=SC2034
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# --- Input validation ---

validate_change_name() {
  local name="$1"
  # Reject empty names
  if [ -z "$name" ]; then
    red "ERROR: Change name cannot be empty" >&2
    exit 1
  fi
  # Only allow alphanumeric, hyphens, and underscores
  if [[ ! "$name" =~ ^[a-zA-Z0-9_-]+$ ]]; then
    red "ERROR: Invalid change name: '$name'" >&2
    red "Valid characters: a-z, A-Z, 0-9, -, _" >&2
    exit 1
  fi
  # Reject path traversal attempts
  if [[ "$name" =~ \.\. ]]; then
    red "ERROR: Change name cannot contain '..' (path traversal not allowed)" >&2
    exit 1
  fi
}

validate_enum() {
  local value="$1"
  shift
  local valid_values=("$@")

  for valid in "${valid_values[@]}"; do
    if [ "$value" = "$valid" ]; then
      return 0
    fi
  done

  red "ERROR: Invalid value: '$value'" >&2
  red "Valid values: ${valid_values[*]}" >&2
  exit 1
}

# --- Helper functions ---

yaml_field() {
  local field="$1"
  local yaml_file="$2"
  if [ -f "$yaml_file" ]; then
    local value
    value=$(grep "^${field}:" "$yaml_file" 2>/dev/null | sed "s/^${field}: *//" || true)
    value=$(strip_inline_comment "$value")
    strip_wrapping_quotes "$value"
  fi
}

strip_inline_comment() {
  local value="$1"
  printf '%s\n' "$value" | awk -v squote="'" '
    {
      out = ""
      quote = ""
      for (i = 1; i <= length($0); i++) {
        c = substr($0, i, 1)
        if (quote == "") {
          if (c == "\"" || c == squote) {
            quote = c
          } else if (c == "#" && (i == 1 || substr($0, i - 1, 1) ~ /[[:space:]]/)) {
            sub(/[[:space:]]+$/, "", out)
            print out
            next
          }
        } else if (c == quote) {
          quote = ""
        }
        out = out c
      }
      print out
    }
  '
}

strip_wrapping_quotes() {
  local value="$1"
  case "$value" in
    \"*\")
      printf '%s\n' "${value:1:${#value}-2}"
      ;;
    \'*\')
      printf '%s\n' "${value:1:${#value}-2}"
      ;;
    *)
      printf '%s\n' "$value"
      ;;
  esac
}

replace_yaml_field() {
  local yaml_file="$1"
  local field="$2"
  local value="$3"
  local tmp_file

  tmp_file=$(mktemp)
  awk -v field="$field" -v value="$value" '
    index($0, field ":") == 1 { print field ": " value; next }
    { print }
  ' "$yaml_file" > "$tmp_file"
  mv "$tmp_file" "$yaml_file"
}

file_nonempty() {
  [ -f "$1" ] && [ -s "$1" ]
}

change_dir_for() {
  local change_name="$1"
  if [ -d "openspec/changes/$change_name" ]; then
    echo "openspec/changes/$change_name"
  elif [ -d "openspec/changes/archive/$change_name" ]; then
    echo "openspec/changes/archive/$change_name"
  else
    # Check nested archive paths (issue_id/date-name/)
    for dir in openspec/changes/archive/*/"${change_name}"/; do
      if [ -d "$dir" ]; then
        echo "${dir%/}"
        return
      fi
    done
    echo "openspec/changes/$change_name"
  fi
}

yaml_file_for() {
  local change_name="$1"
  local change_dir
  change_dir=$(change_dir_for "$change_name")
  echo "$change_dir/.impetus.yaml"
}

project_config_field() {
  local field="$1"
  local config=".impetus/config.yaml"
  if [ -f "$config" ]; then
    yaml_field "$field" "$config"
  fi
}

project_context_compression() {
  local value="${IMPETUS_CONTEXT_COMPRESSION:-}"
  if [ -z "$value" ]; then
    value=$(project_config_field "context_compression")
  fi
  value="${value:-beta}"
  validate_enum "$value" "off" "beta"
  printf '%s\n' "$value"
}

project_auto_transition_default() {
  local value="${IMPETUS_AUTO_TRANSITION:-}"
  if [ -z "$value" ]; then
    value=$(project_config_field "auto_transition")
  fi
  value="${value:-true}"
  validate_enum "$value" "true" "false"
  printf '%s\n' "$value"
}

# --- Subcommands ---

cmd_init() {
  local change_name="$1"
  local workflow="$2"
  local issue_id="${3:-}"
  local issue_type="${4:-story}"

  validate_change_name "$change_name"
  validate_enum "$workflow" "full" "hotfix" "tweak" "solution"
  validate_enum "$issue_type" "story" "task" "bug"

  # Validate issue_id format if provided
  if [ -n "$issue_id" ]; then
    if [[ ! "$issue_id" =~ ^[a-zA-Z0-9_-]+$ ]]; then
      red "ERROR: Invalid issue_id: '$issue_id'" >&2
      red "Valid characters: a-z, A-Z, 0-9, -, _" >&2
      exit 1
    fi
  fi

  local change_dir yaml_file
  change_dir=$(change_dir_for "$change_name")
  yaml_file=$(yaml_file_for "$change_name")

  # Check if .impetus.yaml already exists
  if [ -f "$yaml_file" ]; then
    red "ERROR: .impetus.yaml already exists at $yaml_file"
    exit 1
  fi

  # Create change directory if it doesn't exist
  mkdir -p "$change_dir"

  # Set workflow-appropriate defaults
  local phase build_mode isolation verify_mode context_compression auto_transition verify_strategy review_profile
  phase="open"
  context_compression=$(project_context_compression)
  auto_transition=$(project_auto_transition_default)
  verify_strategy="standard"
  review_profile="standard"

  case "$workflow" in
    full)
      build_mode="null"
      isolation="branch"
      verify_mode="null"
      ;;
    hotfix|tweak)
      build_mode="direct"
      isolation="branch"
      verify_mode="light"
      ;;
    solution)
      build_mode="null"
      isolation="branch"
      verify_mode="null"
      ;;
  esac

  # Write .impetus.yaml
  # Record current HEAD as base_ref for scale assessment fallback
  local base_ref="null"
  if git rev-parse --verify HEAD >/dev/null 2>&1; then
    base_ref=$(git rev-parse HEAD 2>/dev/null || echo "null")
  fi

  local yaml_issue_id="null"
  if [ -n "$issue_id" ]; then
    yaml_issue_id="$issue_id"
  fi

  cat > "$yaml_file" <<EOF
workflow: $workflow
phase: $phase
issue_id: $yaml_issue_id
issue_type: $issue_type
context_compression: $context_compression
build_mode: $build_mode
build_pause: null
subagent_dispatch: null
tdd_mode: null
isolation: $isolation
verify_mode: $verify_mode
verify_strategy: $verify_strategy
review_profile: $review_profile
auto_transition: $auto_transition
solution_doc: null
solution_version: 1
solution_status: active
base_ref: $base_ref
design_doc: null
plan: null
verify_result: pending
verification_report: null
branch_status: pending
created_at: $(date +%Y-%m-%d)
verified_at: null
archived: false
EOF

  if [ -n "$issue_id" ]; then
    green "Initialized: $yaml_file (workflow=$workflow, issue_id=$issue_id)"
  else
    green "Initialized: $yaml_file (workflow=$workflow)"
  fi
}

cmd_get() {
  local change_name="$1"
  local field="$2"

  validate_change_name "$change_name"

  local yaml_file
  yaml_file=$(yaml_file_for "$change_name")

  # Check if .impetus.yaml exists
  if [ ! -f "$yaml_file" ]; then
    red "ERROR: .impetus.yaml not found at $yaml_file"
    exit 1
  fi

  # Read and output the field value
  local value
  value=$(yaml_field "$field" "$yaml_file")
  echo "${value:-}"
}

cmd_set() {
  local change_name="$1"
  local field="$2"
  local value="$3"

  validate_change_name "$change_name"

  local yaml_file
  yaml_file=$(yaml_file_for "$change_name")

  # Check if .impetus.yaml exists
  if [ ! -f "$yaml_file" ]; then
    red "ERROR: .impetus.yaml not found at $yaml_file"
    exit 1
  fi

  # Validate field name
  case "$field" in
    phase)
      yellow "WARNING: Setting 'phase' directly bypasses state machine constraints." >&2
      yellow "  Consider using: impetus-state.sh transition <change-name> <event>" >&2
      ;;
    workflow|context_compression|build_mode|build_pause|subagent_dispatch|tdd_mode|isolation|verify_mode|verify_strategy|review_profile|auto_transition|verify_result|verification_report|branch_status|archived|design_doc|solution_doc|solution_version|solution_status|plan|verified_at|created_at|direct_override|build_command|verify_command|handoff_context|handoff_hash|base_ref|issue_id|issue_type)
      # Valid field
      ;;
    *)
      red "ERROR: Unknown field: '$field'" >&2
      red "Valid fields:" >&2
      red "  workflow, phase, context_compression, design_doc, plan, build_mode, build_pause," >&2
      red "  subagent_dispatch, tdd_mode, isolation, verify_mode, verify_strategy, review_profile, auto_transition," >&2
      red "  verify_result, verification_report, branch_status, solution_doc, solution_version, solution_status," >&2
      red "  verified_at, created_at, archived, base_ref, direct_override," >&2
      red "  build_command, verify_command, handoff_context, handoff_hash, issue_id, issue_type" >&2
      exit 1
      ;;
  esac

  # Validate enum values
  case "$field" in
    workflow)
      validate_enum "$value" "full" "hotfix" "tweak" "solution"
      ;;
    context_compression)
      validate_enum "$value" "off" "beta"
      ;;
    phase)
      validate_enum "$value" "open" "design" "build" "verify" "archive" "review" "published"
      ;;
    build_mode)
      validate_enum "$value" "subagent-driven-development" "executing-plans" "direct"
      ;;
    build_pause)
      validate_enum "$value" "null" "plan-ready" "review-pending"
      ;;
    subagent_dispatch)
      validate_enum "$value" "null" "confirmed"
      ;;
    tdd_mode)
      validate_enum "$value" "null" "tdd" "direct"
      ;;
    isolation)
      validate_enum "$value" "branch" "worktree"
      ;;
    verify_mode)
      validate_enum "$value" "light" "full"
      ;;
    verify_strategy)
      validate_enum "$value" "standard" "subagent-driven-verify"
      ;;
    review_profile)
      validate_enum "$value" "standard" "strict" "security" "architecture"
      ;;
    auto_transition)
      validate_enum "$value" "true" "false"
      ;;
    verify_result)
      validate_enum "$value" "pending" "pass" "fail"
      ;;
    branch_status)
      validate_enum "$value" "pending" "handled"
      ;;
    archived)
      validate_enum "$value" "true" "false"
      ;;
    direct_override)
      validate_enum "$value" "true" "false"
      ;;
    issue_id)
      # Validate format if non-null (same rules as change_name)
      if [ "$value" != "null" ]; then
        if [[ ! "$value" =~ ^[a-zA-Z0-9_-]+$ ]]; then
          red "ERROR: Invalid issue_id: '$value'" >&2
          red "Valid characters: a-z, A-Z, 0-9, -, _" >&2
          exit 1
        fi
      fi
      ;;
    issue_type)
      validate_enum "$value" "story" "task" "bug"
      ;;
    solution_status)
      validate_enum "$value" "active" "archived"
      ;;
    design_doc|solution_doc|solution_version|plan|verification_report|verified_at|created_at|build_command|verify_command|handoff_context|handoff_hash)
      # No validation for path fields, date fields, or project command strings
      ;;
  esac

  # Write or update the field
  if grep -q "^${field}:" "$yaml_file"; then
    replace_yaml_field "$yaml_file" "$field" "$value"
  else
    # Field doesn't exist, append it
    echo "${field}: ${value}" >> "$yaml_file"
  fi

  green "[SET] ${field}=${value}"
}

require_phase() {
  local change_name="$1"
  local expected="$2"
  local actual
  actual=$(cmd_get "$change_name" "phase")
  if [ "$actual" != "$expected" ]; then
    red "ERROR: Cannot transition '$change_name': expected phase ${expected}, got ${actual}" >&2
    exit 1
  fi
}

require_verification_evidence() {
  local change_name="$1"
  local report branch_status
  report=$(cmd_get "$change_name" "verification_report")
  branch_status=$(cmd_get "$change_name" "branch_status")

  if [ -z "$report" ] || [ "$report" = "null" ] || [ ! -f "$report" ]; then
    red "ERROR: Cannot transition '$change_name': verification_report must point to an existing report file" >&2
    exit 1
  fi

  if [ "$branch_status" != "handled" ]; then
    red "ERROR: Cannot transition '$change_name': branch_status must be handled" >&2
    exit 1
  fi
}

require_build_decisions() {
  local change_name="$1"
  local workflow build_mode isolation direct_override build_pause subagent_dispatch
  workflow=$(cmd_get "$change_name" "workflow")
  build_mode=$(cmd_get "$change_name" "build_mode")
  isolation=$(cmd_get "$change_name" "isolation")
  direct_override=$(cmd_get "$change_name" "direct_override" 2>/dev/null || true)
  build_pause=$(cmd_get "$change_name" "build_pause" 2>/dev/null || true)
  subagent_dispatch=$(cmd_get "$change_name" "subagent_dispatch" 2>/dev/null || true)

  if [ -n "$build_pause" ] && [ "$build_pause" != "null" ]; then
    red "ERROR: Cannot transition '$change_name': build_pause='${build_pause}' must be cleared to null before leaving build" >&2
    red "  review-pending means implementation review is unresolved; resolve it (continue or route fixes through Step 4) and set build_pause null" >&2
    exit 1
  fi

  case "$isolation" in
    branch|worktree) ;;
    *)
      red "ERROR: Cannot transition '$change_name': isolation must be branch or worktree, got '${isolation:-null}'" >&2
      exit 1
      ;;
  esac

  case "$build_mode" in
    subagent-driven-development|executing-plans|direct) ;;
    *)
      red "ERROR: Cannot transition '$change_name': build_mode must be selected before leaving build, got '${build_mode:-null}'" >&2
      exit 1
      ;;
  esac

  if [ "$build_mode" = "direct" ] && [ "$workflow" != "hotfix" ] && [ "$workflow" != "tweak" ] && [ "$direct_override" != "true" ]; then
    red "ERROR: Cannot transition '$change_name': build_mode=direct is only allowed for hotfix/tweak unless direct_override=true" >&2
    exit 1
  fi

  if [ "$build_mode" = "subagent-driven-development" ] && [ "$subagent_dispatch" != "confirmed" ]; then
    red "ERROR: Cannot transition '$change_name': build_mode=subagent-driven-development requires subagent_dispatch=confirmed" >&2
    red "  Confirm the current platform has real background subagent/Task dispatch, or choose build_mode=executing-plans for lightweight execution." >&2
    exit 1
  fi
}

cmd_transition() {
  local change_name="$1"
  local event="$2"

  validate_change_name "$change_name"
  validate_enum "$event" "open-complete" "design-complete" "review-complete" "build-complete" "verify-pass" "verify-fail" "archived"

  case "$event" in
    open-complete)
      require_phase "$change_name" "open"
      local workflow
      workflow=$(cmd_get "$change_name" "workflow")
      if [ "$workflow" = "full" ] || [ "$workflow" = "solution" ]; then
        cmd_set "$change_name" phase design
      else
        cmd_set "$change_name" phase build
      fi
      ;;
    design-complete)
      require_phase "$change_name" "design"
      local workflow
      workflow=$(cmd_get "$change_name" "workflow")
      if [ "$workflow" = "solution" ]; then
        cmd_set "$change_name" phase review
      else
        cmd_set "$change_name" phase build
      fi
      ;;
    review-complete)
      require_phase "$change_name" "review"
      local workflow
      workflow=$(cmd_get "$change_name" "workflow")
      if [ "$workflow" != "solution" ]; then
        red "ERROR: review-complete is only valid for workflow=solution" >&2
        exit 1
      fi
      cmd_set "$change_name" phase published
      ;;
    build-complete)
      require_phase "$change_name" "build"
      require_build_decisions "$change_name"
      cmd_set "$change_name" phase verify
      cmd_set "$change_name" verify_result pending
      cmd_set "$change_name" verification_report null
      cmd_set "$change_name" branch_status pending
      ;;
    verify-pass)
      require_phase "$change_name" "verify"
      require_verification_evidence "$change_name"
      cmd_set "$change_name" verify_result pass
      cmd_set "$change_name" phase archive
      cmd_set "$change_name" verified_at "$(date +%Y-%m-%d)"
      ;;
    verify-fail)
      require_phase "$change_name" "verify"
      cmd_set "$change_name" verify_result fail
      cmd_set "$change_name" phase build
      cmd_set "$change_name" branch_status pending
      ;;
    archived)
      require_phase "$change_name" "archive"
      cmd_set "$change_name" archived true
      ;;
  esac

  green "[TRANSITION] ${event}"
}

# --- Check helpers for entry verification ---

CHECK_BLOCK=0

check_pass() {
  local msg="$1"
  echo "  $(green "[PASS]") $msg"
}

check_fail() {
  local msg="$1"
  echo "  $(red "[FAIL]") $msg"
  CHECK_BLOCK=1
}

check_nonempty() {
  local desc="$1"
  local path="$2"
  if file_nonempty "$path"; then
    check_pass "$desc non-empty"
  else
    check_fail "$desc missing or empty"
  fi
}

check_yaml_is() {
  local field="$1"
  local expected="$2"
  local change_name="$3"
  local actual
  actual=$(cmd_get "$change_name" "$field")
  if [ "$actual" = "$expected" ]; then
    check_pass "${field}=${actual} (expected: ${expected})"
  else
    check_fail "${field}=${actual} (expected: ${expected})"
  fi
}

check_yaml_empty() {
  local field="$1"
  local change_name="$2"
  local value
  value=$(cmd_get "$change_name" "$field")
  if [ -z "$value" ] || [ "$value" = "null" ]; then
    check_pass "${field} is empty/null"
  else
    check_fail "${field}=${value} (expected: empty/null)"
  fi
}

check_file_not_exists() {
  local desc="$1"
  local path="$2"
  if [ ! -f "$path" ]; then
    check_pass "$desc does not exist"
  else
    check_fail "$desc exists (should not exist)"
  fi
}

cmd_check() {
  local change_name="$1"
  local phase="$2"

  validate_change_name "$change_name"
  validate_enum "$phase" "open" "design" "build" "verify" "archive" "review" "published"

  local change_dir="openspec/changes/$change_name"
  local yaml_file="$change_dir/.impetus.yaml"
  local proposal_file="$change_dir/proposal.md"
  local design_file="$change_dir/design.md"
  local tasks_file="$change_dir/tasks.md"

  echo "=== Entry Check: impetus-${phase} ==="

  # .impetus.yaml must exist for all phases (state machine core)
  if [ ! -f "$yaml_file" ]; then
    red "ERROR: .impetus.yaml not found at $yaml_file"
    exit 1
  fi

  # Phase-specific checks
  case "$phase" in
    open)
      check_pass ".impetus.yaml exists"
      check_yaml_is "phase" "open" "$change_name"
      ;;
    design)
      check_pass ".impetus.yaml exists"
      check_yaml_is "phase" "design" "$change_name"
      local workflow
      workflow=$(cmd_get "$change_name" "workflow")
      if [ "$workflow" = "solution" ]; then
        check_pass "workflow=solution"
      else
        check_yaml_is "workflow" "full" "$change_name"
        check_yaml_empty "design_doc" "$change_name"
      fi
      check_nonempty "proposal.md" "$proposal_file"
      check_nonempty "design.md" "$design_file"
      check_nonempty "tasks.md" "$tasks_file"
      ;;
    review)
      check_pass ".impetus.yaml exists"
      check_yaml_is "phase" "review" "$change_name"
      check_yaml_is "workflow" "solution" "$change_name"
      local solution_doc
      solution_doc=$(cmd_get "$change_name" "solution_doc")
      if [ -n "$solution_doc" ] && [ "$solution_doc" != "null" ] && [ -f "$solution_doc" ]; then
        check_pass "solution_doc=${solution_doc} (file exists)"
      else
        check_fail "solution_doc=${solution_doc} (expected: non-null and file exists)"
      fi
      ;;
    published)
      check_pass ".impetus.yaml exists"
      check_yaml_is "phase" "published" "$change_name"
      check_yaml_is "workflow" "solution" "$change_name"
      check_yaml_is "solution_status" "active" "$change_name"
      ;;
    build)
      check_pass ".impetus.yaml exists"
      check_yaml_is "phase" "build" "$change_name"
      # design_doc required for full workflow only
      local workflow
      workflow=$(cmd_get "$change_name" "workflow")
      if [ "$workflow" = "full" ]; then
        local design_doc
        design_doc=$(cmd_get "$change_name" "design_doc")
        if [ -n "$design_doc" ] && [ "$design_doc" != "null" ] && [ -f "$design_doc" ]; then
          check_pass "design_doc=${design_doc} (file exists)"
        else
          check_fail "design_doc=${design_doc} (expected: non-null and file exists)"
        fi
      else
        check_pass "workflow=${workflow} (design_doc not required)"
      fi
      check_nonempty "proposal.md" "$proposal_file"
      check_nonempty "tasks.md" "$tasks_file"
      ;;
    verify)
      check_pass ".impetus.yaml exists"
      check_yaml_is "phase" "verify" "$change_name"
      # Check verify_result is pending or null
      local verify_result
      verify_result=$(cmd_get "$change_name" "verify_result")
      if [ "$verify_result" = "pending" ] || [ -z "$verify_result" ] || [ "$verify_result" = "null" ]; then
        check_pass "verify_result=${verify_result} (expected: pending or null)"
      else
        check_fail "verify_result=${verify_result} (expected: pending or null)"
      fi
      ;;
    archive)
      check_pass ".impetus.yaml exists"
      check_yaml_is "phase" "archive" "$change_name"
      check_yaml_is "verify_result" "pass" "$change_name"
      # Check archived is NOT true
      local archived
      archived=$(cmd_get "$change_name" "archived")
      if [ "$archived" != "true" ]; then
        check_pass "archived=${archived} (expected: not true)"
      else
        check_fail "archived=${archived} (expected: not true)"
      fi
      ;;
    *)
      red "ERROR: Unknown phase for check: $phase"
      exit 1
      ;;
  esac

  echo ""
  if [ "$CHECK_BLOCK" -eq 1 ]; then
    red "BLOCKED — fix failing checks before proceeding"
    exit 1
  else
    green "ALL CHECKS PASSED — ready to proceed"
    exit 0
  fi
}

# --- Recovery context for compaction resume ---

field_status() {
  # Args: field_name value [file_path]
  # Prints: "field_name: DONE (value)" or "field_name: PENDING"
  local field="$1"
  local value="$2"
  local file_path="${3:-}"

  if [ -z "$value" ] || [ "$value" = "null" ]; then
    echo "  - ${field}: PENDING"
  elif [ -n "$file_path" ] && [ ! -f "$file_path" ]; then
    echo "  - ${field}: BROKEN (path ${value} does not exist)"
  else
    echo "  - ${field}: DONE (${value})"
  fi
}

cmd_recover() {
  local change_name="$1"

  validate_change_name "$change_name"

  local change_dir="openspec/changes/$change_name"
  local yaml_file="$change_dir/.impetus.yaml"

  if [ ! -f "$yaml_file" ]; then
    red "ERROR: .impetus.yaml not found at $yaml_file"
    exit 1
  fi

  local phase workflow
  phase=$(cmd_get "$change_name" "phase")
  workflow=$(cmd_get "$change_name" "workflow")

  echo "=== Recovery Context: ${change_name} ==="
  echo "Phase: ${phase}"
  echo "Workflow: ${workflow}"
  echo ""

  # Read all relevant fields
  local design_doc solution_doc solution_version solution_status plan verify_result verify_mode verification_report
  local branch_status handoff_context handoff_hash isolation build_mode build_pause direct_override
  design_doc=$(cmd_get "$change_name" "design_doc")
  solution_doc=$(cmd_get "$change_name" "solution_doc")
  solution_version=$(cmd_get "$change_name" "solution_version")
  solution_status=$(cmd_get "$change_name" "solution_status")
  plan=$(cmd_get "$change_name" "plan")
  verify_result=$(cmd_get "$change_name" "verify_result")
  verify_mode=$(cmd_get "$change_name" "verify_mode")
  verification_report=$(cmd_get "$change_name" "verification_report")
  branch_status=$(cmd_get "$change_name" "branch_status")
  handoff_context=$(cmd_get "$change_name" "handoff_context")
  handoff_hash=$(cmd_get "$change_name" "handoff_hash")
  isolation=$(cmd_get "$change_name" "isolation")
  build_mode=$(cmd_get "$change_name" "build_mode")
  build_pause=$(cmd_get "$change_name" "build_pause" 2>/dev/null || true)
  direct_override=$(cmd_get "$change_name" "direct_override" 2>/dev/null || true)

  echo "State fields:"

  # Phase-specific field reporting
  case "$phase" in
    open)
      echo "  Artifacts:"
      for f in proposal.md design.md tasks.md; do
        if file_nonempty "$change_dir/$f"; then
          echo "  - ${f}: DONE"
        else
          echo "  - ${f}: PENDING"
        fi
      done
      echo ""
      echo 'Recovery action: Create or complete missing artifacts, then follow `impetus/reference/decision-point.md` for user confirmation.'
      ;;
    design)
      echo "  Artifacts:"
      for f in proposal.md design.md tasks.md; do
        if file_nonempty "$change_dir/$f"; then
          echo "  - ${f}: DONE"
        else
          echo "  - ${f}: MISSING (unexpected in design phase)"
        fi
      done
      echo ""
      echo "  Design progress:"
      if [ "$workflow" = "solution" ]; then
        field_status "solution_doc" "$solution_doc" "$solution_doc"
        field_status "solution_version" "$solution_version"
      else
        field_status "handoff_context" "$handoff_context" "$handoff_context"
        field_status "handoff_hash" "$handoff_hash"
        field_status "design_doc" "$design_doc" "$design_doc"
      fi
      echo ""
      if [ "$workflow" = "solution" ] && [ -n "$solution_doc" ] && [ "$solution_doc" != "null" ] && [ -f "$solution_doc" ]; then
        echo "Recovery action: Solution document already created and linked. Run guard to transition to review."
      elif [ "$workflow" = "solution" ]; then
        echo "Recovery action: Resume solution brainstorming, confirm direction with the user, then write solution_doc and run guard."
      elif [ -n "$design_doc" ] && [ "$design_doc" != "null" ] && [ -f "$design_doc" ]; then
        echo "Recovery action: Design Doc already created and linked. Run guard to transition to build."
      elif [ -n "$handoff_context" ] && [ "$handoff_context" != "null" ] && [ -f "$handoff_context" ]; then
        echo "Recovery action: Handoff generated but Design Doc not yet created. Resume from brainstorming confirmation (Step 1c)."
      else
        echo "Recovery action: No handoff generated yet. Start from Step 1a (generate handoff package)."
      fi
      ;;
    review)
      echo "  Solution review:"
      field_status "solution_doc" "$solution_doc" "$solution_doc"
      field_status "solution_version" "$solution_version"
      echo ""
      echo "Recovery action: Review and polish the solution document, then run guard to transition to published."
      ;;
    published)
      echo "  Published solution:"
      field_status "solution_doc" "$solution_doc" "$solution_doc"
      field_status "solution_version" "$solution_version"
      field_status "solution_status" "$solution_status"
      echo ""
      echo "Recovery action: Solution is published. Continue polishing only if the user explicitly asks, or start a separate development change."
      ;;
    build)
      echo "  Build decisions:"
      field_status "isolation" "$isolation"
      field_status "build_mode" "$build_mode"
      field_status "build_pause" "$build_pause"
      if [ "$build_mode" = "direct" ] && [ "$workflow" != "hotfix" ] && [ "$workflow" != "tweak" ]; then
        field_status "direct_override" "$direct_override"
      fi
      echo ""
      echo "  Plan:"
      field_status "plan" "$plan" "$plan"
      echo ""
      # Count completed vs pending tasks
      local tasks_file="$change_dir/tasks.md"
      local total=0 done=0 pending=0
      if [ -f "$tasks_file" ]; then
        total=$(grep -c '^\- \[' "$tasks_file" 2>/dev/null || echo "0")
        done=$(grep -c '^\- \[x\]' "$tasks_file" 2>/dev/null || echo "0")
        pending=$((total - done))
        echo "  Tasks: ${done}/${total} done, ${pending} pending"
      else
        echo "  Tasks: tasks.md MISSING"
      fi
      echo ""
      if [ "$build_pause" = "review-pending" ]; then
        echo 'Recovery action: Implementation review pending at build exit. Follow `impetus/reference/decision-point.md` to ask whether the implementation matches intent. If it matches, set build_pause null and run guard to transition to verify. If not, route the finding through Step 4 (Spec Incremental Updates): uncheck affected tasks.md items, update delta spec scenarios + design.md, then continue from the first unchecked task. Do not leave build until build_pause is null.'
      elif [ "$build_pause" = "plan-ready" ] && [ -n "$plan" ] && [ "$plan" != "null" ] && [ -f "$plan" ] && { [ "$isolation" = "null" ] || [ -z "$isolation" ] || [ "$build_mode" = "null" ] || [ -z "$build_mode" ]; }; then
        echo "Recovery action: Plan-ready pause detected. Ask the user whether to continue, then choose isolation and build mode without regenerating the plan."
      elif [ "$build_pause" = "plan-ready" ] && { [ -z "$plan" ] || [ "$plan" = "null" ] || [ ! -f "$plan" ]; }; then
        echo "Recovery action: Plan-ready pause is recorded, but the plan file is missing. Restore the plan file or rerun writing-plans before choosing execution."
      elif [ "$build_pause" = "plan-ready" ]; then
        echo "Recovery action: Plan-ready pause is stale because build decisions are already selected. Clear build_pause to null, then continue from the first unchecked task."
      elif [ "$isolation" = "null" ] || [ -z "$isolation" ]; then
        echo 'Recovery action: Isolation not selected. Follow `impetus/reference/decision-point.md` to ask user for branch/worktree choice.'
      elif [ "$build_mode" = "null" ] || [ -z "$build_mode" ]; then
        echo 'Recovery action: Build mode not selected. Follow `impetus/reference/decision-point.md` to ask user for execution method.'
      elif [ ! -f "$tasks_file" ]; then
        echo "Recovery action: tasks.md missing. Verify change directory integrity."
      elif [ "$pending" -gt 0 ]; then
        echo "Recovery action: Read tasks.md and continue from first unchecked task."
      else
        echo "Recovery action: All tasks done. Run guard to transition to verify."
      fi
      ;;
    verify)
      echo "  Verification:"
      field_status "verify_result" "$verify_result"
      field_status "verify_mode" "$verify_mode"
      field_status "verification_report" "$verification_report" "$verification_report"
      field_status "branch_status" "$branch_status"
      echo ""
      if [ "$verify_result" = "pass" ] && [ "$branch_status" = "handled" ]; then
        echo "Recovery action: Verification complete. Run guard to transition to archive."
      elif [ "$verify_result" = "pass" ]; then
        echo "Recovery action: Verification passed but branch not yet handled. Complete branch handling and set branch_status to handled."
      elif [ "$verify_result" = "fail" ]; then
        echo "Recovery action: Verification failed and rolled back to build. Resume from /impetus-build."
      else
        echo "Recovery action: Verification not yet started or in progress. Run scale assessment then verify."
      fi
      ;;
    archive)
      echo "  Archive:"
      field_status "verify_result" "$verify_result"
      field_status "archived" "$(cmd_get "$change_name" "archived")"
      echo ""
      echo "Recovery action: Run /impetus-archive to complete archiving."
      ;;
    *)
      red "ERROR: Unknown phase: $phase"
      exit 1
      ;;
  esac

  echo ""
  echo "=== End Recovery Context ==="
}

cmd_scale() {
  local change_name="$1"

  validate_change_name "$change_name"

  local change_dir="openspec/changes/$change_name"
  local yaml_file="$change_dir/.impetus.yaml"

  # Verify .impetus.yaml exists
  if [ ! -f "$yaml_file" ]; then
    red "ERROR: .impetus.yaml not found at $yaml_file"
    exit 1
  fi

  # Read metrics
  # 1. Task count: count lines matching `- [` in tasks.md
  local tasks_file="$change_dir/tasks.md"
  local task_count=0
  if [ -f "$tasks_file" ]; then
    task_count=$(grep -c '^\- \[' "$tasks_file" 2>/dev/null || echo "0")
  fi

  # 2. Delta spec count: count files named spec.md under specs/*/spec.md
  local delta_spec_count=0
  if [ -d "$change_dir/specs" ]; then
    delta_spec_count=$(find "$change_dir/specs" -name "spec.md" -type f 2>/dev/null | wc -l | tr -d ' ')
  fi

  # 3. Changed files: prefer plan base-ref, then .impetus.yaml base_ref, fall back to worktree diff
  local changed_files=0
  if git rev-parse --git-dir > /dev/null 2>&1; then
    local plan_file base_ref=""
    plan_file=$(cmd_get "$change_name" "plan" 2>/dev/null || true)
    if [ -n "$plan_file" ] && [ "$plan_file" != "null" ] && [ -f "$plan_file" ]; then
      base_ref=$(grep '^base-ref:' "$plan_file" 2>/dev/null | head -1 | sed 's/^base-ref: *//')
    fi
    # Fallback to base_ref stored in .impetus.yaml (set during init)
    if [ -z "$base_ref" ] || [ "$base_ref" = "null" ]; then
      base_ref=$(cmd_get "$change_name" "base_ref" 2>/dev/null || true)
    fi

    if [ -n "${base_ref:-}" ] && [ "$base_ref" != "null" ] && git rev-parse --verify "$base_ref" >/dev/null 2>&1; then
      changed_files=$(git diff --name-only "$base_ref"...HEAD 2>/dev/null | wc -l | tr -d ' ')
    else
      changed_files=$(git diff --name-only HEAD 2>/dev/null | wc -l | tr -d ' ')
    fi
  fi

  # Decision rules
  local result="light"
  if [ "$task_count" -gt 3 ] || [ "$delta_spec_count" -gt 1 ] || [ "$changed_files" -gt 4 ]; then
    result="full"
  fi

  # Output assessment to stderr
  echo "=== Scale Assessment: $change_name ===" >&2
  echo "  Tasks: $task_count (threshold: 3)" >&2
  echo "  Delta specs: $delta_spec_count capabilities (threshold: 1)" >&2
  echo "  Changed files: $changed_files (threshold: 4)" >&2
  echo "  → Result: $result" >&2

  # Update verify_mode in .impetus.yaml
  replace_yaml_field "$yaml_file" "verify_mode" "$result"

  green "[SCALE] verify_mode=$result"
}

# Count OTHER active changes (under openspec/changes/, excluding archive) that
# share this change's issue_id. Prints the count to stdout (0 when the change
# has no issue_id, or no siblings share it). Used by verify to decide whether a
# shared per-issue branch may be finished or must be kept for siblings.
cmd_issue_siblings() {
  local change_name="$1"

  validate_change_name "$change_name"

  local issue_id
  issue_id=$(cmd_get "$change_name" "issue_id" 2>/dev/null || true)

  # No issue linkage → no shared branch aggregation → no siblings.
  if [ -z "$issue_id" ] || [ "$issue_id" = "null" ]; then
    echo 0
    return 0
  fi

  local count=0
  local other_dir other_name other_yaml other_issue
  for other_dir in openspec/changes/*/; do
    [ -d "$other_dir" ] || continue
    other_name=$(basename "$other_dir")
    # Skip self and the archive directory.
    [ "$other_name" = "$change_name" ] && continue
    [ "$other_name" = "archive" ] && continue
    other_yaml="${other_dir}.impetus.yaml"
    [ -f "$other_yaml" ] || continue
    other_issue=$(yaml_field "issue_id" "$other_yaml")
    if [ "$other_issue" = "$issue_id" ]; then
      count=$((count + 1))
    fi
  done

  echo "$count"
}

next_skill_for() {
  local phase="$1"
  local workflow="$2"

  case "$phase" in
    open)
      if [ "$workflow" = "full" ]; then
        echo "impetus-design"
      else
        echo "impetus-${workflow}"
      fi
      ;;
    design)
      if [ "$workflow" = "solution" ]; then
        echo "impetus-solution"
      else
        echo "impetus-build"
      fi
      ;;
    review)
      echo "impetus-solution"
      ;;
    published)
      echo "impetus-solution"
      ;;
    build)
      case "$workflow" in
        hotfix|tweak) echo "impetus-${workflow}" ;;
        *) echo "impetus-verify" ;;
      esac
      ;;
    verify)
      echo "impetus-archive"
      ;;
    archive)
      echo "done"
      ;;
    *)
      echo "done"
      ;;
  esac
}

cmd_next() {
  local change_name="$1"

  validate_change_name "$change_name"

  local phase workflow auto_transition archived skill
  phase=$(cmd_get "$change_name" "phase")
  workflow=$(cmd_get "$change_name" "workflow")
  auto_transition=$(cmd_get "$change_name" "auto_transition" 2>/dev/null || true)
  archived=$(cmd_get "$change_name" "archived" 2>/dev/null || true)

  auto_transition="${auto_transition:-true}"
  if [ "$auto_transition" = "null" ]; then
    auto_transition="true"
  fi
  validate_enum "$auto_transition" "true" "false"

  if [ "$phase" = "archive" ] && [ "$archived" = "true" ]; then
    echo "NEXT: done"
    return 0
  fi

  skill=$(next_skill_for "$phase" "$workflow")
  if [ "$skill" = "done" ]; then
    echo "NEXT: done"
    return 0
  fi

  echo "SKILL: $skill"
  if [ "$auto_transition" = "true" ]; then
    echo "NEXT: auto"
  else
    echo "NEXT: manual"
    echo "HINT: Run /$skill to continue."
  fi
}

# --- Main ---

SUBCOMMAND="${1:-}"
shift || true

case "$SUBCOMMAND" in
  init)
    if [ $# -lt 2 ]; then
      red "Usage: impetus-state.sh init <change-name> <workflow> [issue_id] [issue_type]" >&2
      red "Workflows: full, hotfix, tweak, solution" >&2
      exit 1
    fi
    cmd_init "$@"
    ;;
  get)
    if [ $# -lt 2 ]; then
      red "Usage: impetus-state.sh get <change-name> <field>" >&2
      exit 1
    fi
    cmd_get "$@"
    ;;
  set)
    if [ $# -lt 3 ]; then
      red "Usage: impetus-state.sh set <change-name> <field> <value>" >&2
      exit 1
    fi
    cmd_set "$@"
    ;;
  transition)
    if [ $# -lt 2 ]; then
      red "Usage: impetus-state.sh transition <change-name> <event>" >&2
      red "Events: open-complete, design-complete, review-complete, build-complete, verify-pass, verify-fail, archived" >&2
      exit 1
    fi
    cmd_transition "$@"
    ;;
  check)
    if [ $# -lt 2 ]; then
      red "Usage: impetus-state.sh check <change-name> <phase> [--recover]" >&2
      red "Phases: open, design, build, verify, archive, review, published" >&2
      exit 1
    fi
    # Detect --recover flag (3rd argument)
    if [ "${3:-}" = "--recover" ]; then
      cmd_recover "$1"
    else
      cmd_check "$@"
    fi
    ;;
  scale)
    if [ $# -lt 1 ]; then
      red "Usage: impetus-state.sh scale <change-name>" >&2
      exit 1
    fi
    cmd_scale "$@"
    ;;
  next)
    if [ $# -lt 1 ]; then
      red "Usage: impetus-state.sh next <change-name>" >&2
      exit 1
    fi
    cmd_next "$@"
    ;;
  issue-siblings)
    if [ $# -lt 1 ]; then
      red "Usage: impetus-state.sh issue-siblings <change-name>" >&2
      exit 1
    fi
    cmd_issue_siblings "$@"
    ;;
  *)
    red "Unknown subcommand: $SUBCOMMAND" >&2
    echo "" >&2
    echo "Usage: impetus-state.sh <subcommand> <change-name> [args...]" >&2
    echo "" >&2
    echo "Subcommands:" >&2
    echo "  init <change-name> <workflow> [issue_id] [issue_type] — Initialize .impetus.yaml with workflow defaults" >&2
    echo "  get <change-name> <field>       — Read a field value from .impetus.yaml" >&2
    echo "  set <change-name> <field> <val> — Update a field value in .impetus.yaml" >&2
    echo "  transition <change-name> <event> — Apply a validated state transition" >&2
    echo "  check <change-name> <phase>    — Verify entry requirements for a phase" >&2
    echo "  scale <change-name>             — Assess and set verification mode based on metrics" >&2
    echo "  next <change-name>              — Print the next skill handoff action" >&2
    echo "  issue-siblings <change-name>    — Count other active changes sharing this change's issue_id" >&2
    echo "" >&2
    echo "Workflows: full, hotfix, tweak, solution" >&2
    echo "Phases for check: open, design, build, verify, archive, review, published" >&2
    exit 1
    ;;
esac
