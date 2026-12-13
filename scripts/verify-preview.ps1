param([string]$Apk = "$PSScriptRoot\..\android\app\build\outputs\apk\release\app-release.apk")
$ErrorActionPreference = "Stop"
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$tools = Join-Path $sdk "build-tools\37.0.0"
$file = (Resolve-Path -LiteralPath $Apk).Path
& "$tools\apksigner.bat" verify --print-certs $file
if ($LASTEXITCODE -ne 0) { throw 'APK signature verification failed' }
$details = & "$tools\aapt.exe" dump badging $file
if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect Android package' }
if (!($details -match "package: name='app.voltvision.charging'")) { throw 'Unexpected application ID' }
if ($details -match "application-debuggable") { throw 'Expected a standalone preview' }
if ($details -match "android.permission.CAMERA") { throw 'Unexpected camera access' }
if (!($details -match "android.permission.RECORD_AUDIO")) { throw 'Optional dictation permission missing' }
$details | Select-String "^(package:|sdkVersion:|targetSdkVersion:|native-code:|application-label:)"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::OpenRead($file)
try {
    foreach ($entry in 'assets/index.android.bundle', 'lib/arm64-v8a/libreactnative.so') {
        if ($archive.GetEntry($entry).Length -le 0) { throw "Missing or empty $entry" }
    }
} finally { $archive.Dispose() }
Get-FileHash -LiteralPath $file -Algorithm SHA256 | ForEach-Object Hash
