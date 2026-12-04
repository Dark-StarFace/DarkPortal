# Build a Chrome-ready ZIP with manifest.json at the archive root.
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
  "icons"
)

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

Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($staging, $zipPath, [IO.Compression.CompressionLevel]::Optimal, $false)

Remove-Item -Recurse -Force $staging

# Sanity: manifest must be at zip root
$entries = [IO.Compression.ZipFile]::OpenRead($zipPath).Entries.FullName
[IO.Compression.ZipFile]::OpenRead($zipPath).Dispose()
if (-not ($entries -contains "manifest.json")) {
  throw "Pack failed: manifest.json not at ZIP root. Entries: $($entries -join ', ')"
}

Write-Host "Packed $zipPath"
Write-Output $zipPath
