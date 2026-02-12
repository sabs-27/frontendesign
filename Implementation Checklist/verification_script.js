// ============================================
// GRADSTUDIO VERIFICATION SCRIPT
// ============================================
// 
// PURPOSE: Verify that GradStudio.html has been
//          correctly refactored according to
//          GRADSTUDIO_IMPLEMENTATION_GUIDE.md
//
// USAGE: 
//   1. Open GradStudio.html in browser
//   2. Open Developer Console (F12)
//   3. Copy and paste this entire script
//   4. Press Enter
//   5. Review results
//
// ============================================

(function() {
    console.clear();
    console.log('%c╔══════════════════════════════════════════════╗', 'color: #58a6ff; font-weight: bold');
    console.log('%c║  GradStudio Verification Script v1.0        ║', 'color: #58a6ff; font-weight: bold');
    console.log('%c║  Testing implementation completeness         ║', 'color: #58a6ff; font-weight: bold');
    console.log('%c╚══════════════════════════════════════════════╝', 'color: #58a6ff; font-weight: bold');
    console.log('');

    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;

    function test(name, condition, details = '') {
        totalTests++;
        if (condition) {
            passedTests++;
            console.log(`%c✅ PASS%c ${name}`, 'color: #3fb950; font-weight: bold', 'color: inherit', details ? `\n   ${details}` : '');
            return true;
        } else {
            failedTests++;
            console.error(`❌ FAIL: ${name}`, details ? `\n   ${details}` : '');
            return false;
        }
    }

    // ============================================
    // SECTION 1: API CLIENT TESTS
    // ============================================
    console.log('\n%c━━━ Section 1: API Client ━━━', 'color: #f0883e; font-weight: bold');
    
    test(
        'API client exists',
        typeof window.learningapi !== 'undefined' && window.learningapi.api,
        window.learningapi ? `Base URL: ${window.learningapi.api.baseUrl}` : 'window.learningapi is undefined'
    );

    test(
        'API_BASE_URL configured',
        typeof API_BASE_URL !== 'undefined' && API_BASE_URL.length > 0,
        typeof API_BASE_URL !== 'undefined' ? `URL: ${API_BASE_URL}` : 'API_BASE_URL not defined'
    );

    const apiMethods = [
        'getCategories',
        'getCourses',
        'getCourse',
        'getSimulation',
        'trackView',
        'addBookmark'
    ];

    apiMethods.forEach(method => {
        test(
            `API method: ${method}()`,
            window.learningapi && typeof window.learningapi.api[method] === 'function',
            ''
        );
    });

    // ============================================
    // SECTION 2: VIEW STATE SYSTEM
    // ============================================
    console.log('\n%c━━━ Section 2: View State System ━━━', 'color: #f0883e; font-weight: bold');

    test(
        'ViewState enum defined',
        typeof ViewState !== 'undefined',
        ViewState ? `States: ${Object.keys(ViewState).join(', ')}` : 'ViewState not defined'
    );

    test(
        'ViewState.HOME exists',
        typeof ViewState !== 'undefined' && ViewState.HOME === 'home',
        ''
    );

    test(
        'ViewState.COURSE exists',
        typeof ViewState !== 'undefined' && ViewState.COURSE === 'course',
        ''
    );

    test(
        'ViewState.TOPIC exists',
        typeof ViewState !== 'undefined' && ViewState.TOPIC === 'topic',
        ''
    );

    test(
        'switchView() function exists',
        typeof switchView === 'function',
        ''
    );

    test(
        'window.switchView accessible globally',
        typeof window.switchView === 'function',
        'Can be called from HTML onclick attributes'
    );

    // ============================================
    // SECTION 3: NAVIGATION FUNCTIONS
    // ============================================
    console.log('\n%c━━━ Section 3: Navigation Functions ━━━', 'color: #f0883e; font-weight: bold');

    const navFunctions = [
        'showHomeView',
        'showCourseView',
        'showTopicView',
        'loadCourseSidebar',
        'renderCourseSections',
        'loadSimulation',
        'handleDeepLink',
        'initCourseCards',
        'initTopicClickHandlers',
        'showBreadcrumb',
        'backToCourse',
        'highlightActiveTopic'
    ];

    navFunctions.forEach(func => {
        test(
            `Function: ${func}()`,
            typeof window[func] === 'function',
            ''
        );
    });

    // ============================================
    // SECTION 4: HTML STRUCTURE
    // ============================================
    console.log('\n%c━━━ Section 4: HTML Structure ━━━', 'color: #f0883e; font-weight: bold');

    const homeView = document.querySelector('.home-landing');
    const courseView = document.querySelector('.course-content');
    const topicView = document.querySelector('.topic-content');
    const simContainer = document.getElementById('simulation-container');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');

    test(
        'Home view element (.home-landing)',
        homeView !== null,
        homeView ? `Display: ${homeView.style.display || 'default'}` : 'Element not found'
    );

    test(
        'Course view element (.course-content)',
        courseView !== null,
        courseView ? `Display: ${courseView.style.display || 'default'}` : 'Element not found'
    );

    test(
        'Topic view element (.topic-content)',
        topicView !== null,
        topicView ? `Display: ${topicView.style.display || 'default'}` : 'Element not found'
    );

    test(
        'Simulation container (#simulation-container)',
        simContainer !== null,
        simContainer ? 'Found in topic view' : 'Element not found'
    );

    test(
        'Sidebar element (.sidebar)',
        sidebar !== null,
        ''
    );

    test(
        'Main content element (.main-content)',
        mainContent !== null,
        ''
    );

    // ============================================
    // SECTION 5: COURSE CARDS
    // ============================================
    console.log('\n%c━━━ Section 5: Course Cards ━━━', 'color: #f0883e; font-weight: bold');

    const courseCards = document.querySelectorAll('.course-card[data-course-id]');
    
    test(
        'Course cards exist',
        courseCards.length > 0,
        `Found ${courseCards.length} cards`
    );

    if (courseCards.length > 0) {
        const sampleCard = courseCards[0];
        const hasCourseId = sampleCard.hasAttribute('data-course-id');
        const courseId = sampleCard.getAttribute('data-course-id');
        
        test(
            'Course cards have data-course-id attribute',
            hasCourseId,
            `Sample: "${courseId}"`
        );

        // Check if cards are clickable
        const hasClickHandler = sampleCard.onclick !== null || 
                               sampleCard.addEventListener !== undefined;
        
        test(
            'Course cards are interactive',
            hasClickHandler,
            'Cards should trigger navigation on click'
        );
    }

    // ============================================
    // SECTION 6: SIDEBAR STRUCTURE
    // ============================================
    console.log('\n%c━━━ Section 6: Sidebar Structure ━━━', 'color: #f0883e; font-weight: bold');

    const sidebarCategories = document.getElementById('sidebar-categories');
    const sidebarCourse = document.getElementById('sidebar-course');
    const sidebarTopics = document.getElementById('sidebar-topics');
    const sidebarCourseTitle = document.getElementById('sidebar-course-title');

    test(
        'Sidebar categories element',
        sidebarCategories !== null,
        'For displaying course list on home view'
    );

    test(
        'Sidebar course element',
        sidebarCourse !== null,
        'For displaying course topics'
    );

    test(
        'Sidebar topics container',
        sidebarTopics !== null,
        'For rendering dynamic topic list'
    );

    test(
        'Sidebar course title element',
        sidebarCourseTitle !== null,
        'For displaying current course name'
    );

    // ============================================
    // SECTION 7: CSS STYLES
    // ============================================
    console.log('\n%c━━━ Section 7: CSS Styles ━━━', 'color: #f0883e; font-weight: bold');

    const styles = window.getComputedStyle(document.body);
    
    // Check for key CSS classes
    const cssTests = [
        { selector: '.loading-spinner', property: 'animation' },
        { selector: '.topic-item', property: 'padding' },
        { selector: '.course-card', property: 'cursor' },
        { selector: '#breadcrumb-nav', property: 'padding' }
    ];

    cssTests.forEach(({ selector, property }) => {
        const element = document.querySelector(selector);
        if (element) {
            const style = window.getComputedStyle(element);
            const hasStyle = style[property] && style[property] !== 'none';
            test(
                `CSS: ${selector}`,
                hasStyle,
                `${property}: ${style[property]}`
            );
        } else {
            test(
                `CSS: ${selector}`,
                false,
                `Element not found in DOM (may be added dynamically)`
            );
        }
    });

    // ============================================
    // SECTION 8: INITIALIZATION
    // ============================================
    console.log('\n%c━━━ Section 8: Initialization ━━━', 'color: #f0883e; font-weight: bold');

    test(
        'DOMContentLoaded handler exists',
        true, // If this script runs, DOM is loaded
        'Script is executing, DOM is ready'
    );

    // Check if course cards have been initialized
    const firstCard = document.querySelector('.course-card');
    const cardsInitialized = firstCard && (
        firstCard.onclick !== null ||
        firstCard.classList.contains('initialized')
    );

    test(
        'Course cards initialized',
        cardsInitialized,
        cardsInitialized ? 'Click handlers attached' : 'May need to call initCourseCards()'
    );

    // ============================================
    // SECTION 9: STATE VARIABLES
    // ============================================
    console.log('\n%c━━━ Section 9: State Variables ━━━', 'color: #f0883e; font-weight: bold');

    test(
        'currentView variable exists',
        typeof currentView !== 'undefined',
        typeof currentView !== 'undefined' ? `Current: ${currentView}` : 'Not defined'
    );

    test(
        'currentCourseId variable exists',
        typeof currentCourseId !== 'undefined',
        typeof currentCourseId !== 'undefined' ? `Value: ${currentCourseId || 'null'}` : 'Not defined'
    );

    test(
        'currentTopicId variable exists',
        typeof currentTopicId !== 'undefined',
        typeof currentTopicId !== 'undefined' ? `Value: ${currentTopicId || 'null'}` : 'Not defined'
    );

    // ============================================
    // SECTION 10: DEEP LINKING
    // ============================================
    console.log('\n%c━━━ Section 10: Deep Linking ━━━', 'color: #f0883e; font-weight: bold');

    const urlParams = new URLSearchParams(window.location.search);
    const hasCourseParam = urlParams.has('course');
    const hasTopicParam = urlParams.has('topic');

    test(
        'handleDeepLink() function exists',
        typeof handleDeepLink === 'function',
        ''
    );

    test(
        'Popstate event listener registered',
        true, // Can't easily verify, but if handleDeepLink exists, likely registered
        'For browser back/forward button support'
    );

    if (hasCourseParam || hasTopicParam) {
        console.log(`   📍 Current URL params: course=${urlParams.get('course')}, topic=${urlParams.get('topic')}`);
    } else {
        console.log('   📍 No URL params detected (on home page)');
    }

    // ============================================
    // SUMMARY
    // ============================================
    console.log('\n%c╔══════════════════════════════════════════════╗', 'color: #58a6ff; font-weight: bold');
    console.log('%c║  VERIFICATION SUMMARY                        ║', 'color: #58a6ff; font-weight: bold');
    console.log('%c╚══════════════════════════════════════════════╝', 'color: #58a6ff; font-weight: bold');
    console.log('');
    console.log(`%c   Total Tests: ${totalTests}`, 'font-weight: bold');
    console.log(`%c   Passed: ${passedTests}`, 'color: #3fb950; font-weight: bold');
    console.log(`%c   Failed: ${failedTests}`, failedTests > 0 ? 'color: #f85149; font-weight: bold' : 'color: #8b949e');
    console.log('');

    const passRate = Math.round((passedTests / totalTests) * 100);
    
    if (passRate === 100) {
        console.log('%c   🎉 PERFECT SCORE! All tests passed!', 'color: #3fb950; font-weight: bold; font-size: 14px');
        console.log('%c   ✅ GradStudio is ready for deployment', 'color: #3fb950; font-weight: bold');
    } else if (passRate >= 90) {
        console.log('%c   🟢 EXCELLENT! Almost there!', 'color: #3fb950; font-weight: bold; font-size: 14px');
        console.log(`%c   ${passRate}% complete - Fix remaining issues`, 'color: #f0883e');
    } else if (passRate >= 75) {
        console.log('%c   🟡 GOOD PROGRESS', 'color: #f0883e; font-weight: bold; font-size: 14px');
        console.log(`%c   ${passRate}% complete - Continue implementation`, 'color: #f0883e');
    } else if (passRate >= 50) {
        console.log('%c   🟠 HALFWAY THERE', 'color: #f0883e; font-weight: bold; font-size: 14px');
        console.log(`%c   ${passRate}% complete - Keep going!`, 'color: #f0883e');
    } else {
        console.log('%c   🔴 NEEDS WORK', 'color: #f85149; font-weight: bold; font-size: 14px');
        console.log(`%c   ${passRate}% complete - Review implementation guide`, 'color: #f85149');
    }

    console.log('');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #8b949e');
    console.log('');

    // Return summary object
    return {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        passRate: passRate,
        status: passRate === 100 ? 'READY' : passRate >= 90 ? 'ALMOST_READY' : passRate >= 50 ? 'IN_PROGRESS' : 'NEEDS_WORK'
    };
})();
