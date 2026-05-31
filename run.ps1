# Cross-platform launcher for Windows PowerShell
Set-Location $PSScriptRoot
Write-Host "🚀 Starting Shortcut Expander web UI..." -ForegroundColor Cyan
Start-Process node -ArgumentList "server.js" -WindowStyle Normal
Start-Sleep -Seconds 2
Write-Host "✅ Server running at http://localhost:3000" -ForegroundColor Green
Write-Host "💡 TAB expansion active in PowerShell (reload profile if needed)" -ForegroundColor Yellow