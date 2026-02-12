#!/bin/bash
# GradStudio.html Feature Verification Script
# Run this to check if your GradStudio.html has critical features

echo "========================================"
echo "  GradStudio.html Deployment Check"
echo "========================================"
echo ""

GRADSTUDIO_FILE="$1"

if [ -z "$GRADSTUDIO_FILE" ]; then
    echo "Usage: ./verify.sh path/to/GradStudio.html"
    exit 1
fi

if [ ! -f "$GRADSTUDIO_FILE" ]; then
    echo "❌ Error: File not found: $GRADSTUDIO_FILE"
    exit 1
fi

echo "📄 Analyzing: $GRADSTUDIO_FILE"
echo "📊 File size: $(wc -l < "$GRADSTUDIO_FILE") lines"
echo ""
echo "========================================"
echo "  CRITICAL FEATURE CHECKS"
echo "========================================"
echo ""

# Critical checks
check_feature() {
    local pattern="$1"
    local name="$2"
    local critical="$3"
    
    if grep -iq "$pattern" "$GRADSTUDIO_FILE"; then
        echo "✅ $name"
        return 0
    else
        if [ "$critical" = "CRITICAL" ]; then
            echo "🔴 MISSING (CRITICAL): $name"
        else
            echo "⚠️  MISSING: $name"
        fi
        return 1
    fi
}

echo "🔌 Backend Integration:"
check_feature "API_BASE\|fetch(" "API Integration" "CRITICAL"
check_feature "localStorage\|sessionStorage" "State Management" "CRITICAL"
check_feature "lp_auth_token\|lp_is_logged_in" "Authentication System" "CRITICAL"
echo ""

echo "🎨 UI Components:"
check_feature "sidebar" "Sidebar Navigation" "CRITICAL"
check_feature "responsive\|mobile\|@media.*900px" "Responsive Design" "CRITICAL"
check_feature "theme\|data-theme" "Theme System"
echo ""

echo "🌟 Interactive Features:"
check_feature "bookmark" "Bookmarks"
check_feature "like\|dislike" "Like/Dislike"
check_feature "comment" "Comments"
check_feature "report" "Report Content"
echo ""

echo "📱 Mobile Features:"
check_feature "hamburger\|drawer" "Mobile Menu"
check_feature "max-width.*900\|matchMedia.*900" "Mobile Breakpoints" "CRITICAL"
check_feature "bottom.*nav\|mobile.*bar" "Bottom Navigation"
echo ""

echo "🔍 Navigation:"
check_feature "deeplink\|URLSearchParams" "Deep Linking"
check_feature "course.*select\|loadandrendercourse" "Course Navigation" "CRITICAL"
check_feature "simulation\|opensimulation" "Simulation Viewer" "CRITICAL"
echo ""

echo "🎭 Theming:"
check_feature "navy\|cloudflare\|azure\|airbnb" "Multiple Themes"
check_feature "--.*color\|--.*bg\|:root" "CSS Variables"
echo ""

echo "📦 Dependencies:"
check_feature "fontawesome\|fa-solid" "FontAwesome Icons" "CRITICAL"
check_feature "lucide" "Lucide Icons" "CRITICAL"
check_feature "google.*font\|googleapis" "Google Fonts"
echo ""

echo ""
echo "========================================"
echo "  FILE STATISTICS"
echo "========================================"
echo ""

echo "📊 JavaScript Functions: $(grep -c "function\|const.*=.*function" "$GRADSTUDIO_FILE")"
echo "📊 API Calls: $(grep -c "fetch(\|\.get(\|\.post(" "$GRADSTUDIO_FILE")"
echo "📊 localStorage Usage: $(grep -c "localStorage\." "$GRADSTUDIO_FILE")"
echo "📊 Event Listeners: $(grep -c "addEventListener\|onclick" "$GRADSTUDIO_FILE")"
echo "📊 CSS Rules: $(grep -c "{" "$GRADSTUDIO_FILE")"
echo ""

echo "========================================"
echo "  RECOMMENDATION"
echo "========================================"
echo ""

# Count critical missing features
critical_count=0
grep -iq "API_BASE\|fetch(" "$GRADSTUDIO_FILE" || ((critical_count++))
grep -iq "localStorage\|sessionStorage" "$GRADSTUDIO_FILE" || ((critical_count++))
grep -iq "lp_auth_token" "$GRADSTUDIO_FILE" || ((critical_count++))
grep -iq "sidebar" "$GRADSTUDIO_FILE" || ((critical_count++))
grep -iq "@media.*900" "$GRADSTUDIO_FILE" || ((critical_count++))
grep -iq "fontawesome\|fa-" "$GRADSTUDIO_FILE" || ((critical_count++))
grep -iq "lucide" "$GRADSTUDIO_FILE" || ((critical_count++))

if [ $critical_count -eq 0 ]; then
    echo "🟢 SAFE TO DEPLOY"
    echo "All critical features detected. Proceed with staging test."
elif [ $critical_count -le 2 ]; then
    echo "🟡 DEPLOY WITH CAUTION"
    echo "$critical_count critical features missing. Review and test thoroughly."
else
    echo "🔴 DO NOT DEPLOY"
    echo "$critical_count critical features missing. High risk of broken functionality."
fi

echo ""
echo "Next steps:"
echo "1. Review deployment_checklist.md for detailed comparison"
echo "2. Test in staging environment"
echo "3. Run manual QA with this checklist"
echo "4. Deploy gradually (5% -> 25% -> 100%)"
echo ""
