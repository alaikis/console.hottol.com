#!/bin/bash
# Impetus script locator — source this file to export paths to bundled scripts.
#
# Usage:
#   . /path/to/impetus/scripts/impetus-env.sh
#
# This file is sourced by workflow snippets. Do not set global shell options here.

_impetus_env_source="${BASH_SOURCE[0]:-$0}"
_impetus_script_dir="$(cd "$(dirname "$_impetus_env_source")" && pwd -P)"
_impetus_env_sourced=0
(return 0 2>/dev/null) && _impetus_env_sourced=1

export IMPETUS_GUARD="${IMPETUS_GUARD:-${_impetus_script_dir}/impetus-guard.sh}"
export IMPETUS_STATE="${IMPETUS_STATE:-${_impetus_script_dir}/impetus-state.sh}"
export IMPETUS_HANDOFF="${IMPETUS_HANDOFF:-${_impetus_script_dir}/impetus-handoff.sh}"
export IMPETUS_ARCHIVE="${IMPETUS_ARCHIVE:-${_impetus_script_dir}/impetus-archive.sh}"
export IMPETUS_YAML_VALIDATE="${IMPETUS_YAML_VALIDATE:-${_impetus_script_dir}/impetus-yaml-validate.sh}"
export IMPETUS_REPOS="${IMPETUS_REPOS:-${_impetus_script_dir}/impetus-repos.sh}"

_impetus_bash_is_usable() {
  local _impetus_bash_candidate="$1"
  if [ -z "$_impetus_bash_candidate" ]; then
    return 1
  fi
  case "$_impetus_bash_candidate" in
    */Windows/System32/bash.exe|*/windows/system32/bash.exe|*\\Windows\\System32\\bash.exe|*\\windows\\system32\\bash.exe)
      return 1
      ;;
  esac
  "$_impetus_bash_candidate" -lc 'printf impetus-bash-ok' >/dev/null 2>&1
}

_impetus_resolve_bash() {
  local _impetus_bash_candidate

  if _impetus_bash_is_usable "${IMPETUS_BASH:-}"; then
    printf '%s\n' "$IMPETUS_BASH"
    return 0
  fi

  if _impetus_bash_is_usable "${BASH:-}"; then
    printf '%s\n' "$BASH"
    return 0
  fi

  _impetus_bash_candidate="$(command -v sh 2>/dev/null | awk '{ sub(/\/sh(\.exe)?$/, "/bash.exe"); print }')"
  if _impetus_bash_is_usable "$_impetus_bash_candidate"; then
    printf '%s\n' "$_impetus_bash_candidate"
    return 0
  fi

  _impetus_bash_candidate="$(command -v bash 2>/dev/null || true)"
  if _impetus_bash_is_usable "$_impetus_bash_candidate"; then
    printf '%s\n' "$_impetus_bash_candidate"
    return 0
  fi

  return 1
}

IMPETUS_BASH="$(_impetus_resolve_bash || true)"
export IMPETUS_BASH

_impetus_env_fail() {
  echo "ERROR: Impetus scripts not found. Ensure the impetus skill is installed completely." >&2
  echo "Expected path pattern: */impetus/scripts/impetus-*.sh under project or platform skill directories" >&2
}

_impetus_bash_fail() {
  echo "ERROR: usable bash not found. Install Git Bash or set IMPETUS_BASH to a working bash executable." >&2
  echo "Windows WSL launcher bash.exe is not supported for Impetus scripts." >&2
}

_impetus_env_abort() {
  local _impetus_env_was_sourced="$_impetus_env_sourced"
  unset _impetus_env_source _impetus_script_dir _impetus_script _impetus_env_missing _impetus_env_sourced
  unset _impetus_bash_candidate
  unset -f _impetus_env_fail _impetus_bash_fail _impetus_bash_is_usable _impetus_resolve_bash
  if [ "$_impetus_env_was_sourced" -eq 1 ]; then
    unset -f _impetus_env_abort
    return 1
  fi
  exit 1
}

_impetus_env_missing=0
if [ -z "$IMPETUS_BASH" ]; then
  _impetus_bash_fail
  _impetus_env_missing=1
fi
for _impetus_script in \
  "$IMPETUS_GUARD" \
  "$IMPETUS_STATE" \
  "$IMPETUS_HANDOFF" \
  "$IMPETUS_ARCHIVE" \
  "$IMPETUS_YAML_VALIDATE" \
  "$IMPETUS_REPOS"; do
  if [ ! -f "$_impetus_script" ]; then
    _impetus_env_fail
    _impetus_env_missing=1
    break
  fi
done

if [ "$_impetus_env_missing" -ne 0 ]; then
  _impetus_env_abort
else
  unset _impetus_env_source _impetus_script_dir _impetus_script _impetus_env_missing _impetus_env_sourced
  unset _impetus_bash_candidate
  unset -f _impetus_env_fail _impetus_bash_fail _impetus_bash_is_usable _impetus_resolve_bash _impetus_env_abort
fi
