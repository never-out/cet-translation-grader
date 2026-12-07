#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: ./render_pdf.sh <input.html> <output.pdf>" >&2
  exit 1
fi

INPUT_HTML="$1"
OUTPUT_PDF="$2"
TIMEOUT_SEC="${PDF_TIMEOUT_SEC:-90}"

if [ ! -f "$INPUT_HTML" ]; then
  echo "Input HTML file not found: $INPUT_HTML" >&2
  exit 1
fi

ABS_HTML="$(cd "$(dirname "$INPUT_HTML")" && pwd)/$(basename "$INPUT_HTML")"
mkdir -p "$(dirname "$OUTPUT_PDF")"
ABS_PDF="$(cd "$(dirname "$OUTPUT_PDF")" && pwd)/$(basename "$OUTPUT_PDF")"

BROWSER=""
for candidate in \
  "${CHROME_PATH:-}" \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  "/snap/bin/chromium" \
  "/var/lib/flatpak/exports/bin/org.chromium.Chromium" \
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
  echo "No Chromium-based browser (Chrome/Edge/Chromium) found. Set CHROME_PATH to override." >&2
  exit 1
fi

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/cet-pdf-XXXXXX")"
trap 'rm -rf "$WORK_DIR"' EXIT
TMP_PDF="$WORK_DIR/output.pdf"

FILE_URI="$(python3 -c 'import pathlib,sys; print(pathlib.Path(sys.argv[1]).as_uri())' "$ABS_HTML" 2>/dev/null || echo "file://$ABS_HTML")"

SANDBOX_FLAG=()
if [ "$(id -u)" -eq 0 ] || [ -f "/.dockerenv" ]; then
  SANDBOX_FLAG=(--no-sandbox)
fi

CMD=(
  "$BROWSER"
  --headless=new
  --disable-gpu
  --no-pdf-header-footer
  --generate-pdf-document-outline
  "${SANDBOX_FLAG[@]}"
  --user-data-dir="$WORK_DIR/profile"
  --print-to-pdf="$TMP_PDF"
  "$FILE_URI"
)

if command -v timeout >/dev/null 2>&1; then
  timeout "$TIMEOUT_SEC" "${CMD[@]}"
else
  "${CMD[@]}"
fi

if [ ! -f "$TMP_PDF" ] || [ "$(head -c 5 "$TMP_PDF")" != "%PDF-" ]; then
  echo "Generated PDF failed integrity check." >&2
  exit 1
fi

cp "$TMP_PDF" "$ABS_PDF"
SIZE=$(wc -c < "$ABS_PDF" | tr -d ' ')
echo "PDF generated successfully: $ABS_PDF ($SIZE bytes)"
