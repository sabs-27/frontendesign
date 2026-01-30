# Bulk Upload Script for Learning Platform
# Uploads files to R2 and creates database records
# Usage: .\bulk-upload-simple.ps1 -JsonFile "upload-data.json"

param(
    [Parameter(Mandatory=$true)]
    [string]$JsonFile,
    
    [string]$ApiBase = "https://learning-platform-api.sabareeshrao.workers.dev",
    [string]$R2Bucket = "learning-simulations"
)

# Read JSON file
$json = Get-Content $JsonFile -Raw | ConvertFrom-Json

$courseId = $json.course_id
$sectionId = $json.section_id

Write-Host "`n=== Bulk Upload to Course: $courseId, Section: $sectionId ===" -ForegroundColor Cyan
Write-Host ""

# Process each item
$items = $json.items
$total = $items.Count
$current = 0
$success = 0
$failed = 0

foreach ($item in $items) {
    $current++
    $filepath = $item.filepath
    $title = $item.title
    $displayOrder = $item.display_order
    
    Write-Host "[$current/$total] Processing: $title" -ForegroundColor Yellow
    
    # Check if file exists
    if (-not (Test-Path $filepath)) {
        Write-Host "  ✗ File not found: $filepath" -ForegroundColor Red
        $failed++
        continue
    }
    
    try {
        # Get filename
        $filename = Split-Path $filepath -Leaf
        $r2Path = "simulations/$courseId/$filename"
        
        # Upload to R2 using wrangler
        Write-Host "  Uploading to R2..." -NoNewline
        $uploadCmd = "wrangler r2 object put $R2Bucket/$r2Path --file=`"`"$filepath`"`" --remote"
        $uploadResult = Invoke-Expression $uploadCmd 2>&1
        
        if ($LASTEXITCODE -ne 0) {
            throw "R2 upload failed: $uploadResult"
        }
        
        Write-Host " Done" -ForegroundColor Green
        
        # Generate slug
        $slug = $filename -replace '\.html$', '' -replace '[^a-z0-9]+', '-' -replace '^-|-$', ''
        $slug = $slug.ToLower()
        
        # Create database record
        Write-Host "  Creating database record..." -NoNewline
        $simData = @{
            course_id = $courseId
            section_id = $sectionId
            title = $title
            slug = $slug
            link = $r2Path
            has_simulation = $true
            display_order = $displayOrder
        } | ConvertTo-Json
        
        $createUrl = "$ApiBase/api/admin/simulations"
        $createResponse = Invoke-RestMethod -Uri $createUrl -Method Post -ContentType "application/json" -Body $simData
        
        Write-Host " Done" -ForegroundColor Green
        Write-Host "  ✓ Success: $title" -ForegroundColor Green
        $success++
    }
    catch {
        Write-Host ""
        Write-Host "  ✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
        $failed++
    }
    
    Write-Host ""
}

Write-Host "=== Upload Complete ===" -ForegroundColor Cyan
Write-Host "Total: $total | Success: $success | Failed: $failed" -ForegroundColor Cyan
Write-Host ""
