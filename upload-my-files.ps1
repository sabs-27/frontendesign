# Upload IAM.html
Write-Host "Uploading IAM.html..." -ForegroundColor Yellow
wrangler r2 object put learning-simulations/simulations/aws/IAM.html --file="C:\Users\sabar\OneDrive\Desktop\IAM.html" --remote
Invoke-RestMethod -Uri "https://learning-platform-api.sabareeshrao.workers.dev/api/admin/simulations" -Method Post -ContentType "application/json" -Body '{"course_id":"aws","section_id":"aws-sec-001","title":"IAM","slug":"iam","link":"simulations/aws/IAM.html","has_simulation":true,"display_order":1}'
Write-Host "Done!" -ForegroundColor Green

# Upload admin-edit.html
Write-Host "Uploading admin-edit.html..." -ForegroundColor Yellow
wrangler r2 object put learning-simulations/simulations/aws/admin-edit.html --file="C:\Users\sabar\OneDrive\Desktop\admin-edit.html" --remote
Invoke-RestMethod -Uri "https://learning-platform-api.sabareeshrao.workers.dev/api/admin/simulations" -Method Post -ContentType "application/json" -Body '{"course_id":"aws","section_id":"aws-sec-001","title":"Admin Edit","slug":"admin-edit","link":"simulations/aws/admin-edit.html","has_simulation":true,"display_order":2}'
Write-Host "Done!" -ForegroundColor Green

# Upload ELB.HTML
Write-Host "Uploading ELB.HTML..." -ForegroundColor Yellow
wrangler r2 object put learning-simulations/simulations/aws/ELB.HTML --file="C:\Users\sabar\OneDrive\Desktop\ELB.HTML" --remote
Invoke-RestMethod -Uri "https://learning-platform-api.sabareeshrao.workers.dev/api/admin/simulations" -Method Post -ContentType "application/json" -Body '{"course_id":"aws","section_id":"aws-sec-001","title":"ELB","slug":"elb","link":"simulations/aws/ELB.HTML","has_simulation":true,"display_order":3}'
Write-Host "Done!" -ForegroundColor Green

Write-Host "`nAll files uploaded successfully!" -ForegroundColor Cyan
