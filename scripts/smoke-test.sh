#!/usr/bin/env bash
# Checks that the running store works through the website address (nginx -> backend -> database).
# Usage: scripts/smoke-test.sh [base_url]     default: http://localhost:8080
set -euo pipefail
BASE="${1:-http://localhost:8080}"

echo "Waiting for $BASE ..."
for i in $(seq 1 45); do
  if curl -fsS -o /dev/null "$BASE/"; then break; fi
  [ "$i" -eq 45 ] && { echo "FAIL: website did not start"; exit 1; }
  sleep 2
done

echo "1) Website returns the React page"
curl -fsS "$BASE/" | grep -qi '<div id="root"' || { echo "FAIL: no React root"; exit 1; }

echo "2) API (through nginx) returns products from the database"
curl -fsS -H 'Authorization: Bearer demo-token' -H 'x-user-role: customer' "$BASE/api/products" \
  | grep -q 'Wireless Headphones' || { echo "FAIL: products missing"; exit 1; }

echo "3) API rejects a request without a token (security still on)"
code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/products")
[ "$code" = "401" ] || { echo "FAIL: expected 401, got $code"; exit 1; }

echo "SMOKE TEST PASSED"
