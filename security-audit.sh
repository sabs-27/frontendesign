#!/bin/bash

# ==============================================================================
# SECURITY AUDIT SCRIPT
# Automated security testing for Cloudflare Workers API
# ==============================================================================

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Defaults
WORKER_URL=""
ADMIN_TOKEN=""
USER_TOKEN=""
VERBOSE=false
REPORT_FILE="security-audit-report-$(date +%Y%m%d).txt"
JSON_FILE="security-audit-$(date +%Y%m%d).json"

# State
TESTS_PASSED=0
TESTS_FAILED=0
TESTS_WARNED=0
TOTAL_TESTS=0
TEMP_USER_EMAIL=""
TEMP_USER_ID=""
TEMP_USER_TOKEN=""

# Dependency Check
if ! command -v curl &> /dev/null; then
    echo -e "${RED}[ERROR] curl is required but not installed.${NC}"
    exit 1
fi
if ! command -v jq &> /dev/null; then
    echo -e "${RED}[ERROR] jq is required but not installed.${NC}"
    exit 1
fi

# ==============================================================================
# UTILS
# ==============================================================================

log_pass() {
    echo -e "${GREEN}[PASS]${NC} $1"
    echo "[PASS] $1" >> "$REPORT_FILE"
    ((TESTS_PASSED++))
    ((TOTAL_TESTS++))
}

log_fail() {
    echo -e "${RED}[FAIL]${NC} $1"
    echo "[FAIL] $1" >> "$REPORT_FILE"
    ((TESTS_FAILED++))
    ((TOTAL_TESTS++))
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
    echo "[WARN] $1" >> "$REPORT_FILE"
    ((TESTS_WARNED++))
    ((TOTAL_TESTS++))
}

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
    echo "[INFO] $1" >> "$REPORT_FILE"
}

print_header() {
    echo -e "\n${BLUE}=============================================${NC}" | tee -a "$REPORT_FILE"
    echo -e "${BLUE}$1${NC}" | tee -a "$REPORT_FILE"
    echo -e "${BLUE}=============================================${NC}" | tee -a "$REPORT_FILE"
}

usage() {
    echo "Usage: ./security-audit.sh <url> [options]"
    echo "Options:"
    echo "  --admin-token <token>   Provide an existing admin token"
    echo "  --user-token <token>    Provide an existing user token"
    echo "  --verbose               Show full request/response details"
    exit 1
}

# ==============================================================================
# TESTS
# ==============================================================================

# A) AUTHENTICATION TESTS
run_auth_tests() {
    print_header "A) AUTHENTICATION TESTS"

    # 1. Login with Valid Credentials (using the temp user created earlier)
    # Using the temp user we just registered
    if [[ -n "$TEMP_USER_TOKEN" ]]; then
       log_pass "Registration provided valid token (Implicit Login)"
    else
       # Try login
       RESPONSE=$(curl -s -X POST "$WORKER_URL/api/auth/login" \
         -H "Content-Type: application/json" \
         -d "{\"email\":\"$TEMP_USER_EMAIL\", \"password\":\"TestPass123!\"}")
       
       TOKEN=$(echo "$RESPONSE" | jq -r '.accessToken')
       if [[ "$TOKEN" != "null" && "$TOKEN" != "" ]]; then
           TEMP_USER_TOKEN=$TOKEN
           log_pass "Login with valid credentials returns 200 + token"
       else
           log_fail "Login with valid credentials failed"
           if $VERBOSE; then echo "$RESPONSE"; fi
       fi
    fi

    # 2. Login with Wrong Password
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$WORKER_URL/api/auth/login" \
         -H "Content-Type: application/json" \
         -d "{\"email\":\"$TEMP_USER_EMAIL\", \"password\":\"WrongPass!\"}")
    
    if [[ "$CODE" == "401" ]]; then
        log_pass "Login with wrong password returns 401"
    else
        log_fail "Login with wrong password returned $CODE (Expected 401)"
    fi

    # 3. Access Protected Route without Token
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$WORKER_URL/api/auth/me")
    if [[ "$CODE" == "401" ]]; then
        log_pass "Access protected route without token returns 401"
    else
        log_fail "Access protected route without token returned $CODE (Expected 401)"
    fi

    # 4. Access Protected Route with Garbage Token
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$WORKER_URL/api/auth/me" \
        -H "Authorization: Bearer invalid.garbage.token")
    if [[ "$CODE" == "403" || "$CODE" == "401" ]]; then
        log_pass "Access protected route with garbage token returns $CODE"
    else
        log_fail "Access protected route with garbage token returned $CODE (Expected 403 or 401)"
    fi
}

# B) RBAC TESTS
run_rbac_tests() {
    print_header "B) RBAC TESTS"

    if [[ -z "$ADMIN_TOKEN" ]]; then
        log_warn "Skipping Admin RBAC tests (No Admin Token provided)"
    else
        # Admin access to admin route
        CODE=$(curl -s -o /dev/null -w "%{http_code}" "$WORKER_URL/api/admin/system" \
            -H "Authorization: Bearer $ADMIN_TOKEN")
        if [[ "$CODE" == "200" ]]; then
            log_pass "Admin can access /api/admin/*"
        else
            log_fail "Admin failed to access /api/admin/* (Returned $CODE)"
        fi
    fi

    if [[ -n "$TEMP_USER_TOKEN" ]]; then
        # Normal user access to admin route
        CODE=$(curl -s -o /dev/null -w "%{http_code}" "$WORKER_URL/api/admin/users" \
            -H "Authorization: Bearer $TEMP_USER_TOKEN")
        if [[ "$CODE" == "403" ]]; then
            log_pass "Regular user accessing /api/admin/* returns 403"
        else
            log_fail "Regular user accessing /api/admin/* returned $CODE (Expected 403)"
        fi
    else
        log_warn "Skipping User RBAC tests (No User Token)"
    fi
}

# C) RATE LIMITING TESTS
run_rate_limit_tests() {
    print_header "C) RATE LIMITING TESTS"
    log_info "Sending 65 requests to /api/categories (Limit: 60/min)..."
    
    LIMIT_HIT=false
    for i in {1..65}; do
        CODE=$(curl -s -o /dev/null -w "%{http_code}" "$WORKER_URL/api/categories")
        if [[ "$CODE" == "429" ]]; then
            LIMIT_HIT=true
            break
        fi
    done

    if $LIMIT_HIT; then
        log_pass "Rate limit triggered (Received 429)"
        
        # Check Headers on the LAST request (which was 429)
        HEADERS=$(curl -s -I "$WORKER_URL/api/categories")
        if echo "$HEADERS" | grep -q "Retry-After"; then
            log_pass "Retry-After header present"
        else
            log_fail "Retry-After header missing"
        fi
    else
        log_fail "Rate limit NOT triggered after 65 requests"
    fi
}

# D) INPUT VALIDATION TESTS
run_input_validation_tests() {
    print_header "D) INPUT VALIDATION TESTS"

    # 1. Register with Weak Password
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$WORKER_URL/api/auth/register" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"weak@test.com\", \"password\":\"123\", \"display_name\":\"Weak\"}")
    
    if [[ "$CODE" == "400" ]]; then
        log_pass "Weak password registration rejected (400)"
    else
        log_fail "Weak password registration return $CODE (Expected 400)"
    fi

    # 2. XSS in Comment/Body
    # Assuming there's an endpoint that takes input. Trying 'search' if available or a protected route.
    # We'll try to trigger validation on a generic endpoint if possible, or skip if no suitable post route.
    # Let's try /api/search with XSS query params
    RESPONSE=$(curl -s "$WORKER_URL/api/search?q=<script>alert(1)</script>")
    # We check if the response simply reflects it back UNSANITIZED. 
    # If the API returns JSON, it should be safe. Ideally, we want 400 or sanitized output.
    if echo "$RESPONSE" | grep -q "<script>alert(1)</script>"; then
        log_fail "XSS Pattern reflected in search response"
    else
        log_pass "XSS Pattern not reflected or accepted"
    fi

    # 3. Oversized Body
    # Generate 2MB file
    dd if=/dev/zero of=large_payload.txt bs=1048576 count=2 2>/dev/null
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$WORKER_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        --data-binary @large_payload.txt)
    rm large_payload.txt
    
    if [[ "$CODE" == "413" ]]; then
        log_pass "Oversized request body rejected (413)"
    elif [[ "$CODE" == "400" || "$CODE" == "500" ]]; then
         # Sometimes cloudflare or middleware catches it differently
         log_warn "Oversized body returned $CODE (Expected 413)"
    else
         log_fail "Oversized body returned $CODE"
    fi
}

# E) CORS TESTS
run_cors_tests() {
    print_header "E) CORS TESTS"

    # 1. Allowed Origin
    HEADERS=$(curl -s -I -X OPTIONS "$WORKER_URL/api/health" \
        -H "Origin: https://example.com") # Adjust if you have specific allowed origins or localhost
    
    # If example.com is NOT allowed, we expect 403 or missing headers. 
    # If the worker is configured for localhost, let's try that.
    HEADERS_LOCALHOST=$(curl -s -I -X OPTIONS "$WORKER_URL/api/health" \
        -H "Origin: http://localhost:3000")
    
    if echo "$HEADERS_LOCALHOST" | grep -q "Access-Control-Allow-Origin: http://localhost:3000"; then
        log_pass "CORS allowed for localhost:3000"
    else
        log_warn "CORS not explicitly allowed for localhost:3000 (Check ALLOWED_ORIGINS)"
    fi

    # 2. Blocked Origin
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -X OPTIONS "$WORKER_URL/api/health" \
        -H "Origin: https://evil.com")
    
    if [[ "$CODE" == "403" || "$CODE" == "204" ]]; then
         # If 204, check that it DOES NOT return allow-origin for evil.com
         BAD_HEADERS=$(curl -s -I -X OPTIONS "$WORKER_URL/api/health" -H "Origin: https://evil.com")
         if echo "$BAD_HEADERS" | grep -q "Access-Control-Allow-Origin: https://evil.com"; then
             log_fail "CORS allowed for evil.com!"
         else
             log_pass "CORS restricted for evil.com"
         fi
    else
        log_fail "CORS check for evil.com returned $CODE"
    fi

    # 3. Credentials and Vary
    HEADERS=$(curl -s -I "$WORKER_URL/api/health") # Normal GET
    # Note: CORS headers might only appear on OPTIONS or when Origin is present
    HEADERS_ORIGIN=$(curl -s -I "$WORKER_URL/api/health" -H "Origin: http://localhost:3000")
    
    if echo "$HEADERS_ORIGIN" | grep -q "Access-Control-Allow-Credentials: true"; then
        log_pass "Access-Control-Allow-Credentials header present"
    else
        log_fail "Access-Control-Allow-Credentials header missing"
    fi

    if echo "$HEADERS_ORIGIN" | grep -q "Vary: Origin"; then
        log_pass "Vary: Origin header present"
    else
        log_warn "Vary: Origin header missing"
    fi
}

# F) SECURITY HEADERS TESTS
run_security_headers_tests() {
    print_header "F) SECURITY HEADERS TESTS"
    
    HEADERS=$(curl -s -I "$WORKER_URL/api/health")
    
    check_header() {
        if echo "$HEADERS" | grep -iq "$1"; then
            log_pass "Header $1 present"
        else
            log_fail "Header $1 missing"
        fi
    }

    check_header "Content-Security-Policy"
    check_header "X-Content-Type-Options: nosniff"
    check_header "X-Frame-Options: DENY"
    check_header "Strict-Transport-Security"
    check_header "Referrer-Policy"
    check_header "Permissions-Policy"
    check_header "x-request-id"
}

# G) FILE UPLOAD TESTS
run_file_upload_tests() {
    print_header "G) FILE UPLOAD TESTS"

    if [[ -z "$ADMIN_TOKEN" ]]; then
        log_warn "Skipping File Upload tests (No Admin Token)"
        return
    fi

    # 1. Malicious Upload
    echo '<script src="http://evil.com/xss.js"></script>' > malicious.html
    RESPONSE=$(curl -s -X POST "$WORKER_URL/api/admin/upload-simulation" \
        -H "Authorization: Bearer $ADMIN_TOKEN" \
        -F "file=@malicious.html" \
        -F "course_id=test" \
        -F "section_id=test" \
        -F "title=BadFile")
    rm malicious.html

    if echo "$RESPONSE" | grep -q "UNSAFE_FILE_CONTENT"; then
        log_pass "Malicious file upload blocked (UNSAFE_FILE_CONTENT)"
    else
        log_fail "Malicious file upload NOT blocked properly"
        if $VERBOSE; then echo "$RESPONSE"; fi
    fi

    # 2. Valid Upload
    echo '<h1>Safe</h1>' > safe.html
    RESPONSE=$(curl -s -X POST "$WORKER_URL/api/admin/upload-simulation" \
        -H "Authorization: Bearer $ADMIN_TOKEN" \
        -F "file=@safe.html" \
        -F "course_id=test" \
        -F "section_id=test" \
        -F "title=SafeFile")
    rm safe.html

    if echo "$RESPONSE" | grep -q "success"; then
        log_pass "Valid file upload succeeded"
    else
        log_fail "Valid file upload failed"
        if $VERBOSE; then echo "$RESPONSE"; fi
    fi
}

# H) ERROR HANDLING TESTS
run_error_handling_tests() {
    print_header "H) ERROR HANDLING TESTS"

    # 1. 404
    RESPONSE=$(curl -s "$WORKER_URL/api/does-not-exist-12345")
    CODE=$(echo "$RESPONSE" | jq -r '.error.code')
    
    if [[ "$CODE" == "NOT_FOUND" || "$CODE" == "RESOURCE_NOT_FOUND" ]]; then
        log_pass "404 returns correct error code ($CODE)"
    else
        # Fallback check http code
        HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$WORKER_URL/api/does-not-exist-12345")
        if [[ "$HTTP_CODE" == "404" ]]; then
             log_pass "404 returns correct HTTP status"
        else
             log_fail "404 check failed (Code: $CODE, HTTP: $HTTP_CODE)"
        fi
    fi

    # 2. Check for Leaks
    # We'll trigger a bad request that might normally leak info (e.g. invalid JSON)
    RESPONSE=$(curl -s -X POST "$WORKER_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -d "{ invalid json }")
    
    if echo "$RESPONSE" | grep -q "SyntaxError"; then
        log_fail "Stack trace/Error type leaked (SyntaxError found)"
    elif echo "$RESPONSE" | grep -q "internal"; then
        log_fail "Internal path leaked"
    else
        log_pass "No obvious leaks in invalid JSON error"
    fi
}

# ==============================================================================
# MAIN
# ==============================================================================

# Parse Args
if [[ -z "$1" ]]; then usage; fi
WORKER_URL=${1%/} # Remove trailing slash
shift

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --admin-token) ADMIN_TOKEN="$2"; shift ;;
        --user-token) USER_TOKEN="$2"; shift ;;
        --verbose) VERBOSE=true ;;
        *) echo "Unknown parameter passed: $1"; usage ;;
    esac
    shift
done

echo -e "${BLUE}Starting Security Audit against: $WORKER_URL${NC}"
echo "Report will be saved to: $REPORT_FILE"

# Setup Temp User
print_header "SETUP: Registering Temporary User"
RANDOM_ID=$(date +%s)
TEMP_USER_EMAIL="audit_${RANDOM_ID}@test.com"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$WORKER_URL/api/auth/register" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$TEMP_USER_EMAIL\", \"password\":\"TestPass123!\", \"display_name\":\"AuditUser\"}")

if [[ "$CODE" == "201" || "$CODE" == "200" ]]; then
    log_pass "Registered temporary user: $TEMP_USER_EMAIL"
    # Login to get token
    RESPONSE=$(curl -s -X POST "$WORKER_URL/api/auth/login" \
         -H "Content-Type: application/json" \
         -d "{\"email\":\"$TEMP_USER_EMAIL\", \"password\":\"TestPass123!\"}")
    TEMP_USER_TOKEN=$(echo "$RESPONSE" | jq -r '.accessToken')
else
    log_fail "Failed to register temp user. Some tests may fail."
fi


# Run Tests
run_auth_tests
run_rbac_tests
run_rate_limit_tests
run_input_validation_tests
run_cors_tests
run_security_headers_tests
run_file_upload_tests
run_error_handling_tests

# Summary
echo -e "\n${BLUE}=============================================${NC}" | tee -a "$REPORT_FILE"
echo -e "RESULTS: ${GREEN}$TESTS_PASSED PASSED${NC} | ${RED}$TESTS_FAILED FAILED${NC} | ${YELLOW}$TESTS_WARNED WARNINGS${NC}" | tee -a "$REPORT_FILE"
echo -e "${BLUE}=============================================${NC}" | tee -a "$REPORT_FILE"

# JSON Output
cat <<EOF > "$JSON_FILE"
{
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "target": "$WORKER_URL",
  "results": {
    "passed": $TESTS_PASSED,
    "failed": $TESTS_FAILED,
    "warnings": $TESTS_WARNED,
    "total": $TOTAL_TESTS
  }
}
EOF

echo "Full report: $REPORT_FILE"
echo "JSON summary: $JSON_FILE"
