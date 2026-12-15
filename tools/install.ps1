# Instala el plugin de SignalRGB para el Redragon K616 Fizz Pro.
# Uso: powershell -ExecutionPolicy Bypass -File tools/install.ps1
$ErrorActionPreference = 'Stop'

$dest = Join-Path $env:USERPROFILE 'Documents\WhirlwindFX\plugins'
$url = 'https://raw.githubusercontent.com/horilka/redragon-k616-signalrgb/main/plugin/Redragon_K616_Fizz_Pro.js'
$file = Join-Path $dest 'Redragon_K616_Fizz_Pro.js'

New-Item -ItemType Directory -Force -Path $dest | Out-Null

Write-Host "Descargando plugin..."
Invoke-WebRequest -Uri $url -OutFile $file -UseBasicParsing

Write-Host "Instalado en: $file"
Write-Host "Cierra SignalRGB por completo (icono de bandeja -> Exit) y vuelve a abrirlo."
