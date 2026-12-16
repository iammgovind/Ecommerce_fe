# Smoke test: every read endpoint the FE pages use, through the Vite proxy.
# Usage: .\scripts\smoke.ps1
$ErrorActionPreference = "Continue"
$base = "http://localhost:5174/api"

$login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" `
  -ContentType "application/json" `
  -Body '{"email":"admin@example.com","password":"Admin12345"}'
$headers = @{ Authorization = "Bearer $($login.access_token)" }
Write-Output ("Logged in as " + $login.user.email + " (" + $login.user.role + ")")

$gets = @(
  "/summary",
  "/incidents?limit=5",
  "/logs?limit=3",
  "/payments?limit=3",
  "/orders?limit=3",
  "/events?limit=3",
  "/deployments",
  "/tools",
  "/tool-calls?limit=3",
  "/knowledge/search?query=payment%20captured",
  "/knowledge/documents",
  "/memory/lessons?limit=3",
  "/memory/recall?query=payment",
  "/incident-reports?limit=3",
  "/notifications?limit=3",
  "/idempotency-keys?limit=3",
  "/metrics",
  "/evaluation/answer-key",
  "/llm/status",
  "/auth/users"
)

$failures = 0
foreach ($path in $gets) {
  try {
    $null = Invoke-RestMethod -Method Get -Uri "$base$path" -Headers $headers -TimeoutSec 10
    Write-Output ("OK    " + $path)
  } catch {
    $failures++
    Write-Output ("FAIL  " + $path + "  ->  " + $_.Exception.Message)
  }
}
Write-Output ("----")
if ($failures -eq 0) { Write-Output "ALL ENDPOINTS OK" } else { Write-Output ("$failures endpoint(s) failed") }
