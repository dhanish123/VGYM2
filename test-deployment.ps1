# VGym Deployment Test Script

$BACKEND_URL = "https://vgym-backend.onrender.com"
$FRONTEND_URL = "http://localhost:5174"

Write-Host "🧪 VGym Deployment Test" -ForegroundColor Cyan
Write-Host "========================" -ForegroundColor Cyan

# Test 1: Backend Health
Write-Host "`n1️⃣ Testing Backend Health..."
try {
    $response = Invoke-WebRequest -Uri "$BACKEND_URL/health" -Method GET -TimeoutSec 10
    Write-Host "✅ Backend is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend is DOWN" -ForegroundColor Red
    Write-Host "Error: $_"
}

# Test 2: GraphQL Endpoint
Write-Host "`n2️⃣ Testing GraphQL Endpoint..."
try {
    $graphqlQuery = @{
        query = "query { __typename }"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "$BACKEND_URL/graphql" `
        -Method POST `
        -ContentType "application/json" `
        -Body $graphqlQuery `
        -TimeoutSec 10
    
    Write-Host "✅ GraphQL endpoint is working" -ForegroundColor Green
} catch {
    Write-Host "⚠️ GraphQL endpoint error" -ForegroundColor Yellow
    Write-Host "Error: $_"
}

# Test 3: Login API
Write-Host "`n3️⃣ Testing Login API..."
try {
    $loginData = @{
        email = "vgym@example.com"
        password = "Password123"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "$BACKEND_URL/api/v1/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginData `
        -TimeoutSec 10
    
    $responseBody = $response.Content | ConvertFrom-Json
    Write-Host "✅ Login API is working" -ForegroundColor Green
    Write-Host "User: $($responseBody.user.email)"
} catch {
    Write-Host "❌ Login API failed" -ForegroundColor Red
    Write-Host "Error: $_"
}

# Test 4: Check Response Time
Write-Host "`n4️⃣ Checking Response Time..."
$stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
try {
    Invoke-WebRequest -Uri "$BACKEND_URL" -Method GET -TimeoutSec 10 | Out-Null
} catch { }
$stopwatch.Stop()
Write-Host "Response time: $($stopwatch.ElapsedMilliseconds)ms" -ForegroundColor Cyan

Write-Host "`n✅ Test Complete!" -ForegroundColor Green
