param([string]$Directory, [string]$Source, [string]$Display)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore
$width = 120; $height = 80; $stride = $width * 3
$colors = @(@(20,20,230), @(20,210,20), @(230,20,20), @(20,210,230)) # BGR corners
$bytes = New-Object byte[] ($stride * $height)
for ($y = 0; $y -lt $height; $y++) {
  for ($x = 0; $x -lt $width; $x++) {
    $color = $colors[([int]($x -ge $width / 2)) + 2 * ([int]($y -ge $height / 2))]
    for ($channel = 0; $channel -lt 3; $channel++) { $bytes[$y * $stride + $x * 3 + $channel] = $color[$channel] }
  }
}
$bitmap = [System.Windows.Media.Imaging.BitmapSource]::Create($width, $height, 96, 96, [System.Windows.Media.PixelFormats]::Bgr24, $null, $bytes, $stride)
$jobs = @()
for ($orientation = 1; $orientation -le 8; $orientation++) {
  $metadata = [System.Windows.Media.Imaging.BitmapMetadata]::new('jpg')
  $metadata.SetQuery('/app1/ifd/{ushort=274}', [UInt16]$orientation)
  $encoder = [System.Windows.Media.Imaging.JpegBitmapEncoder]::new()
  $encoder.QualityLevel = 100
  $encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bitmap, $null, $metadata, $null))
  $inputPath = Join-Path $Directory "$orientation.jpg"
  $stream = [System.IO.File]::Create($inputPath)
  try { $encoder.Save($stream) } finally { $stream.Dispose() }
  $jobs += @{ source = "orientation-$orientation"; sourcePath = $inputPath; outputPath = (Join-Path $Directory "$orientation-output.jpg") }
}
$jobsPath = Join-Path $Directory 'jobs.json'
[System.IO.File]::WriteAllText($jobsPath, (ConvertTo-Json -InputObject $jobs))
& (Join-Path $PSScriptRoot '../scripts/convert-heic.ps1') -JobsPath $jobsPath -ResultsPath (Join-Path $Directory 'results.json')
if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw 'Orientation conversion failed' }
function Decode([string]$Path) {
  return [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]::new($Path), [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad).Frames[0]
}
function Pixel($Image, [int]$X, [int]$Y) {
  $pixel = New-Object byte[] 3
  $Image.CopyPixels([System.Windows.Int32Rect]::new($X, $Y, 1, 1), $pixel, 3, 0)
  return ,$pixel
}
$orders = @(@(0,1,2,3), @(1,0,3,2), @(3,2,1,0), @(2,3,0,1), @(0,2,1,3), @(2,0,3,1), @(3,1,2,0), @(1,3,0,2))
for ($index = 0; $index -lt 8; $index++) {
  $image = Decode $jobs[$index].outputPath
  $expectedWidth = if ($index -ge 4) { $height } else { $width }
  $expectedHeight = if ($index -ge 4) { $width } else { $height }
  if ($image.PixelWidth -ne $expectedWidth -or $image.PixelHeight -ne $expectedHeight) { throw "Orientation $($index + 1): wrong dimensions" }
  for ($corner = 0; $corner -lt 4; $corner++) {
    $x = [int]($image.PixelWidth * $(if ($corner % 2) { .75 } else { .25 }))
    $y = [int]($image.PixelHeight * $(if ($corner -ge 2) { .75 } else { .25 }))
    $actual = Pixel $image $x $y
    $expected = $colors[$orders[$index][$corner]]
    for ($channel = 0; $channel -lt 3; $channel++) { if ([Math]::Abs([int]$actual[$channel] - $expected[$channel]) -gt 5) { throw "Orientation $($index + 1): wrong corner $corner" } }
  }
  if ($image.ColorContexts.Count -ne 1) { throw 'Missing sRGB output profile' }
}
Write-Host '8 orientations passed (dimensions, corner colors, embedded profiles)'
$original = Decode $Source
$target = [System.Windows.Media.ColorContext]::new([System.Windows.Media.PixelFormats]::Bgra32)
$reference = [System.Windows.Media.Imaging.ColorConvertedBitmap]::new($original, $original.ColorContexts[0], $target, [System.Windows.Media.PixelFormats]::Bgr24)
$output = Decode $Display
$difference = 0; $samples = 0
for ($y = 1; $y -lt 10; $y++) {
  for ($x = 1; $x -lt 10; $x++) {
    $a = Pixel $reference ([int]($reference.PixelWidth * $x / 10)) ([int]($reference.PixelHeight * $y / 10))
    $b = Pixel $output ([int]($output.PixelWidth * $x / 10)) ([int]($output.PixelHeight * $y / 10))
    for ($channel = 0; $channel -lt 3; $channel++) { $difference += [Math]::Abs([int]$a[$channel] - [int]$b[$channel]); $samples++ }
  }
}
$average = $difference / $samples
if ($average -gt 2) { throw "HEIC/JPEG color difference too large: $average" }
Write-Host "HEIC color samples passed: mean absolute RGB error $average / 255 (81 samples)"
