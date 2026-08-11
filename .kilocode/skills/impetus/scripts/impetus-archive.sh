#!/bin/bash
# Impetus Archive — automates the archive phase in one command
# Usage: impetus-archive.sh <change-name> [--dry-run]
# Exit 0 = archive complete, exit 1 = fatal error

set -euo pipefail

IMPETUS_BASH="${IMPETUS_BASH:-${BASH:-bash}}"

red() { echo -e "\033[31m$1\033[0m" >&2; }
green() { echo -e "\033[32m$1\033[0m" >&2; }
yellow() { echo -e "\033[33m$1\033[0m" >&2; }

DRY_RUN=0
if [[ "${2:-}" == "--dry-run" ]]; then
  DRY_RUN=1
fi

# Input validation
validate_change_name() {
  local name="$1"
  if [ -z "$name" ]; then
    red "FATAL: Change name cannot be empty"
    exit 1
  fi
  if [[ ! "$name" =~ ^[a-zA-Z0-9_-]+$ ]]; then
    red "FATAL: Invalid change name: '$name'"
    red "Valid characters: a-z, A-Z, 0-9, -, _"
    exit 1
  fi
  if [[ "$name" =~ \.\. ]]; then
    red "FATAL: Change name cannot contain '..'"
    exit 1
  fi
}

CHANGE="$1"
validate_change_name "$CHANGE"

CHANGE_DIR="openspec/changes/$CHANGE"
YAML="$CHANGE_DIR/.impetus.yaml"
SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "$0" 2>/dev/null || echo "$0")" 2>/dev/null || dirname "$0")" && pwd)"
STATE_SH="$SCRIPT_DIR/impetus-state.sh"
TODAY=$(date +%Y-%m-%d)
ARCHIVE_NAME="${TODAY}-${CHANGE}"
ARCHIVE_DIR="openspec/changes/archive/${ARCHIVE_NAME}"

STEPS_OK=0
STEPS_TOTAL=0

step_ok() {
  green "  [OK] $1"
  STEPS_OK=$((STEPS_OK + 1))
  STEPS_TOTAL=$((STEPS_TOTAL + 1))
}

step_fail() {
  red "  [FAIL] $1"
  STEPS_TOTAL=$((STEPS_TOTAL + 1))
}

step_dry_run() {
  yellow "  [DRY-RUN] $1"
  STEPS_OK=$((STEPS_OK + 1))
  STEPS_TOTAL=$((STEPS_TOTAL + 1))
}

echo "=== Impetus Archive: $CHANGE ===" >&2

# --- Step 1: Read .impetus.yaml, extract paths ---

yaml_field() {
  local field="$1"
  if [ -f "$STATE_SH" ]; then
    "$IMPETUS_BASH" "$STATE_SH" get "$CHANGE" "$field" 2>/dev/null
  else
    if [ -f "$YAML" ]; then
      local value
      value=$(grep "^${field}:" "$YAML" 2>/dev/null | sed "s/^${field}: *//" || true)
      value=$(strip_inline_comment "$value")
      strip_wrapping_quotes "$value"
    fi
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
    \"*\") printf '%s\n' "${value:1:${#value}-2}" ;;
    \'*\') printf '%s\n' "${value:1:${#value}-2}" ;;
    *) printf '%s\n' "$value" ;;
  esac
}

if [ ! -f "$YAML" ]; then
  red "FATAL: .impetus.yaml not found in $CHANGE_DIR/"
  exit 1
fi

DESIGN_DOC=$(yaml_field "design_doc")
PLAN_PATH=$(yaml_field "plan")
ISSUE_ID=$(yaml_field "issue_id")

# --- Step 2: Validate entry state ---

PHASE_VAL=$(yaml_field "phase")
VERIFY_VAL=$(yaml_field "verify_result")
ARCHIVED_VAL=$(yaml_field "archived")

if [ "$PHASE_VAL" != "archive" ]; then
  red "FATAL: phase is '$PHASE_VAL', expected 'archive'"
  exit 1
fi

if [ "$VERIFY_VAL" != "pass" ]; then
  red "FATAL: verify_result is '$VERIFY_VAL', expected 'pass'. Run impetus-verify first."
  exit 1
fi

if [ "$ARCHIVED_VAL" = "true" ]; then
  red "FATAL: change already archived"
  exit 1
fi

step_ok "Entry state verified"

# --- Step 2b: Same-issue active changes check ---

if [ -n "$ISSUE_ID" ] && [ "$ISSUE_ID" != "null" ]; then
  yellow "  [INFO] issue_id=$ISSUE_ID — checking for other active changes with same issue"
  same_issue_count=0
  for other_dir in openspec/changes/*/; do
    [ -d "$other_dir" ] || continue
    other_name=$(basename "$other_dir")
    [ "$other_name" = "$CHANGE" ] && continue
    other_yaml="$other_dir.impetus.yaml"
    if [ -f "$other_yaml" ]; then
      other_issue=$(grep "^issue_id:" "$other_yaml" 2>/dev/null | sed "s/^issue_id: *//" || true)
      other_issue=$(strip_inline_comment "$other_issue")
      other_issue=$(strip_wrapping_quotes "$other_issue")
      if [ "$other_issue" = "$ISSUE_ID" ]; then
        same_issue_count=$((same_issue_count + 1))
        other_phase=$(grep "^phase:" "$other_yaml" 2>/dev/null | sed "s/^phase: *//" || true)
        yellow "  [INFO] Same issue sibling: $other_name (phase=$other_phase)"
      fi
    fi
  done
  if [ "$same_issue_count" -gt 0 ]; then
    yellow "  [INFO] $same_issue_count other active change(s) share issue_id=$ISSUE_ID"
    yellow "  [INFO] Delta specs from all same-issue changes will be merged before sync"
  fi
fi

# --- Step 3: Check archive target ---

# Determine archive path (nested under issue_id if present)
if [ -n "$ISSUE_ID" ] && [ "$ISSUE_ID" != "null" ]; then
  ARCHIVE_DIR="openspec/changes/archive/${ISSUE_ID}/${ARCHIVE_NAME}"
fi

if [ -d "$ARCHIVE_DIR" ]; then
  red "FATAL: archive target already exists: $ARCHIVE_DIR"
  exit 1
fi

step_ok "Archive target available"

# --- Step 4: Sync delta specs → main specs ---

merge_spec_requirements() {
  local main_spec="$1"
  local delta_spec="$2"
  local out_spec="$3"

  node - "$main_spec" "$delta_spec" "$out_spec" <<'NODE'
const fs = require('fs');

const [, , mainPath, deltaPath, outPath] = process.argv;
const main = fs.existsSync(mainPath) ? fs.readFileSync(mainPath, 'utf8') : '';
const delta = fs.readFileSync(deltaPath, 'utf8');

function normalizeDeltaHeadings(content) {
  return content.replace(/^#{2,3}\s+(ADDED|MODIFIED)\s+Requirements\s*$/gim, '## Requirements');
}

function splitLines(content) {
  return content.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
}

function parseSpec(content) {
  const lines = splitLines(content);
  const reqHeading = lines.findIndex((line) => /^##\s+Requirements\s*$/i.test(line));
  const firstReq = lines.findIndex((line) => /^###\s+Requirement:\s+/.test(line));
  const sectionStart = reqHeading >= 0 ? reqHeading : firstReq;

  if (sectionStart < 0) {
    return { prefix: lines, blocks: [], suffix: [] };
  }

  const prefix = reqHeading >= 0
    ? lines.slice(0, reqHeading + 1)
    : [...lines.slice(0, firstReq), '## Requirements'];
  const blocks = [];
  let suffix = [];
  let index = reqHeading >= 0 ? reqHeading + 1 : firstReq;

  while (index < lines.length) {
    const line = lines[index];
    if (/^##\s+/.test(line) && !/^###\s+Requirement:\s+/.test(line)) {
      suffix = lines.slice(index);
      break;
    }

    if (/^###\s+Requirement:\s+/.test(line)) {
      const title = line.replace(/^###\s+Requirement:\s+/, '').trim();
      const blockLines = [line];
      index += 1;
      while (index < lines.length) {
        const next = lines[index];
        if (/^###\s+Requirement:\s+/.test(next) || /^##\s+/.test(next)) break;
        blockLines.push(next);
        index += 1;
      }
      blocks.push({ title, text: trimOuterBlankLines(blockLines).join('\n') });
      continue;
    }

    index += 1;
  }

  return { prefix: trimTrailingBlankLines(prefix), blocks, suffix: trimLeadingBlankLines(suffix) };
}

function trimOuterBlankLines(lines) {
  return trimTrailingBlankLines(trimLeadingBlankLines(lines));
}

function trimLeadingBlankLines(lines) {
  let start = 0;
  while (start < lines.length && lines[start].trim() === '') start += 1;
  return lines.slice(start);
}

function trimTrailingBlankLines(lines) {
  let end = lines.length;
  while (end > 0 && lines[end - 1].trim() === '') end -= 1;
  return lines.slice(0, end);
}

function renderSpec(parsed) {
  const output = [...parsed.prefix];
  if (output.length === 0) output.push('## Requirements');
  for (const block of parsed.blocks) {
    if (output.length && output[output.length - 1].trim() !== '') output.push('');
    output.push(block.text);
  }
  if (parsed.suffix.length) {
    if (output.length && output[output.length - 1].trim() !== '') output.push('');
    output.push(...parsed.suffix);
  }
  return `${trimTrailingBlankLines(output).join('\n')}\n`;
}

function mergeByRequirement(mainContent, deltaContent) {
  const normalizedDelta = normalizeDeltaHeadings(deltaContent);
  if (!mainContent.trim()) return normalizeDeltaHeadings(deltaContent);

  const mainParsed = parseSpec(mainContent);
  const deltaParsed = parseSpec(normalizedDelta);

  if (deltaParsed.blocks.length === 0 || mainParsed.blocks.length === 0) {
    const preserved = trimTrailingBlankLines(splitLines(mainContent)).join('\n');
    const addition = trimOuterBlankLines(splitLines(normalizedDelta)).join('\n');
    return `${preserved}\n\n## Archived Delta Merge\n\n${addition}\n`;
  }

  const byTitle = new Map();
  const order = [];
  for (const block of mainParsed.blocks) {
    byTitle.set(block.title, block);
    order.push(block.title);
  }
  for (const block of deltaParsed.blocks) {
    if (!byTitle.has(block.title)) order.push(block.title);
    byTitle.set(block.title, block);
  }

  return renderSpec({
    prefix: mainParsed.prefix,
    blocks: order.map((title) => byTitle.get(title)),
    suffix: mainParsed.suffix,
  });
}

fs.writeFileSync(outPath, mergeByRequirement(main, delta));
NODE
}

sync_delta_specs() {
  local delta_root="$1"
  if [ ! -d "$delta_root" ]; then
    return 0
  fi

  for delta_spec_dir in "$delta_root"/*/; do
    [ -d "$delta_spec_dir" ] || continue
    local capability
    capability=$(basename "$delta_spec_dir")
    local delta_spec="$delta_spec_dir/spec.md"
    local main_spec="openspec/specs/$capability/spec.md"

    if [ ! -f "$delta_spec" ]; then
      continue
    fi

    if [ "$DRY_RUN" -eq 1 ]; then
      step_dry_run "Would sync: $capability → $main_spec"
      continue
    fi

    if [ ! -f "$main_spec" ]; then
      mkdir -p "openspec/specs/$capability"
    elif ! cmp -s "$main_spec" "$delta_spec"; then
      yellow "  [DIFF] Delta spec differs from main spec before sync: $capability"
      diff -u "$main_spec" "$delta_spec" >&2 || true
    fi
    local tmp_spec
    tmp_spec="$(mktemp)"
    merge_spec_requirements "$main_spec" "$delta_spec" "$tmp_spec"
    cp "$tmp_spec" "$main_spec"
    rm -f "$tmp_spec"

    step_ok "Delta spec merged: $capability → openspec/specs/$capability/spec.md"
  done
}

# Sync current change's delta specs first
sync_delta_specs "$CHANGE_DIR/specs"

# If issue_id is set, also sync delta specs from same-issue sibling active changes
if [ -n "$ISSUE_ID" ] && [ "$ISSUE_ID" != "null" ]; then
  for sibling_dir in openspec/changes/*/; do
    [ -d "$sibling_dir" ] || continue
    sibling_name=$(basename "$sibling_dir")
    [ "$sibling_name" = "$CHANGE" ] && continue
    sibling_yaml="$sibling_dir.impetus.yaml"
    if [ -f "$sibling_yaml" ]; then
      sibling_issue=$(grep "^issue_id:" "$sibling_yaml" 2>/dev/null | sed "s/^issue_id: *//" || true)
      sibling_issue=$(strip_inline_comment "$sibling_issue")
      sibling_issue=$(strip_wrapping_quotes "$sibling_issue")
      if [ "$sibling_issue" = "$ISSUE_ID" ]; then
        if [ -d "$sibling_dir/specs" ]; then
          yellow "  [INFO] Merging delta specs from sibling: $sibling_name"
          sync_delta_specs "$sibling_dir/specs"
        fi
      fi
    fi
  done
fi

# --- Step 5: Annotate design doc frontmatter ---

annotate_frontmatter() {
  local file="$1"
  local extra_fields="$2"

  if [ ! -f "$file" ]; then
    return 0
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    step_dry_run "Would annotate: $file"
    return 0
  fi

  if head -1 "$file" | grep -q '^---'; then
    local tmp_file
    tmp_file=$(mktemp)
    awk -v archive="$ARCHIVE_NAME" -v extra="$extra_fields" '
      /^archived-with:/ { next }
      NR==1 && /^---/ { print; next }
      /^---/ && NR>1 {
        print "archived-with: " archive
        if (extra != "") print extra
        print; next
      }
      { print }
    ' "$file" > "$tmp_file"
    mv "$tmp_file" "$file"
  else
    local tmp_file
    tmp_file=$(mktemp)
    {
      echo "---"
      echo "archived-with: $ARCHIVE_NAME"
      if [ -n "$extra_fields" ]; then
        echo "$extra_fields"
      fi
      echo "status: final"
      echo "---"
      cat "$file"
    } > "$tmp_file"
    mv "$tmp_file" "$file"
  fi

  step_ok "Annotated: $file"
}

if [ -n "$DESIGN_DOC" ] && [ "$DESIGN_DOC" != "null" ]; then
  annotate_frontmatter "$DESIGN_DOC" "status: final"
fi

# --- Step 6: Annotate plan frontmatter ---

if [ -n "$PLAN_PATH" ] && [ "$PLAN_PATH" != "null" ]; then
  annotate_frontmatter "$PLAN_PATH" ""
fi

# --- Step 7: Move change to archive ---

if [ "$DRY_RUN" -eq 1 ]; then
  step_dry_run "Would move: $CHANGE_DIR → $ARCHIVE_DIR"
else
  if [ -n "$ISSUE_ID" ] && [ "$ISSUE_ID" != "null" ]; then
    mkdir -p "openspec/changes/archive/${ISSUE_ID}"
  else
    mkdir -p "openspec/changes/archive"
  fi
  mv "$CHANGE_DIR" "$ARCHIVE_DIR"
  step_ok "Moved to: $ARCHIVE_DIR"
fi

# --- Step 8: Mark archived via impetus-state transition ---

ARCHIVE_YAML="$ARCHIVE_DIR/.impetus.yaml"

if [ "$DRY_RUN" -eq 1 ]; then
  step_dry_run "Would set archived: true in $ARCHIVE_YAML"
else
  if [ -f "$ARCHIVE_YAML" ]; then
    "$IMPETUS_BASH" "$STATE_SH" transition "$ARCHIVE_NAME" archived >/dev/null
    step_ok "archived: true"
  else
    step_fail "archived: true (.impetus.yaml not found after move)"
  fi
fi

# --- Step 8.5: Update issue group _summary.md ---

if [ -n "$ISSUE_ID" ] && [ "$ISSUE_ID" != "null" ] && [ "$DRY_RUN" -eq 0 ]; then
  issue_group_dir="openspec/changes/archive/${ISSUE_ID}"
  summary_file="$issue_group_dir/_summary.md"
  total_archived=0
  has_active=0

  # Count archived changes in this issue group
  for archived_dir in "$issue_group_dir"/*/; do
    [ -d "$archived_dir" ] || continue
    total_archived=$((total_archived + 1))
  done

  # Check if there are remaining active changes with same issue_id
  for active_dir in openspec/changes/*/; do
    [ -d "$active_dir" ] || continue
    active_yaml="$active_dir.impetus.yaml"
    if [ -f "$active_yaml" ]; then
      active_issue=$(grep "^issue_id:" "$active_yaml" 2>/dev/null | sed "s/^issue_id: *//" || true)
      active_issue=$(strip_inline_comment "$active_issue")
      active_issue=$(strip_wrapping_quotes "$active_issue")
      if [ "$active_issue" = "$ISSUE_ID" ]; then
        has_active=1
        break
      fi
    fi
  done

  # Generate _summary.md
  {
    echo "# Issue: ${ISSUE_ID} — Archive Summary"
    echo ""
    echo "Last updated: $(date +%Y-%m-%d)"
    if [ "$has_active" -eq 1 ]; then
      echo "Status: **in-progress** (active changes remain)"
    else
      echo "Status: **complete** (all changes archived)"
    fi
    echo ""
    echo "## Archived Changes (${total_archived})"
    echo ""
    for archived_dir in "$issue_group_dir"/*/; do
      [ -d "$archived_dir" ] || continue
      archived_name=$(basename "$archived_dir")
      archived_yaml="$archived_dir.impetus.yaml"
      archived_phase="unknown"
      archived_verify="unknown"
      if [ -f "$archived_yaml" ]; then
        archived_phase=$(grep "^phase:" "$archived_yaml" 2>/dev/null | sed "s/^phase: *//" || echo "unknown")
        archived_verify=$(grep "^verify_result:" "$archived_yaml" 2>/dev/null | sed "s/^verify_result: *//" || echo "unknown")
      fi
      echo "- **${archived_name}** — phase: ${archived_phase}, verify: ${archived_verify}"
    done
    echo ""
  } > "$summary_file"

  step_ok "Issue summary updated: $summary_file"
fi

# --- Step 9: Print summary ---

echo "" >&2
if [ -n "$ISSUE_ID" ] && [ "$ISSUE_ID" != "null" ]; then
  echo "  Issue: $ISSUE_ID" >&2
fi
if [ "$DRY_RUN" -eq 1 ]; then
  yellow "Dry run complete. $STEPS_OK/$STEPS_TOTAL steps would succeed."
else
  green "Archive complete. $STEPS_OK/$STEPS_TOTAL steps succeeded."
fi

if [ "$STEPS_OK" -lt "$STEPS_TOTAL" ]; then
  exit 1
fi

exit 0
