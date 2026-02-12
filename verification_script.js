(async function verifyGradStudio() {
    console.log("%c🚀 Starting GradStudio Verification...", "color: #3fb950; font-size: 16px; font-weight: bold;");
    const report = [];

    function assert(condition, message) {
        if (condition) {
            console.log(`%c✅ ${message}`, "color: #3fb950");
            report.push({ status: 'PASS', message });
        } else {
            console.error(`%c❌ ${message}`, "color: #f85149");
            report.push({ status: 'FAIL', message });
        }
    }

    // 1. Check Global API
    console.group("1. API Client Check");
    if (window.learningapi) {
        assert(true, "window.learningapi is defined");
        if (window.learningapi.api && typeof window.learningapi.api.getCourses === 'function') {
            assert(true, "learningapi.api.getCourses is a function");
        } else {
            assert(false, "learningapi.api.getCourses is MISSING");
        }
    } else {
        assert(false, "window.learningapi is MISSING");
    }
    console.groupEnd();

    // 2. Check ViewState Logic
    console.group("2. Navigation Logic Check");
    if (typeof switchView === 'function') {
        assert(true, "switchView function exists");

        // Test 1: Switch to Course View
        try {
            console.log("Attempting switchView('course', { courseId: 'azure' })");
            switchView('course', { courseId: 'azure' });

            const courseView = document.querySelector('.course-content');
            const homeView = document.querySelector('.home-landing');
            const topicView = document.querySelector('.topic-content');

            const isCourseVisible = courseView && (courseView.style.display === 'block' || getComputedStyle(courseView).display === 'block' || courseView.classList.contains('active'));
            assert(isCourseVisible, "Course View is visible after switch");

            const isHomeHidden = homeView && (homeView.style.display === 'none');
            assert(isHomeHidden, "Home View is hidden after switch");

        } catch (e) {
            console.error(e);
            assert(false, "switchView('course') threw error: " + e.message);
        }

        // Test 2: Switch Back to Home
        try {
            console.log("Attempting switchView('home')");
            switchView('home');

            const homeView = document.querySelector('.home-landing');
            const isHomeVisible = homeView && (homeView.style.display === 'block' || getComputedStyle(homeView).display === 'block');
            assert(isHomeVisible, "Home View is visible after return switch");

        } catch (e) {
            console.error(e);
            assert(false, "switchView('home') threw error: " + e.message);
        }

    } else {
        assert(false, "switchView function is MISSING");
    }
    console.groupEnd();

    // 3. UI Components Check
    console.group("3. UI Components Check");
    const sidebar = document.getElementById('main-sidebar');
    assert(!!sidebar, "Sidebar element exists");

    const simContainer = document.getElementById('simulation-container');
    assert(!!simContainer, "Simulation container exists");
    console.groupEnd();

    // Summary
    console.log("%c\n📊 Verification Summary", "font-weight: bold; font-size: 14px;");
    console.table(report);

    const failures = report.filter(r => r.status === 'FAIL').length;
    if (failures === 0) {
        console.log("%c🎉 ALL CHECKS PASSED!", "color: #3fb950; font-size: 16px; font-weight: bold;");
        alert("✅ Verification Passed! All systems operational.");
    } else {
        console.log(`%c⚠️ ${failures} CHECKS FAILED`, "color: #f85149; font-size: 16px; font-weight: bold;");
        alert(`⚠️ Verification Failed with ${failures} errors. Check console.`);
    }

})();
