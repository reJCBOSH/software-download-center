# 根据 scripts/.png-manifest.json 渲染示例长图教程（PNG）
# 用法：pwsh -File scripts/generate-sample-pngs.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outRoot = Join-Path $root 'site-data'
$manifestPath = Join-Path $PSScriptRoot '.png-manifest.json'
if (-not (Test-Path -LiteralPath $manifestPath)) {
    throw "未找到 $manifestPath，请先运行 node scripts/generate-sample-data.mjs"
}
$manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding utf8 | ConvertFrom-Json

$W = 1080
$PAD = 56
$CARD_W = $W - 2 * $PAD
$HEADER_H = 400
$CARD_PAD = 36
$NUM_SIZE = 76
$NUM_GAP = 28
$TEXT_W = $CARD_W - 2 * $CARD_PAD - $NUM_SIZE - $NUM_GAP

function C([string]$hex) { return [System.Drawing.ColorTranslator]::FromHtml($hex) }

function New-RoundPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $p.AddArc($x, $y, $d, $d, 180, 90)
    $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $p.CloseFigure()
    return $p
}

function Wrap-Lines([System.Drawing.Graphics]$g, [string]$text, [System.Drawing.Font]$font, [single]$maxWidth) {
    $lines = [System.Collections.Generic.List[string]]::new()
    $cur = ''
    foreach ($ch in $text.ToCharArray()) {
        if ($ch -eq "`n") { if ($cur.Length -gt 0) { $lines.Add($cur); $cur = '' }; continue }
        $test = $cur + $ch
        if ($g.MeasureString($test, $font).Width -gt $maxWidth -and $cur.Length -gt 0) {
            $lines.Add($cur)
            $cur = [string]$ch
        } else {
            $cur = $test
        }
    }
    if ($cur.Length -gt 0) { $lines.Add($cur) }
    return , $lines
}

$fontTitle = [System.Drawing.Font]::new('Microsoft YaHei', 56, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontSub = [System.Drawing.Font]::new('Microsoft YaHei', 28, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fontTag = [System.Drawing.Font]::new('Microsoft YaHei', 25, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontStepTitle = [System.Drawing.Font]::new('Microsoft YaHei', 40, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontBody = [System.Drawing.Font]::new('Microsoft YaHei', 32, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fontNum = [System.Drawing.Font]::new('Segoe UI', 38, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontFoot = [System.Drawing.Font]::new('Microsoft YaHei', 26, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontFootSm = [System.Drawing.Font]::new('Microsoft YaHei', 23, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

# 测量用 Graphics
$probeBmp = New-Object System.Drawing.Bitmap 8, 8
$probe = [System.Drawing.Graphics]::FromImage($probeBmp)

$sfCenter = New-Object System.Drawing.StringFormat
$sfCenter.Alignment = [System.Drawing.StringAlignment]::Center
$sfCenter.LineAlignment = [System.Drawing.StringAlignment]::Center

foreach ($spec in $manifest) {
    # 预处理步骤换行和高度
    $laid = @()
    $y = $HEADER_H + 44
    foreach ($step in $spec.steps) {
        $lines = Wrap-Lines $probe ([string]$step.d) $fontBody $TEXT_W
        $titleH = 54
        $lineH = 52
        $textH = $titleH + 10 + ($lines.Count * $lineH)
        $cardH = [Math]::Max(($CARD_PAD * 2 + $textH), ($CARD_PAD * 2 + $NUM_SIZE))
        $laid += [pscustomobject]@{ Title = [string]$step.t; Lines = $lines; CardH = $cardH; TextH = $textH }
        $y += $cardH + 26
    }
    $footerH = 150
    $H = [int]($y + $footerH)
    if ($y - 26 + $CARD_PAD -gt $HEADER_H) { $H = [int]($y + $footerH - 10) }

    $bmp = New-Object System.Drawing.Bitmap $W, $H
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.Clear((C '#EFF4F9'))

    # ---------- 头部 ----------
    $headRect = New-Object System.Drawing.Rectangle 0, 0, $W, $HEADER_H
    $headGrad = New-Object System.Drawing.Drawing2D.LinearGradientBrush $headRect, (C '#07162E'), (C '#0E367A'), 32.0
    $g.FillRectangle($headGrad, $headRect)
    $headGrad.Dispose()

    $softWhite = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(30, 255, 255, 255))
    $g.FillEllipse($softWhite, $W - 260, -160, 460, 460)
    $g.FillEllipse($softWhite, $W - 180, 220, 300, 300)
    $softWhite.Dispose()

    $ringPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(70, 255, 255, 255)), 2
    $g.DrawEllipse($ringPen, $W - 200, 150, 360, 360)
    $ringPen.Dispose()

    # 标签胶囊
    $tagText = [string]$spec.tag
    $tagW = [int]($g.MeasureString($tagText, $fontTag).Width + 48)
    $tagPath = New-RoundPath $PAD 72 $tagW 50 25
    $tagBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(60, 15, 163, 163))
    $g.FillPath($tagBrush, $tagPath)
    $tagBrush.Dispose(); $tagPath.Dispose()
    $tagPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(170, 127, 220, 213)), 1.5
    $tagPath2 = New-RoundPath $PAD 72 $tagW 50 25
    $g.DrawPath($tagPen, $tagPath2)
    $tagPen.Dispose(); $tagPath2.Dispose()
    $g.DrawString($tagText, $fontTag, (New-Object System.Drawing.SolidBrush (C '#B5ECE7')), $PAD + 24, 83)

    # 标题（支持自动缩小字号防溢出）
    $titleFont = $fontTitle
    $titleW = $g.MeasureString([string]$spec.title, $titleFont).Width
    if ($titleW -gt ($W - 2 * $PAD)) {
        $titleFont = [System.Drawing.Font]::new('Microsoft YaHei', 46, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    }
    $g.DrawString([string]$spec.title, $titleFont, (New-Object System.Drawing.SolidBrush (C '#FFFFFF')), $PAD - 2, 146)
    $g.DrawString([string]$spec.subtitle, $fontSub, (New-Object System.Drawing.SolidBrush (C '#C3D3E4')), $PAD, 236)

    # 红色装饰短线
    $lineBrush = New-Object System.Drawing.SolidBrush (C '#0E367A')
    $g.FillRectangle($lineBrush, $PAD, 304, 84, 5)
    $lineBrush.Dispose()

    # 头部底部金线
    $g.FillRectangle((New-Object System.Drawing.SolidBrush (C '#0E367A')), 0, $HEADER_H - 5, $W, 5)

    # ---------- 步骤卡片 ----------
    $curY = $HEADER_H + 44
    $idx = 0
    foreach ($item in $laid) {
        $idx++
        $x = $PAD

        # 卡片阴影与本体
        $shadow = New-RoundPath ($x + 3) ($curY + 5) $CARD_W $item.CardH 26
        $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(18, 7, 33, 61))), $shadow)
        $shadow.Dispose()

        $card = New-RoundPath $x $curY $CARD_W $item.CardH 26
        $g.FillPath((New-Object System.Drawing.SolidBrush (C '#FFFFFF')), $card)
        $cardPen = New-Object System.Drawing.Pen (C '#DFE6EF'), 1.5
        $g.DrawPath($cardPen, $card)
        $cardPen.Dispose(); $card.Dispose()

        # 左侧红色竖条
        $accent = New-RoundPath $x ($curY + 30) 6 ($item.CardH - 60) 3
        $g.FillPath((New-Object System.Drawing.SolidBrush (C '#0E367A')), $accent)
        $accent.Dispose()

        # 序号圆
        $nx = $x + $CARD_PAD
        $ny = $curY + $CARD_PAD
        $numRect = New-Object System.Drawing.Rectangle $nx, $ny, $NUM_SIZE, $NUM_SIZE
        $numGrad = New-Object System.Drawing.Drawing2D.LinearGradientBrush $numRect, (C '#164A94'), (C '#0B8383'), 45.0
        $g.FillEllipse($numGrad, $numRect)
        $numGrad.Dispose()
        $g.DrawString([string]$idx, $fontNum, (New-Object System.Drawing.SolidBrush (C '#07162E')), (New-Object System.Drawing.RectangleF $nx, $ny, $NUM_SIZE, $NUM_SIZE), $sfCenter)

        # 标题 + 正文
        $tx = $nx + $NUM_SIZE + $NUM_GAP
        $ty = $curY + $CARD_PAD
        $g.DrawString($item.Title, $fontStepTitle, (New-Object System.Drawing.SolidBrush (C '#07213D')), $tx, $ty)
        $ly = $ty + 54 + 10
        $bodyBrush = New-Object System.Drawing.SolidBrush (C '#4C5D70')
        foreach ($ln in $item.Lines) {
            $g.DrawString($ln, $fontBody, $bodyBrush, $tx, $ly)
            $ly += 52
        }
        $bodyBrush.Dispose()

        $curY += $item.CardH + 26
    }

    # ---------- 页脚 ----------
    $fy = $H - $footerH + 28
    $g.FillRectangle((New-Object System.Drawing.SolidBrush (C '#0E367A')), $PAD, $fy, 54, 4)
    $g.DrawString('浙江芮航海运集团 · 软件下载中心', $fontFoot, (New-Object System.Drawing.SolidBrush (C '#07213D')), $PAD, $fy + 18)
    $g.DrawString('示例长图教程 · 正式使用时请替换为由实际操作截图拼接的长图', $fontFootSm, (New-Object System.Drawing.SolidBrush (C '#7B8898')), $PAD, $fy + 58)

    $abs = Join-Path $outRoot ([string]$spec.file)
    $dir = Split-Path -Parent $abs
    if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    $bmp.Save($abs, [System.Drawing.Imaging.ImageFormat]::Png)

    $g.Dispose(); $bmp.Dispose()
    Write-Output "已生成 $($spec.file)  (${W}x${H})"
}

$probe.Dispose(); $probeBmp.Dispose()
Write-Output "完成，共 $($manifest.Count) 张长图教程"