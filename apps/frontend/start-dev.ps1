# Start GIVVLY Frontend Development Server
$env:NODE_ENV = "development"
$env:PORT = "5173"

Write-Host "Starting GIVVLY Frontend on port 5173..." -ForegroundColor Cyan

$process = Start-Process -FilePath "C:\Program Files\nodejs\node.exe" `
  -ArgumentList "node_modules/.bin/vite", "--port", "5173", "--host", "--open" `
  -WorkingDirectory (Split-Path -Parent $MyInvocation.MyCommand.Path) `
  -WindowStyle Normal `
  -PassThru

Write-Host "Frontend server started with PID: $($process.Id)" -ForegroundColor Green
Write-Host "Access: http://localhost:5173" -ForegroundColor Yellow
