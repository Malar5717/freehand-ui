param(
  [Parameter(Mandatory=$true)][string]$OutPath,
  [string]$ImagePath = "",
  [string]$ElementsJson = "[]",
  [string]$ElementsFile = "",
  [int]$W = 880,
  [int]$H = 495,
  [int]$MaxDim = 720,
  [long]$Quality = 78
)

$ErrorActionPreference = "Stop"
$tplPath = Join-Path $PSScriptRoot "template.html"
$html = [System.IO.File]::ReadAllText($tplPath, [System.Text.Encoding]::UTF8)

if ($ElementsFile -and (Test-Path $ElementsFile)) {
  $ElementsJson = [System.IO.File]::ReadAllText($ElementsFile, [System.Text.Encoding]::UTF8).Trim()
}
if (-not $ElementsJson) { $ElementsJson = "[]" }

$dataUri = ""
$portraitStyle = ""

if ($ImagePath -and (Test-Path $ImagePath)) {
  Add-Type -AssemblyName System.Drawing
  $img = [System.Drawing.Image]::FromFile($ImagePath)
  try {
    $origW = $img.Width
    $origH = $img.Height
    $scale = [Math]::Min(1.0, $MaxDim / [Math]::Max($origW, $origH))
    $W = [int][Math]::Round($origW * $scale)
    $H = [int][Math]::Round($origH * $scale)
    $bmp = New-Object System.Drawing.Bitmap($W, $H)
    try {
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $g.Clear([System.Drawing.Color]::White)
      $g.DrawImage($img, 0, 0, $W, $H)
      $g.Dispose()

      $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
      $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
      $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $Quality)
      $ms = New-Object System.IO.MemoryStream
      $bmp.Save($ms, $codec, $ep)
      $bytes = $ms.ToArray()
      $ms.Dispose()
      $dataUri = "data:image/jpeg;base64," + [Convert]::ToBase64String($bytes)
    } finally {
      $bmp.Dispose()
    }
  } finally {
    $img.Dispose()
  }
  if ($H -gt $W) {
    $portraitStyle = "max-height: 380px; width: auto; max-width: 100%; margin: 0 auto;"
  }
}

$html = $html.Replace("__W__", [string]$W).Replace("__H__", [string]$H).Replace("__BG_DATA_URI__", $dataUri).Replace("__PORTRAIT_STYLE__", $portraitStyle).Replace("__INITIAL_ELEMENTS__", $ElementsJson)

$outDir = Split-Path -Parent $OutPath
if ($outDir -and -not (Test-Path $outDir)) {
  New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($OutPath, $html, $utf8NoBom)
$len = (Get-Item $OutPath).Length
Write-Output "OK ${W}x${H} ${len}B"
