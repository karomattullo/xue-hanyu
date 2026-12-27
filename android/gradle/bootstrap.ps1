param([string]$Version, [string]$Url, [string]$Sha256, [string]$Cache)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path $Cache | Out-Null
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("hy-gradle-" + [guid]::NewGuid())
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
try {
  $zip = Join-Path $tmp 'gradle.zip'
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest -Uri $Url -OutFile $zip -UseBasicParsing
  $actual = (Get-FileHash -Algorithm SHA256 -Path $zip).Hash.ToLower()
  if ($actual -ne $Sha256.ToLower()) { Write-Error "gradlew: checksum mismatch (expected $Sha256, got $actual). Refusing to run an unverified download."; exit 1 }
  Expand-Archive -Path $zip -DestinationPath (Join-Path $tmp 'x') -Force
  Move-Item -Path (Join-Path $tmp "x\gradle-$Version") -Destination (Join-Path $Cache "gradle-$Version")
  Write-Host "gradlew: Gradle $Version installed in $Cache"
} finally { Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue }
