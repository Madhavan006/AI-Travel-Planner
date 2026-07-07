# Deploy.ps1 - PowerShell deployment script for AI Travel Planner
# Run with: powershell -ExecutionPolicy Bypass -File deploy.ps1

param(
    [switch]$SkipBuild,
    [switch]$SkipDeploy,
    [switch]$FrontendOnly,
    [switch]$BackendOnly
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting AI Travel Planner Deployment..." -ForegroundColor Green

# Function to write colored output
function Write-Color($message, $color) {
    Write-Host $message -ForegroundColor $color
}

# Check if Vercel CLI is installed
function Check-VercelCLI {
    if (-not (Get-Command vercel -ErrorAction SilentlyContinue)) {
        Write-Color "❌ Vercel CLI not found. Installing..." -ForegroundColor Red
        npm install -g vercel@latest
    }
}

# Check Vercel login
function Check-VercelLogin {
    try {
        $user = vercel whoami 2>$null
        if (-not $user) {
            Write-Host "⚠️  Not logged in to Vercel. Please login." -ForegroundColor Yellow
            vercel login
        }
    } catch {
        Write-Host "⚠️  Not logged in to Vercel. Please login." -ForegroundColor Yellow
        vercel login
    }
}

# Build frontend
function Build-Frontend {
    if ($SkipBuild) { return }
    
    Write-Host "🏗️  Building frontend..." -ForegroundColor Green
    Set-Location "frontend"
    
    if (-not (Test-Path "node_modules")) {
        Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
        npm install
    }
    
    Write-Host "🔨 Building frontend..." -ForegroundColor Green
    npm run build
    
    if ($LASTEXITCODE -ne 0) {
        Write-Error "❌ Frontend build failed"
        exit 1
    }
    
    Set-Location ".."
    Write-Host "✅ Frontend build successful" -ForegroundColor Green
}

# Deploy frontend
function Deploy-Frontend {
    if ($SkipDeploy -or $BackendOnly) { return }
    
    Write-Host "🚀 Deploying frontend to Vercel..." -ForegroundColor Green
    Set-Location "frontend"
    vercel --prod
    Set-Location ".."
    Write-Host "✅ Frontend deployed" -ForegroundColor Green
}

# Deploy backend
function Deploy-Backend {
    if ($SkipDeploy -or $FrontendOnly) { return }
    
    Write-Host "🚀 Deploying backend to Vercel..." -ForegroundColor Green
    Set-Location "backend"
    vercel --prod
    Set-Location ".."
    Write-Host "✅ Backend deployed" -ForegroundColor Green
}

# Main execution
try {
    Check-VercelCLI
    Check-VercelLogin
    
    if (-not $BackendOnly) {
        Build-Frontend
        Deploy-Frontend
    }
    
    if (-not $FrontendOnly) {
        Deploy-Backend
    }
    
    Write-Host "`n✅ Deployment complete!" -ForegroundColor Green
    Write-Host "`n📋 Next steps:" -ForegroundColor Cyan
    Write-Host "1. Check Vercel dashboard for deployment URLs" -ForegroundColor Gray
    Write-Host "2. Configure environment variables in Vercel dashboard" -ForegroundColor Gray
    Write-Host "3. Test the deployed application" -ForegroundColor Gray
    Write-Host "4. Set up custom domains if needed" -ForegroundColor Gray
    Write-Host "`n📋 Useful commands:" -ForegroundColor Cyan
    Write-Host "  vercel logs [deployment-url]  - View deployment logs" -ForegroundColor Gray
    Write-Host "  vercel env ls                 - List environment variables" -ForegroundColor Gray
    Write-Host "  vercel domains                - Manage custom domains" -ForegroundColor Gray
    
} catch {
    Write-Error "❌ Deployment failed: $_"
    exit 1
}