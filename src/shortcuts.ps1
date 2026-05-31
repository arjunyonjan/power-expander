# Shortcut Expander for PowerShell
$jsonPath = "$HOME\shortcut-system\data\shortcuts.json"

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
            Write-Host "`n✓ Expanded & copied: $expanded" -ForegroundColor Green
        }
    }
}

Write-Host "✅ Shortcut expander loaded. Type 'g' and press TAB" -ForegroundColor Green