$ErrorActionPreference = "Stop"
$base = "http://localhost:8000"
$login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body '{"email":"operator@example.com","password":"Operator12345"}'
$token = $login.access_token
$h = @{ Authorization = "Bearer $token" }
$start = Invoke-RestMethod -Method Post -Uri "$base/incidents/start" -Headers $h -ContentType "application/json" -Body '{"alert":"Customers report payment deducted but no order created since 09:15 after the v2.14.0 deploy"}'
$runId = $start.run_id
Write-Output "RUNID=$runId"
for ($i = 0; $i -lt 60; $i++) {
  $run = Invoke-RestMethod -Uri "$base/incidents/$runId" -Headers $h
  Write-Output "POLL $i : $($run.status) step=$($run.current_step)"
  if ($run.status -in @("WAITING_APPROVAL", "COMPLETED", "FAILED")) { break }
  Start-Sleep -Seconds 5
}
$plan = Invoke-RestMethod -Uri "$base/incidents/$runId/plan" -Headers $h
$hyp = Invoke-RestMethod -Uri "$base/incidents/$runId/hypotheses" -Headers $h
$rec = Invoke-RestMethod -Uri "$base/incidents/$runId/reconciliation?limit=3" -Headers $h
$events = Invoke-RestMethod -Uri "$base/incidents/$runId/events" -Headers $h
$summary = Invoke-RestMethod -Uri "$base/summary" -Headers $h
$metrics = Invoke-RestMethod -Uri "$base/metrics" -Headers $h
$evalKey = Invoke-RestMethod -Uri "$base/evaluation/answer-key" -Headers $h
@{ run_id = $runId; plan = $plan; hypotheses = $hyp; reconciliation = $rec; events = $events; summary = $summary; metrics = $metrics; answer_key = $evalKey } | ConvertTo-Json -Depth 15 | Out-File $env:TEMP\run_shapes1.json -Encoding utf8
Write-Output "SAVED1 status=$($run.status)"
# Approve as admin (four-eyes), execute as operator, wait for EXECUTED
$loginA = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body '{"email":"admin@example.com","password":"Admin12345"}'
$hA = @{ Authorization = "Bearer $($loginA.access_token)" }
$hash = $plan.hash
$appr = Invoke-RestMethod -Method Post -Uri "$base/incidents/$runId/approve" -Headers $hA -ContentType "application/json" -Body (@{ plan_hash = $hash; comment = "demo approval" } | ConvertTo-Json)
$execStart = Invoke-RestMethod -Method Post -Uri "$base/incidents/$runId/execute" -Headers $h
Write-Output "EXEC_START $($execStart.status)"
for ($i = 0; $i -lt 60; $i++) {
  $run = Invoke-RestMethod -Uri "$base/incidents/$runId" -Headers $h
  Write-Output "EXECPOLL $i : $($run.status) step=$($run.current_step)"
  if ($run.status -in @("EXECUTED", "COMPLETED", "FAILED", "STOPPED")) { break }
  Start-Sleep -Seconds 5
}
$exec = Invoke-RestMethod -Uri "$base/incidents/$runId/execution" -Headers $h
$apprs = Invoke-RestMethod -Uri "$base/incidents/$runId/approvals" -Headers $h
$fin = Invoke-RestMethod -Method Post -Uri "$base/incidents/$runId/finalize" -Headers $h
$report = Invoke-RestMethod -Uri "$base/incidents/$runId/report" -Headers $h
$eval = Invoke-RestMethod -Uri "$base/evaluation/run?run_id=$runId" -Headers $hA
$lessons = Invoke-RestMethod -Uri "$base/memory/lessons" -Headers $h
$recall = Invoke-RestMethod -Uri "$base/memory/recall?query=payment%20deducted%20no%20order" -Headers $h
$tools = Invoke-RestMethod -Uri "$base/tools" -Headers $h
$llm = Invoke-RestMethod -Uri "$base/llm/status" -Headers $h
@{ run_id = $runId; execution = $exec; approvals = $apprs; report = $report; evaluation = $eval; lessons = $lessons; recall = $recall; tools = $tools; llm = $llm } | ConvertTo-Json -Depth 15 | Out-File $env:TEMP\run_shapes2.json -Encoding utf8
Write-Output "SAVED2 final=$($run.status)"
