$ErrorActionPreference = "Continue"
$repo = "Dark-StarFace/DarkPortal"

$old = @(
  "v1.3.1", "v1.3.0", "v1.2.1", "v1.2.0", "v1.1.0", "v1.0.0",
  "v0.3.0", "v0.2.0", "v0.1.0", "v0.0.1"
)

foreach ($t in $old) {
  Write-Host "Deleting $t ..."
  gh release delete $t --repo $repo --yes 2>$null | Out-Null
  gh api -X DELETE "repos/$repo/git/refs/tags/$t" 2>$null | Out-Null
}

Start-Sleep -Seconds 2

$releases = @(
  @{ Tag = "v0.0.1"; Title = "DarkPortal v0.0.1 · Prototype"; Notes = "docs/release_notes_v0.0.1.md"; Latest = $false; Pre = $true },
  @{ Tag = "v0.1.0"; Title = "DarkPortal v0.1.0 · Prototype"; Notes = "docs/release_notes_v0.1.0.md"; Latest = $false; Pre = $true },
  @{ Tag = "v0.2.0"; Title = "DarkPortal v0.2.0 · Prototype"; Notes = "docs/release_notes_v0.2.0.md"; Latest = $false; Pre = $true },
  @{ Tag = "v0.3.0"; Title = "DarkPortal v0.3.0 · Prototype"; Notes = "docs/release_notes_v0.3.0.md"; Latest = $false; Pre = $true },
  @{ Tag = "v1.0.0"; Title = "DarkPortal v1.0.0 · Major"; Notes = "docs/release_notes_v1.0.0.md"; Latest = $false; Pre = $false },
  @{ Tag = "v1.1.0"; Title = "DarkPortal v1.1.0 · Minor"; Notes = "docs/release_notes_v1.1.0.md"; Latest = $false; Pre = $false },
  @{ Tag = "v1.2.0"; Title = "DarkPortal v1.2.0 · Minor"; Notes = "docs/release_notes_v1.2.0.md"; Latest = $false; Pre = $false },
  @{ Tag = "v1.2.1"; Title = "DarkPortal v1.2.1 · Patch"; Notes = "docs/release_notes_v1.2.1.md"; Latest = $false; Pre = $false },
  @{ Tag = "v1.3.0"; Title = "DarkPortal v1.3.0 · Minor"; Notes = "docs/release_notes_v1.3.0.md"; Latest = $false; Pre = $false },
  @{ Tag = "v1.3.1"; Title = "DarkPortal v1.3.1 · Patch"; Notes = "docs/release_notes_v1.3.1.md"; Latest = $true; Pre = $false }
)

foreach ($r in $releases) {
  Write-Host "Creating $($r.Tag) ..."
  if ($r.Latest) {
    if ($r.Pre) {
      gh release create $r.Tag --repo $repo --title $r.Title --notes-file $r.Notes --target main --latest --prerelease
    } else {
      gh release create $r.Tag --repo $repo --title $r.Title --notes-file $r.Notes --target main --latest
    }
  } else {
    if ($r.Pre) {
      gh release create $r.Tag --repo $repo --title $r.Title --notes-file $r.Notes --target main --latest=false --prerelease
    } else {
      gh release create $r.Tag --repo $repo --title $r.Title --notes-file $r.Notes --target main --latest=false
    }
  }
}

Write-Host "---"
gh release list --repo $repo --limit 20
