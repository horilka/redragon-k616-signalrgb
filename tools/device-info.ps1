# Diagnóstico de solo lectura para Redragon K616 Fizz Pro (258A:0049)
# No escribe en el teclado: solo enumera dispositivos HID y sus rutas.

$ErrorActionPreference = 'Stop'

Write-Host "== Dispositivos con VID 258A / PID 0049 ==" -ForegroundColor Cyan

$devices = Get-PnpDevice -PresentOnly | Where-Object {
	$_.InstanceId -match 'USB\\VID_258A&PID_0049'
}

if (-not $devices) {
	Write-Host "No se encontró el teclado. Conéctalo por cable y vuelve a intentarlo." -ForegroundColor Yellow
	exit 1
}

$devices | Select-Object Status, Class, FriendlyName, InstanceId | Format-List

Write-Host "== Interfaces HID ==" -ForegroundColor Cyan

$devices | Where-Object Class -eq 'HIDClass' | ForEach-Object {
	$instance = $_.InstanceId
	$regPath = "HKLM:\SYSTEM\CurrentControlSet\Enum\$instance\Device Parameters"

	if (Test-Path $regPath) {
		$params = Get-ItemProperty $regPath -ErrorAction SilentlyContinue
		[pscustomobject]@{
			Device         = $_.FriendlyName
			InstanceId     = $instance
			VendorId       = ('0x{0:x4}' -f $params.VendorID)
			ProductId      = ('0x{0:x4}' -f $params.ProductID)
			UsagePage      = ('0x{0:x4}' -f $params.UsagePage)
			Usage          = ('0x{0:x4}' -f $params.Usage)
			InterfaceNumber= $params.InterfaceNumber
		}
	}
} | Format-Table -AutoSize

Write-Host "Listo. No se ha enviado nada al teclado." -ForegroundColor Green
