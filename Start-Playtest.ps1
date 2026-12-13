$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$addresses = @(Get-NetIPAddress -AddressFamily IPv4 -AddressState Preferred | Where-Object {
    $_.InterfaceAlias -in @('Ethernet','Wi-Fi') -and $_.IPAddress -match '^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)'
})
if (!$addresses.Count) {throw 'Connect to your home network first.'}
$interfaces = foreach ($addr in $addresses) {
    Write-Host "Open http://$($addr.IPAddress):8173/ on the same home network."
    "$($addr.IPAddress)/$($addr.PrefixLength)"
}
Write-Host 'Close this window to stop the playtest. Use only on a trusted home LAN.'
python.exe playtest.py @interfaces --port 8173
