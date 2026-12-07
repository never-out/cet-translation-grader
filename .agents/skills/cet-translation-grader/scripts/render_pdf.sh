#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: ./render_pdf.sh <input.html> <output.pdf>" >&2
  exit 1
fi

INPUT_HTML="$1"
OUTPUT_PDF="$2"
TIMEOUT_SEC="${PDF_TIMEOUT_SEC:-30}"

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
  "${CHROME_HEADLESS_SHELL:-}" \
  "$(command -v chrome-headless-shell 2>/dev/null || true)" \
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
if [ "${PDF_NO_SANDBOX:-0}" = "1" ] || [ "$(id -u)" -eq 0 ] || [ -f "/.dockerenv" ]; then
  SANDBOX_FLAG=(--no-sandbox)
fi

HEADLESS_FLAG="--headless=new"
case "$BROWSER" in
  *headless*shell*) HEADLESS_FLAG="--headless" ;;
esac

CMD=(
  "$BROWSER"
  "$HEADLESS_FLAG"
  --disable-gpu
  --no-pdf-header-footer
  --generate-pdf-document-outline
  "${SANDBOX_FLAG[@]}"
  --user-data-dir="$WORK_DIR/profile"
  --print-to-pdf="$TMP_PDF"
  "$FILE_URI"
)

# Portable timeout watchdog (works on macOS without GNU timeout)
"${CMD[@]}" >/dev/null 2>&1 &
BROWSER_PID=$!
(
  sleep "$TIMEOUT_SEC"
  kill "$BROWSER_PID" 2>/dev/null || true
) &
WATCHDOG_PID=$!

wait "$BROWSER_PID" 2>/dev/null || true
kill "$WATCHDOG_PID" 2>/dev/null || true
wait "$WATCHDOG_PID" 2>/dev/null || true

SIZE=0
if [ -f "$TMP_PDF" ]; then
  SIZE=$(wc -c < "$TMP_PDF" | tr -d ' ')
fi
if [ ! -f "$TMP_PDF" ] || [ "$SIZE" -lt 1024 ] || [ "$(head -c 5 "$TMP_PDF")" != "%PDF-" ] || ! tail -c 1024 "$TMP_PDF" | grep -q "%%EOF"; then
  echo "Generated PDF failed integrity check (%PDF- / %%EOF / >=1KB)." >&2
  exit 1
fi

cp "$TMP_PDF" "$ABS_PDF"
echo "PDF generated successfully: $ABS_PDF ($SIZE bytes)"
