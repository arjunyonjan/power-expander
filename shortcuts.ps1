# ============================================
# SHORTCUT EXPANDER - Complete System
# ============================================

Write-Host "`nLoading shortcut expander..." -ForegroundColor Magenta

# Function to expand shortcuts
function Expand-Shortcut {
    param([string]$text)
    $jsonPath = "$HOME\shortcut-system\shortcuts.json"
    if (Test-Path $jsonPath) {
        $shortcuts = Get-Content $jsonPath -Raw -ErrorAction SilentlyContinue | ConvertFrom-Json
        if ($shortcuts.PSObject.Properties.Name -contains $text) {
            return $shortcuts.$text
        }
    }
    return $null
}

# Function to log expansion to server
function Log-Expansion {
    param([string]$alias, [string]$value)
    try {
        $body = @{alias=$alias; value=$value} | ConvertTo-Json
        $null = Invoke-RestMethod -Uri "http://localhost:3000/api/log" -Method Post -Body $body -ContentType "application/json" -ErrorAction SilentlyContinue
    }
    catch {
        # Server not running - ignore
    }
}

# TAB key handler with clipboard copy and logging
Set-PSReadLineKeyHandler -Key Tab -ScriptBlock {
    try {
        $line = $null
        $cursor = $null
        [Microsoft.PowerShell.PSConsoleReadLine]::GetBufferState([ref]$line, [ref]$cursor)
        
        if ([string]::IsNullOrWhiteSpace($line)) { return }
        
        $words = $line -split '\s+'
        if ($words.Count -eq 0) { return }
        
        $lastWord = $words[-1]
        if ([string]::IsNullOrWhiteSpace($lastWord)) { return }
        
        $jsonPath = "$HOME\shortcut-system\shortcuts.json"
        if (Test-Path $jsonPath) {
            $shortcuts = Get-Content $jsonPath -Raw -ErrorAction SilentlyContinue | ConvertFrom-Json
            if ($shortcuts -and ($shortcuts.PSObject.Properties.Name -contains $lastWord)) {
                $expansion = $shortcuts.$lastWord
                $expansion | Set-Clipboard
                $newLine = $line.Substring(0, $line.Length - $lastWord.Length) + $expansion
                [Microsoft.PowerShell.PSConsoleReadLine]::Replace(0, $line.Length, $newLine)
                Write-Host "`nCopied: $expansion" -ForegroundColor Green
                
                # Log to server (if running)
                Log-Expansion -alias $lastWord -value $expansion
            }
        }
    }
    catch {
        # Silently ignore errors
    }
}

Write-Host "Shortcut expander ready" -ForegroundColor Green
Write-Host "Type [alias] + TAB to expand and copy" -ForegroundColor Gray
Write-Host "Web UI: node server.js`n" -ForegroundColor Cyan