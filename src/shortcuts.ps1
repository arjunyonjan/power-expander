# Shortcut Expander for PowerShell
$jsonPath = "$HOME\shortcut-system\data\shortcuts.json"
$logPath = "$HOME\shortcut-system\data\expansion.log"

function Expand-Shortcut {
    param([string]$text)
    if (Test-Path $jsonPath) {
        $shortcuts = Get-Content $jsonPath -Raw | ConvertFrom-Json
        if ($shortcuts.PSObject.Properties.Name -contains $text) {
            return $shortcuts.$text
        }
    }
    return $null
}

function Write-Log {
    param([string]$alias, [string]$value)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $preview = if ($value.Length -gt 50) { $value.Substring(0,50) + "..." } else { $value }
    "$timestamp] $alias -> $preview" | Out-File $logPath -Append -Encoding utf8
}

Set-PSReadLineKeyHandler -Key Tab -ScriptBlock {
    $line = $null
    $cursor = $null
    [Microsoft.PowerShell.PSConsoleReadLine]::GetBufferState([ref]$line, [ref]$cursor)
    if ($line) {
        $lastWord = ($line -split '\s+')[-1]
        $expanded = Expand-Shortcut $lastWord
        if ($expanded) {
            $newLine = $line.Substring(0, $line.Length - $lastWord.Length) + $expanded
            [Microsoft.PowerShell.PSConsoleReadLine]::Replace(0, $line.Length, $newLine)
            $expanded | Set-Clipboard
            Write-Host "`n[Expanded] $expanded" -ForegroundColor Green
            Write-Log -alias $lastWord -value $expanded
        }
    }
}

Write-Host "Shortcut expander loaded. Type 'g' and press TAB" -ForegroundColor Green
Write-Host "Logs saved to: $logPath" -ForegroundColor Cyan