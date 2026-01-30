@echo off
REM Bulk Upload Script for Learning Platform
REM Usage: bulk-upload.bat example-upload.json

setlocal enabledelayedexpansion

if "%~1"=="" (
    echo Error: Please provide JSON file path
    echo Usage: bulk-upload.bat upload-data.json
    exit /b 1
)

set JSON_FILE=%~1
set API_BASE=https://learning-platform-api.sabareeshrao.workers.dev
set R2_BUCKET=learning-simulations

echo.
echo === Bulk Upload Script ===
echo.
echo Reading JSON file: %JSON_FILE%
echo.

REM For now, this is a template. User needs to manually edit this file
REM to add their specific file uploads based on the JSON

echo INSTRUCTIONS:
echo 1. Open this batch file in a text editor
echo 2. Add wrangler upload commands for each file
echo 3. Add curl commands to create database records
echo.
echo Example commands:
echo.
echo   wrangler r2 object put learning-simulations/simulations/aws/IAM.html --file="C:\Users\sabar\OneDrive\Desktop\IAM.html" --remote
echo   curl -X POST %API_BASE%/api/admin/simulations -H "Content-Type: application/json" -d "{\"course_id\":\"aws\",\"section_id\":\"aws-sec-001\",\"title\":\"IAM\",\"slug\":\"iam\",\"link\":\"simulations/aws/IAM.html\",\"has_simulation\":true,\"display_order\":1}"
echo.

pause
