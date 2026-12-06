param(
    [Parameter(Mandatory = $true)]
    [string]$InputHtml,

    [Parameter(Mandatory = $true)]
    [string]$OutputPdf
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path -LiteralPath $InputHtml)) {
    throw "Input HTML file not found: $InputHtml"
}

$resolvedHtml = (Resolve-Path -LiteralPath $InputHtml).Path
$outputDir = Split-Path -Parent $OutputPdf
if ($outputDir -and -not (Test-Path -LiteralPath $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}
$resolvedPdf = [System.IO.Path]::GetFullPath($OutputPdf)

$browserCandidates = @(
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
)

$browserExe = $null
foreach ($candidate in $browserCandidates) {
    if (Test-Path -LiteralPath $candidate) {
        $browserExe = $candidate
        break
    }
}

if (-not $browserExe) {
    throw "No Chromium-based browser (Edge/Chrome) found for headless PDF rendering."
}

$fileUri = [System.Uri]::new($resolvedHtml).AbsoluteUri
$userDataDir = Join-Path $env:TEMP ("cet6_pdf_profile_" + [System.Guid]::NewGuid().ToString("N"))

try {
    $argsList = @(
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        "--user-data-dir=`"$userDataDir`"",
        "--print-to-pdf=`"$resolvedPdf`"",
        "`"$fileUri`""
    )

    $proc = Start-Process -FilePath $browserExe -ArgumentList $argsList -Wait -PassThru -NoNewWindow
    if ($proc.ExitCode -ne 0) {
        throw "Browser PDF rendering exited with code $($proc.ExitCode)"
    }
    if (-not (Test-Path -LiteralPath $resolvedPdf)) {
        throw "PDF output was not created: $resolvedPdf"
    }
    $size = (Get-Item -LiteralPath $resolvedPdf).Length
    Write-Output "PDF generated successfully: $resolvedPdf ($size bytes)"
}
finally {
    if (Test-Path -LiteralPath $userDataDir) {
        Remove-Item -LiteralPath $userDataDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
