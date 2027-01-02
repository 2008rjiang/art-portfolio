param([Parameter(Mandatory = $true)][string]$JobsPath, [Parameter(Mandatory = $true)][string]$ResultsPath)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore

function Read-Orientation($Frame, [string]$SourcePath) {
  foreach ($query in @('/app1/ifd/{ushort=274}', '/ifd/{ushort=274}')) {
    try {
      $value = $Frame.Metadata.GetQuery($query)
      if ($null -ne $value -and [int]$value -ge 1 -and [int]$value -le 8) { return [int]$value }
    } catch { }
  }
  # The HEIF property handler exposes orientation when its metadata reader
  # does not expose a TIFF query. Container transforms are decoded by WIC.
  $shell = New-Object -ComObject Shell.Application
  try {
    $folder = $shell.Namespace([System.IO.Path]::GetDirectoryName($SourcePath))
    $item = $folder.ParseName([System.IO.Path]::GetFileName($SourcePath))
    $value = $item.ExtendedProperty('System.Photo.Orientation')
    if ($null -ne $value -and [int]$value -ge 1 -and [int]$value -le 8) { return [int]$value }
  } finally { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($shell) }
  return 1
}

$jobs = Get-Content -LiteralPath $JobsPath -Raw -Encoding UTF8 | ConvertFrom-Json
$results = @()
foreach ($job in $jobs) {
  try {
    $decoder = [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]::new($job.sourcePath), [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
    $frame = $decoder.Frames[0]
    $sourceWidth = $frame.PixelWidth
    $sourceHeight = $frame.PixelHeight
    $orientation = Read-Orientation $frame $job.sourcePath
    $targetColor = [System.Windows.Media.ColorContext]::new([System.Windows.Media.PixelFormats]::Bgra32)
    $sourceColor = $targetColor
    $hasProfile = $null -ne $frame.ColorContexts -and $frame.ColorContexts.Count -gt 0
    if ($hasProfile) { $sourceColor = $frame.ColorContexts[0] }
    # Convert through Windows color management and embed the sRGB destination
    # profile. Unprofiled RGB images are treated as sRGB, never auto-enhanced.
    $pixels = [System.Windows.Media.Imaging.ColorConvertedBitmap]::new($frame, $sourceColor, $targetColor, [System.Windows.Media.PixelFormats]::Bgr24)
    $transforms = [System.Windows.Media.TransformGroup]::new()
    switch ($orientation) {
      2 { $transforms.Children.Add([System.Windows.Media.ScaleTransform]::new(-1, 1)) }
      3 { $transforms.Children.Add([System.Windows.Media.RotateTransform]::new(180)) }
      4 { $transforms.Children.Add([System.Windows.Media.ScaleTransform]::new(1, -1)) }
      5 { $transforms.Children.Add([System.Windows.Media.RotateTransform]::new(90)); $transforms.Children.Add([System.Windows.Media.ScaleTransform]::new(-1, 1)) }
      6 { $transforms.Children.Add([System.Windows.Media.RotateTransform]::new(90)) }
      7 { $transforms.Children.Add([System.Windows.Media.RotateTransform]::new(270)); $transforms.Children.Add([System.Windows.Media.ScaleTransform]::new(-1, 1)) }
      8 { $transforms.Children.Add([System.Windows.Media.RotateTransform]::new(270)) }
    }
    if ($transforms.Children.Count -gt 0) { $pixels = [System.Windows.Media.Imaging.TransformedBitmap]::new($pixels, $transforms) }
    $pixels.Freeze()
    $contexts = [System.Collections.ObjectModel.ReadOnlyCollection[System.Windows.Media.ColorContext]]::new([System.Windows.Media.ColorContext[]]@($targetColor))
    $encoder = [System.Windows.Media.Imaging.JpegBitmapEncoder]::new()
    $encoder.QualityLevel = 100
    $encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($pixels, $null, $null, $contexts))
    $stream = [System.IO.File]::Create($job.outputPath)
    try { $encoder.Save($stream) } finally { $stream.Dispose() }
    # Read dimensions from the encoded output, not from artwork metadata.
    $output = [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]::new($job.outputPath), [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
    $results += [pscustomobject]@{
      source = $job.source; width = $output.Frames[0].PixelWidth; height = $output.Frames[0].PixelHeight
      sourceWidth = $sourceWidth; sourceHeight = $sourceHeight; orientation = $orientation
      decoder = $decoder.CodecInfo.FriendlyName; embeddedSourceProfile = $hasProfile
      colorSpace = 'sRGB'; embeddedOutputProfile = ($output.Frames[0].ColorContexts.Count -gt 0)
    }
    Write-Host ('[art-assets] Converted ' + $job.source)
    $frame = $null; $pixels = $null; $encoder = $null; $decoder = $null; $output = $null
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
  } catch {
    [Console]::Error.WriteLine('[art-assets] Failed ' + $job.source + ': ' + $_.Exception.Message + '. Verify that Windows HEIF/HEVC decoding is installed and that the source is readable.')
    exit 1
  }
}
$json = ConvertTo-Json -InputObject @($results) -Depth 5
[System.IO.File]::WriteAllText($ResultsPath, $json, [System.Text.UTF8Encoding]::new($false))
