#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: ./render_pdf.sh <input.html> <output.pdf>" >&2
  exit 1
fi

INPUT_HTML="$1"
OUTPUT_PDF="$2"

if [ ! -f "$INPUT_HTML" ]; then
  echo "Input HTML file not found: $INPUT_HTML" >&2
  exit 1
fi

ABS_HTML="$(cd "$(dirname "$INPUT_HTML")" && pwd)/$(basename "$INPUT_HTML")"
mkdir -p "$(dirname "$OUTPUT_PDF")"
ABS_PDF="$(cd "$(dirname "$OUTPUT_PDF")" && pwd)/$(basename "$OUTPUT_PDF")"

BROWSER=""
for candidate in \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  "$(command -v google-chrome 2>/dev/null || true)" \
  "$(command -v google-chrome-stable 2>/dev/null || true)" \
  "$(command -v chromium 2>/dev/null || true)" \
  "$(command -v chromium-browser 2>/dev/null || true)" \
  "$(command -v microsoft-edge 2>/dev/null || true)"; do
  if [ -n "$candidate" ] && [ -x "$candidate" ]; then
    BROWSER="$candidate"
    break
  fi
done

if [ -z "$BROWSER" ]; then
  echo "No Chromium-based browser (Chrome/Edge/Chromium) found." >&2
  exit 1
fi

TMP_PROFILE="$(mktemp -d "${TMPDIR:-/tmp}/cet6-pdf-profile-XXXXXX")"
trap 'rm -rf "$TMP_PROFILE"' EXIT

"$BROWSER" \
  --headless=new \
  --disable-gpu \
  --no-sandbox \
  --no-pdf-header-footer \
  --user-data-dir="$TMP_PROFILE" \
  --print-to-pdf="$ABS_PDF" \
  "file://$ABS_HTML"

if [ ! -f "$ABS_PDF" ]; then
  echo "PDF output was not created: $ABS_PDF" >&2
  exit 1
fi

SIZE=$(wc -c < "$ABS_PDF" | tr -d ' ')
echo "PDF generated successfully: $ABS_PDF ($SIZE bytes)"
