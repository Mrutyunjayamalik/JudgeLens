# Optional standalone Windows x64 compiler. Installs only inside this project.
$ErrorActionPreference = 'Stop'
$folder = Join-Path $PSScriptRoot '.toolchain'
New-Item -ItemType Directory -Force -Path $folder | Out-Null
$zip = Join-Path $folder 'compiler.zip'
$sha = '3a8a99a53ba23f48e8f9c41214e3170a97aeb1b0b7d9dd2eb4e2c514669a2797'
if (!(Test-Path -LiteralPath $zip)) {
    Invoke-WebRequest -Uri 'https://github.com/mstorsjo/llvm-mingw/releases/download/20261215/llvm-mingw-20261215-ucrt-x86_64.zip' -OutFile $zip
}
if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $sha) {
    throw 'Compiler digest mismatch. Extraction cancelled.'
}
tar -xf $zip -C $folder
if ($LASTEXITCODE -ne 0) { throw 'Compiler extraction failed' }
Write-Output 'Compiler installed. Restart JudgeLens.'
