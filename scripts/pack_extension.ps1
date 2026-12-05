# Build a Chrome-ready ZIP with manifest.json at the archive root.
# Entry paths use forward slashes (Chrome rejects Windows backslash ZIP paths).
param(
  [string]$OutDir = ""
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$version = (Get-Content ".\VERSION" -Raw).Trim()
if (-not $version) { throw "VERSION missing" }

if (-not $OutDir) {
  $OutDir = Join-Path $root "release"
}
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$staging = Join-Path $env:TEMP ("DarkPortal-pack-" + [guid]::NewGuid().ToString("n"))
New-Item -ItemType Directory -Force -Path $staging | Out-Null

$include = @(
  "manifest.json",
  "newtab.html",
  "VERSION",
  "LICENSE",
  "NOTICE",
  "README.md",
  "css",
  "js",
  "icons",
  "wallpapers"
)
# js/extra-widgets.js ships inside js/
# js/ includes vendor/ (fflate) used by in-app updater

foreach ($item in $include) {
  $src = Join-Path $root $item
  if (-not (Test-Path $src)) { throw "Missing $item" }
  $dest = Join-Path $staging $item
  if (Test-Path $src -PathType Container) {
    Copy-Item -Recurse -Force $src $dest
  } else {
    Copy-Item -Force $src $dest
  }
}

$zipName = "DarkPortal-$version.zip"
$zipPath = Join-Path $OutDir $zipName
if (Test-Path $zipPath) { Remove-Item -Force $zipPath }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [IO.Compression.ZipFile]::Open($zipPath, [IO.Compression.ZipArchiveMode]::Create)
try {
  Get-ChildItem -Path $staging -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($staging.Length).TrimStart("\", "/")
    $entryName = $rel.Replace("\", "/")
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $_.FullName,
      $entryName,
      [IO.Compression.CompressionLevel]::Optimal
    )
  }
} finally {
  $zip.Dispose()
}

Remove-Item -Recurse -Force $staging

$check = [IO.Compression.ZipFile]::OpenRead($zipPath)
try {
  $names = $check.Entries | ForEach-Object { $_.FullName }
  if (-not ($names -contains "manifest.json")) {
    throw "Pack failed: manifest.json not at ZIP root."
  }
  if (-not ($names -contains "icons/icon16.png")) {
    throw "Pack failed: icons/icon16.png missing or wrong separators. Found: $($names -join ', ')"
  }
} finally {
  $check.Dispose()
}

Write-Host "Packed $zipPath"
Write-Output $zipPath
