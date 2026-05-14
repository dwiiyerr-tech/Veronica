#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   sanitize_proof.sh <input-file> [output-file]
#
# This script redacts common sensitive patterns from text evidence
# before sharing with maintainers or bounty programs.

if [[ $# -lt 1 || $# -gt 2 ]]; then
  echo "Usage: $0 <input-file> [output-file]" >&2
  exit 1
fi

in_file="$1"
out_file="${2:-${in_file%.txt}.sanitized.txt}"

if [[ ! -f "$in_file" ]]; then
  echo "Input file not found: $in_file" >&2
  exit 1
fi

sed -E \
  -e 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/[REDACTED_EMAIL]/g' \
  -e 's/(0x)?[A-Fa-f0-9]{32,}/[REDACTED_HEX]/g' \
  -e 's/\b([A-Za-z0-9_\-]{20,})\b/[REDACTED_TOKEN]/g' \
  -e 's/(account|routing|iban|swift|wallet)[^[:space:]]*/\1:[REDACTED]/Ig' \
  "$in_file" > "$out_file"

echo "Sanitized output written to: $out_file"
