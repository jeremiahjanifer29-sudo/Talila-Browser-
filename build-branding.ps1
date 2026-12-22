param([string]$IconPath = (Join-Path $PSScriptRoot 'talila.ico'))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$images = @()
foreach ($size in @(16, 32, 48, 64, 256)) {
    $bitmap = [System.Drawing.Bitmap]::new($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.ScaleTransform($size / 256.0, $size / 256.0)
    $background = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 32, 17, 48))
    $graphics.FillEllipse($background, 4, 4, 248, 248)
    $pen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(255, 245, 80, 173), 12)
    $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
    $points = [System.Drawing.Point[]]@(
        [System.Drawing.Point]::new(128, 37), [System.Drawing.Point]::new(219, 128),
        [System.Drawing.Point]::new(128, 219), [System.Drawing.Point]::new(37, 128)
    )
    $graphics.DrawPolygon($pen, $points)
    $inner = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 133, 225, 243))
    $graphics.FillPolygon($inner, [System.Drawing.Point[]]@(
        [System.Drawing.Point]::new(128, 78), [System.Drawing.Point]::new(178, 128),
        [System.Drawing.Point]::new(128, 178), [System.Drawing.Point]::new(78, 128)
    ))
    $memory = [System.IO.MemoryStream]::new()
    $bitmap.Save($memory, [System.Drawing.Imaging.ImageFormat]::Png)
    $images += ,@{ Size = $size; Bytes = $memory.ToArray() }
    $memory.Dispose(); $inner.Dispose(); $pen.Dispose(); $background.Dispose()
    $graphics.Dispose(); $bitmap.Dispose()
}
$stream = [System.IO.File]::Create($IconPath)
$writer = [System.IO.BinaryWriter]::new($stream)
try {
    $writer.Write([uint16]0); $writer.Write([uint16]1); $writer.Write([uint16]$images.Count)
    $offset = 6 + 16 * $images.Count
    foreach ($image in $images) {
        $dimension = if ($image.Size -eq 256) { 0 } else { $image.Size }
        $writer.Write([byte]$dimension); $writer.Write([byte]$dimension)
        $writer.Write([byte]0); $writer.Write([byte]0)
        $writer.Write([uint16]1); $writer.Write([uint16]32)
        $writer.Write([uint32]$image.Bytes.Length); $writer.Write([uint32]$offset)
        $offset += $image.Bytes.Length
    }
    foreach ($image in $images) { $writer.Write([byte[]]$image.Bytes) }
} finally { $writer.Dispose(); $stream.Dispose() }
