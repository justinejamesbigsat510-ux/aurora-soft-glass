# Inlines src/* into the single-file deliverable aurora.html
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $root 'src'
$read = { param($name) Get-Content -LiteralPath (Join-Path $src $name) -Raw -Encoding UTF8 }

$styles = (& $read 'base.css') + "`n" + (& $read 'views.css')
$data = & $read 'data.js'
$app = (& $read 'app-1-core.js') + "`n" + (& $read 'app-2-views.js') + "`n" + (& $read 'app-3-wire.js')

$html = & $read 'index.template.html'
$html = $html.Replace('/*__STYLES__*/', $styles).Replace('/*__DATA__*/', $data).Replace('/*__APP__*/', $app)

$out = Join-Path $root 'aurora.html'
[System.IO.File]::WriteAllText($out, $html, [System.Text.UTF8Encoding]::new($false))
Write-Output ("Built {0} ({1:N0} bytes)" -f $out, (Get-Item -LiteralPath $out).Length)
