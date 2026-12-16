# Copies new shop database backups from the VPS to this computer.
# Downloads only files that are not here yet, checks each one, and
# keeps the last $KeepDays days locally. Run by Windows Task Scheduler.
param(
    [string]$Server = "root@145.223.23.204",
    [string]$RemoteDir = "/root/backups/shop",
    [string]$LocalDir = "$env:USERPROFILE\Documents\ShopBackups",
    [int]$KeepDays = 60
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $LocalDir | Out-Null
$log = Join-Path $LocalDir "pull-backups.log"
function Write-Log($msg) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $msg" | Tee-Object -FilePath $log -Append }

$ssh = "$env:WINDIR\System32\OpenSSH\ssh.exe"
$scp = "$env:WINDIR\System32\OpenSSH\scp.exe"
$opts = @("-o", "BatchMode=yes", "-o", "ConnectTimeout=20")

try {
    # "name size" for every backup on the server
    $listing = & $ssh @opts $Server "cd $RemoteDir && for f in *.archive.gz; do [ -f `"`$f`" ] && echo `"`$f `$(wc -c < `"`$f`")`"; done"
    if ($LASTEXITCODE -ne 0) { throw "could not list backups on the server (exit $LASTEXITCODE)" }

    $new = 0
    foreach ($line in $listing) {
        $name, $size = $line -split " "
        if ($name -notmatch '^ecommerce_[0-9_-]+\.archive\.gz$') { continue }
        $dest = Join-Path $LocalDir $name
        if ((Test-Path $dest) -and ((Get-Item $dest).Length -eq [long]$size)) { continue }

        $part = "$dest.part"
        & $scp @opts -q "${Server}:$RemoteDir/$name" $part
        if ($LASTEXITCODE -ne 0) { throw "download of $name failed (exit $LASTEXITCODE)" }
        if ((Get-Item $part).Length -ne [long]$size) {
            Remove-Item $part -Force
            throw "size mismatch for $name"
        }
        Move-Item $part $dest -Force
        $new++
        Write-Log "downloaded $name ($size bytes)"
    }

    # Remove local copies older than $KeepDays days
    Get-ChildItem $LocalDir -Filter "ecommerce_*.archive.gz" |
        Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$KeepDays) } |
        ForEach-Object { Remove-Item $_.FullName -Force; Write-Log "removed old $($_.Name)" }

    $count = (Get-ChildItem $LocalDir -Filter "ecommerce_*.archive.gz").Count
    Write-Log "OK: $new new, $count backup(s) on this computer"
}
catch {
    Write-Log "FAILED: $_"
    exit 1
}
