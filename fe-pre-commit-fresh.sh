#!/usr/bin/env bash
# fe-pre-commit-fresh.sh — refuse a commit made from a STALE checkout.
#
# Install as .git/hooks/pre-commit in the front-end clone:
#   cp fe-pre-commit-fresh.sh .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
#
# Why: on 2026-12-19 Hermes edited on a stale base and its merge reverted the
# R3 FIPS wording / freegate forms / disclosures twice. Editing from a stale
# copy is the root cause; this hook makes it impossible to commit that way.
#
# It exits 1 when origin/main has commits you do not have yet:
#   git fetch origin main --quiet
#   git rev-list --count HEAD..origin/main != 0  -> abort, tell you to pull
set -uo pipefail

git fetch origin main --quiet 2>/dev/null || exit 0   # offline: don't block

behind=$(git rev-list --count HEAD..origin/main 2>/dev/null || echo 0)
if [ "${behind:-0}" -gt 0 ]; then
  echo
  echo "  ✋ STALE CHECKOUT: origin/main is $behind commit(s) ahead of your HEAD."
  echo "     Run:  git pull --rebase origin main"
  echo "     then  re-apply your edit on the fresh tree and commit again."
  echo
  exit 1
fi
exit 0
