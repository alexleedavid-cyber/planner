# 프로젝트 소스 백업 (tar로 ZIP, node_modules / dist / .git 제외)
# CMD에서 동일 동작: cd /d "Planner경로" && tar --exclude=node_modules --exclude=dist --exclude=.git -a -cf ..\Planner-backup.zip .
$ErrorActionPreference = 'Stop'
$src = Split-Path -Parent $PSScriptRoot
$parent = Split-Path -Parent $src
$stamp = Get-Date -Format 'yyyy-MM-dd-HHmm'
$dest = Join-Path $parent "Planner-backup-$stamp.zip"
Push-Location $src
try {
  if (Test-Path $dest) { Remove-Item $dest -Force }
  & tar --exclude=node_modules --exclude=dist --exclude=.git -a -cf $dest .
  $info = Get-Item $dest
  Write-Host "OK"
  Write-Host $info.FullName
  Write-Host ("SizeBytes: " + $info.Length)
}
finally {
  Pop-Location
}
