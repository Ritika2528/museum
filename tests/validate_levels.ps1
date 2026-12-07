$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$indexHtml = Get-Content -Raw (Join-Path $root "index.html")
$levelsJs = Get-Content -Raw (Join-Path $root "levels.js")
$gameJs = Get-Content -Raw (Join-Path $root "game.js")
$audioJs = Get-Content -Raw (Join-Path $root "audio.js")
$rendererJs = Get-Content -Raw (Join-Path $root "renderer.js")

$failures = 0

function Assert-True($cond, $msg) {
  if (-not $cond) {
    Write-Host "FAIL: $msg" -ForegroundColor Red
    $script:failures++
  } else {
    Write-Host "PASS: $msg" -ForegroundColor Green
  }
}

# 1. Verify all script tags in index.html exist on disk
$scriptMatches = [regex]::Matches($indexHtml, '<script\s+src="([^"]+)"')
Assert-True ($scriptMatches.Count -eq 4) "index.html loads 4 modular JS scripts"
foreach ($m in $scriptMatches) {
  $src = $m.Groups[1].Value
  Assert-True (Test-Path (Join-Path $root $src)) "Script file exists: $src"
}

# 2. Verify every getElementById(...) in game.js exists in index.html
$idRefs = [regex]::Matches($gameJs, 'document\.getElementById\("([^"]+)"\)') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique
foreach ($id in $idRefs) {
  Assert-True ($indexHtml -match "id=`"$([regex]::Escape($id))`"") "DOM element #$id exists in index.html"
}

# 3. Verify balanced braces/parens in all JS files (outside strings/comments rough check)
foreach ($pair in @(
  @{ name = "audio.js"; text = $audioJs },
  @{ name = "levels.js"; text = $levelsJs },
  @{ name = "renderer.js"; text = $rendererJs },
  @{ name = "game.js"; text = $gameJs }
)) {
  $openCurly = ([regex]::Matches($pair.text, '\{')).Count
  $closeCurly = ([regex]::Matches($pair.text, '\}')).Count
  Assert-True ($openCurly -eq $closeCurly) "$($pair.name) has balanced curly braces ($openCurly/$closeCurly)"
}

# 4. Validate all 5 levels in levels.js
$levelIds = [regex]::Matches($levelsJs, 'id:\s*(\d+)') | ForEach-Object { [int]$_.Groups[1].Value }
Assert-True (($levelIds -join ",") -eq "1,2,3,4,5") "levels.js defines levels 1 through 5"

# Extract each level block and validate coordinates against interior bounds [24..936, 24..536]
$levelBlocks = $levelsJs -split '(?=\{\s*id:\s*\d+,)' | Where-Object { $_ -match '^\{\s*id:\s*\d+' }
Assert-True ($levelBlocks.Count -eq 5) "Parsed 5 level blocks cleanly"

function PointInRect($px, $py, $pad, $rect) {
  return ($px + $pad -gt $rect.x) -and ($px - $pad -lt ($rect.x + $rect.w)) -and
         ($py + $pad -gt $rect.y) -and ($py - $pad -lt ($rect.y + $rect.h))
}

foreach ($blk in $levelBlocks) {
  $id = [regex]::Match($blk, 'id:\s*(\d+)').Groups[1].Value

  # Parse explicit wall rects { x: ..., y: ..., w: ..., h: ... } inside walls: [ ... ]
  $wallsSection = [regex]::Match($blk, 'walls:\s*\[(?s)(.*?)\]').Groups[1].Value
  $walls = @()
  foreach ($wm in [regex]::Matches($wallsSection, '\{\s*x:\s*(\d+),\s*y:\s*(\d+),\s*w:\s*(\d+),\s*h:\s*(\d+)\s*\}')) {
    $walls += @{
      x = [int]$wm.Groups[1].Value
      y = [int]$wm.Groups[2].Value
      w = [int]$wm.Groups[3].Value
      h = [int]$wm.Groups[4].Value
    }
  }
  # Add perimeter walls
  $walls += @{ x = 0; y = 0; w = 960; h = 24 }
  $walls += @{ x = 0; y = 536; w = 960; h = 24 }
  $walls += @{ x = 0; y = 0; w = 24; h = 560 }
  $walls += @{ x = 936; y = 0; w = 24; h = 560 }

  # Check playerStart clearance
  $ps = [regex]::Match($blk, 'playerStart:\s*\{\s*x:\s*(\d+),\s*y:\s*(\d+)\s*\}')
  $sx = [int]$ps.Groups[1].Value; $sy = [int]$ps.Groups[2].Value
  $startBlocked = $false
  foreach ($w in $walls) { if (PointInRect $sx $sy 14 $w) { $startBlocked = $true } }
  Assert-True (-not $startBlocked) "Level $id playerStart ($sx,$sy) is clear of all walls"

  # Check artifacts clearance
  $artSection = [regex]::Match($blk, 'artifacts:\s*\[(?s)(.*?)\]').Groups[1].Value
  $artMatches = [regex]::Matches($artSection, '\{\s*x:\s*(\d+),\s*y:\s*(\d+),')
  Assert-True ($artMatches.Count -ge 4) "Level $id has $($artMatches.Count) artifacts"
  foreach ($am in $artMatches) {
    $ax = [int]$am.Groups[1].Value; $ay = [int]$am.Groups[2].Value
    $blocked = $false
    foreach ($w in $walls) { if (PointInRect $ax $ay 14 $w) { $blocked = $true } }
    Assert-True (-not $blocked) "Level $id artifact ($ax,$ay) is clear of all walls"
  }

  # Check blocker waypoints clearance
  $blkSection = [regex]::Match($blk, 'blockers:\s*\[(?s)(.*?)\],\s*keycards:').Groups[1].Value
  foreach ($wp in [regex]::Matches($blkSection, '\{\s*x:\s*(\d+),\s*y:\s*(\d+)\s*\}')) {
    $bx = [int]$wp.Groups[1].Value; $by = [int]$wp.Groups[2].Value
    $blocked = $false
    foreach ($w in $walls) { if (PointInRect $bx $by 12 $w) { $blocked = $true } }
    Assert-True (-not $blocked) "Level $id blocker waypoint ($bx,$by) is clear of all walls"
  }
}

if ($failures -gt 0) {
  Write-Host "`nValidation failed with $failures error(s)." -ForegroundColor Red
  exit 1
}

Write-Host "`nAll validation checks passed!" -ForegroundColor Green
exit 0
