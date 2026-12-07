param(
    [Parameter(Mandatory = $true)]
    [string]$InputHtml,

    [Parameter(Mandatory = $true)]
    [string]$OutputPdf,

    [int]$TimeoutSeconds = 90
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

$browserCandidates = @()
if ($env:CHROME_PATH) { $browserCandidates += $env:CHROME_PATH }
$browserCandidates += @(
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    (Join-Path $env:LOCALAPPDATA "Google\Chrome\Application\chrome.exe"),
    (Join-Path $env:LOCALAPPDATA "Microsoft\Edge\Application\msedge.exe")
)

$browserExe = $null
foreach ($candidate in $browserCandidates) {
    if ($candidate -and (Test-Path -LiteralPath $candidate)) {
        $browserExe = $candidate
        break
    }
}

if (-not $browserExe) {
    throw "No Chromium-based browser (Edge/Chrome) found. Set CHROME_PATH to override."
}

$fileUri = [System.Uri]::new($resolvedHtml).AbsoluteUri
$workDir = Join-Path $env:TEMP ("cet_pdf_" + [System.Guid]::NewGuid().ToString("N"))
$userDataDir = Join-Path $workDir "profile"
$tempPdf = Join-Path $workDir "output.pdf"
New-Item -ItemType Directory -Path $workDir -Force | Out-Null

try {
    $baseArgs = @(
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--generate-pdf-document-outline",
        "--user-data-dir=`"$userDataDir`"",
        "--print-to-pdf=`"$tempPdf`""
    )

    $invokeBrowser = {
        param([bool]$NoSandbox)
        $argsList = if ($NoSandbox) { $baseArgs + @("--no-sandbox", "`"$fileUri`"") } else { $baseArgs + @("`"$fileUri`"") }
        $p = Start-Process -FilePath $browserExe -ArgumentList $argsList -PassThru -NoNewWindow
        if (-not $p.WaitForExit($TimeoutSeconds * 1000)) {
            try { $p.Kill() } catch {}
            throw "Browser PDF rendering timed out after $TimeoutSeconds seconds."
        }
        return $p.ExitCode
    }

    $exitCode = & $invokeBrowser $false
    if (($exitCode -ne 0) -and (-not (Test-Path -LiteralPath $tempPdf))) {
        $exitCode = & $invokeBrowser $true
    }
    if ($exitCode -ne 0) {
        throw "Browser PDF rendering exited with code $exitCode"
    }
    if (-not (Test-Path -LiteralPath $tempPdf)) {
        throw "Temporary PDF output was not created."
    }
    $bytes = [System.IO.File]::ReadAllBytes($tempPdf)
    $tailLen = [Math]::Min(1024, $bytes.Length)
    $tailText = [System.Text.Encoding]::GetEncoding("ISO-8859-1").GetString($bytes, $bytes.Length - $tailLen, $tailLen)
    if ($bytes.Length -lt 1024 -or [System.Text.Encoding]::ASCII.GetString($bytes, 0, 5) -ne "%PDF-" -or (-not $tailText.Contains("%%EOF"))) {
        throw "Generated PDF failed integrity signature check (%PDF- / %%EOF / >=1KB)."
    }
    Copy-Item -LiteralPath $tempPdf -Destination $resolvedPdf -Force
    Write-Output "PDF generated successfully: $resolvedPdf ($($bytes.Length) bytes)"
}
finally {
    if (Test-Path -LiteralPath $workDir) {
        Remove-Item -LiteralPath $workDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
