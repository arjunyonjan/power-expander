Set-Location $PSScriptRoot\..
Write-Host "🚀 Starting Shortcut Expander..." -ForegroundColor Cyan
Start-Process node -ArgumentList "web/server.js" -WindowStyle Normal