# Bulk Upload Script for Learning Platform
# Usage: .\bulk-upload.ps1 -JsonFile "upload-data.json"

param(
    [Parameter(Mandatory=$true)]
    [string]$JsonFile,
    
    [string]$ApiBase = "https://learning-platform-api.sabareeshrao.workers.dev"
)

# Read JSON file
$json = Get-Content $JsonFile -Raw | ConvertFrom-Json

$courseId = $json.course_id
$sectionId = $json.section_id

Write-Host "Uploading to Course: $courseId, Section: $sectionId" -ForegroundColor Cyan

# Process each item
$items = $json.items
$total = $items.Count
$current = 0

foreach ($item in $items) {
    $current++
    $filepath = $item.filepath
    $title = $item.title
    $displayOrder = $item.display_order
    
    Write-Host "[$current/$total] Uploading: $title" -ForegroundColor Yellow
    
    # Check if file exists
    if (-not (Test-Path $filepath)) {
        Write-Host "  File not found: $filepath" -ForegroundColor Red
        continue
    }
    
    # Upload file to R2
    try {
        $uploadUrl = "$ApiBase/api/admin/upload"
        $filename = Split-Path $filepath -Leaf
        
        # Create multipart form data
        $fileBin = [System.IO.File]::ReadAllBytes($filepath)
        $enc = [System.Text.Encoding]::GetEncoding("iso-8859-1")
        $fileEnc = $enc.GetString($fileBin)
        
        $boundary = [System.Guid]::NewGuid().ToString()
        $LF = "`r`n"
        
        $bodyLines = (
            "--$boundary",
            "Content-Disposition: form-data; name=`"file`"; filename=`"$filename`"",
            "Content-Type: text/html$LF",
            $fileEnc,
            "--$boundary",
            "Content-Disposition: form-data; name=`"course_id`"$LF",
            $courseId,
            "--$boundary--$LF"
        ) -join $LF
        
        $uploadResponse = Invoke-RestMethod -Uri $uploadUrl -Method Post -ContentType "multipart/form-data; boundary=$boundary" -Body $bodyLines
        $fileUrl = $uploadResponse.url
        
        # Generate slug
        $slug = $filename -replace '\.html$', '' -replace '[^a-z0-9]+', '-' -replace '^-|-$', ''
        $slug = $slug.ToLower()
        
        # Create database record
        $simData = @{
            course_id = $courseId
            section_id = $sectionId
            title = $title
            slug = $slug
            link = $fileUrl
            has_simulation = $true
            display_order = $displayOrder
        } | ConvertTo-Json
        
        $createUrl = "$ApiBase/api/admin/simulations"
        $createResponse = Invoke-RestMethod -Uri $createUrl -Method Post -ContentType "application/json" -Body $simData
        
        Write-Host "  Success: $title" -ForegroundColor Green
    }
    catch {
        Write-Host "  Failed: $title - $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`nUpload complete! $current files processed." -ForegroundColor Cyan
