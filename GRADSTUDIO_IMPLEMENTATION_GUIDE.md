# 🚀 GradStudio.html Complete Implementation Guide

## 📋 Overview

**Current State**: GradStudio.html is a beautiful UI shell with dummy/placeholder content  
**Goal**: Make it fully functional with the exact navigation flow shown in screenshots  
**Target Behavior**: Home → Course Selection → Topic Selection → Full-Screen Simulation

---

## 🎯 Required Navigation Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. HOME PAGE (Landing)                                              │
│    - Shows "Explore" section with course cards (Azure, AWS, Python) │
│    - Hamburger menu shows sidebar with all categories               │
│    - Click any course card → Go to Course View                      │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ├─ Click "Azure" card
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 2. COURSE VIEW (Course Outline)                                     │
│    - Sidebar shows: Azure course with all topics (1.1, 1.2, etc.)  │
│    - Main content: Course overview, description, buttons            │
│    - Click any topic (e.g., "1.1 Principles...") → Go to Topic View│
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ├─ Click topic "1.1"
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 3. TOPIC VIEW (Simulation)                                          │
│    - HIDE: Course overview section                                  │
│    - HIDE: Action buttons (Save, Feedback, Share)                   │
│    - SHOW: Full-screen iframe with simulation content               │
│    - ADD: "Back to Course Outline" button at top                    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Implementation Sections

### Section 1: API Integration
### Section 2: Navigation System  
### Section 3: Simulation Viewer
### Section 4: UI State Management
### Section 5: Complete Code Templates

---

# 📡 SECTION 1: API Integration

## 1.1 Add API Configuration

**Location**: Add at the top of `<script>` section in GradStudio.html

```javascript
// ============================================
// API CONFIGURATION
// ============================================

// Feature flag: set localStorage lp_use_local_api = 'true' for local development
const USE_LOCAL_API = localStorage.getItem('lp_use_local_api') === 'true';

// ⚠️ IMPORTANT: Replace this with your actual Cloudflare Worker URL
const API_BASE_URL = USE_LOCAL_API 
    ? 'http://localhost:8787' 
    : 'https://gradstudio-api.YOUR-SUBDOMAIN.workers.dev';

console.log('🔌 API Base URL:', API_BASE_URL);
```

## 1.2 Create API Client Class

```javascript
// ============================================
// API CLIENT CLASS
// ============================================

class LearningPlatformApi {
    constructor(baseUrl) {
        this.baseUrl = baseUrl;
    }

    /**
     * Generic API request handler
     */
    async request(endpoint, options = {}) {
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        // Add auth token if available
        const token = localStorage.getItem('lp_auth_token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            console.log(`📡 API Request: ${endpoint}`);
            const response = await fetch(`${this.baseUrl}${endpoint}`, config);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log(`✅ API Response: ${endpoint}`, data);
            return data;
            
        } catch (error) {
            console.error(`❌ API Error: ${endpoint}`, error);
            throw error;
        }
    }

    // ===== GET Methods =====
    
    /**
     * Get all categories
     */
    async getCategories() {
        return this.request('/api/categories');
    }

    /**
     * Get all courses
     */
    async getCourses() {
        return this.request('/api/courses');
    }

    /**
     * Get specific course details
     */
    async getCourse(courseId) {
        return this.request(`/api/courses/${courseId}`);
    }

    /**
     * Get simulation content (HTML)
     */
    async getSimulation(simulationId) {
        return this.request(`/api/simulations/${simulationId}`);
    }

    /**
     * Get recent simulations for user
     */
    async getRecentSimulations(limit = 5) {
        return this.request(`/api/recent?limit=${limit}`);
    }

    /**
     * Get user bookmarks
     */
    async getBookmarks() {
        return this.request('/api/bookmarks');
    }

    // ===== POST Methods =====

    /**
     * Track simulation view (analytics)
     */
    async trackView(simulationId) {
        return this.request('/api/analytics/view', {
            method: 'POST',
            body: JSON.stringify({ simulation_id: simulationId })
        });
    }

    /**
     * Add bookmark
     */
    async addBookmark(simulationId, courseId) {
        return this.request('/api/bookmarks', {
            method: 'POST',
            body: JSON.stringify({ simulation_id: simulationId, course_id: courseId })
        });
    }

    /**
     * Remove bookmark
     */
    async removeBookmark(simulationId) {
        return this.request(`/api/bookmarks/${simulationId}`, {
            method: 'DELETE'
        });
    }
}

// Initialize global API instance
window.learningapi = {
    api: new LearningPlatformApi(API_BASE_URL)
};

console.log('✅ API Client initialized');
```

---

# 🧭 SECTION 2: Navigation System

## 2.1 View State Manager

```javascript
// ============================================
// VIEW STATE MANAGEMENT
// ============================================

const ViewState = {
    HOME: 'home',
    COURSE: 'course',
    TOPIC: 'topic'
};

let currentView = ViewState.HOME;
let currentCourseId = null;
let currentTopicId = null;

/**
 * Switch between different views
 */
function switchView(newView, data = {}) {
    console.log(`🔄 Switching view: ${currentView} → ${newView}`, data);
    
    currentView = newView;
    
    switch (newView) {
        case ViewState.HOME:
            showHomeView();
            break;
            
        case ViewState.COURSE:
            currentCourseId = data.courseId;
            showCourseView(data.courseId);
            break;
            
        case ViewState.TOPIC:
            currentCourseId = data.courseId;
            currentTopicId = data.topicId;
            showTopicView(data.courseId, data.topicId);
            break;
            
        default:
            console.error('Unknown view:', newView);
    }
}
```

## 2.2 Home View

```javascript
// ============================================
// HOME VIEW
// ============================================

function showHomeView() {
    console.log('🏠 Showing home view');
    
    // Show home content
    const homeSection = document.querySelector('.home-landing');
    const courseContent = document.querySelector('.course-content');
    const topicContent = document.querySelector('.topic-content');
    
    if (homeSection) homeSection.style.display = 'block';
    if (courseContent) courseContent.style.display = 'none';
    if (topicContent) topicContent.style.display = 'none';
    
    // Update URL
    window.history.pushState({}, '', '/');
    
    // Hide sidebar on mobile
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && window.innerWidth <= 900) {
        sidebar.classList.remove('open');
    }
}

/**
 * Initialize course cards with click handlers
 */
function initCourseCards() {
    const courseCards = document.querySelectorAll('.course-card');
    
    courseCards.forEach(card => {
        card.addEventListener('click', function() {
            const courseId = this.getAttribute('data-course-id');
            if (courseId) {
                switchView(ViewState.COURSE, { courseId });
            }
        });
    });
    
    console.log(`✅ Initialized ${courseCards.length} course cards`);
}
```

## 2.3 Course View

```javascript
// ============================================
// COURSE VIEW
// ============================================

async function showCourseView(courseId) {
    console.log('📚 Showing course view:', courseId);
    
    // Hide home, show course content
    const homeSection = document.querySelector('.home-landing');
    const courseContent = document.querySelector('.course-content');
    const topicContent = document.querySelector('.topic-content');
    
    if (homeSection) homeSection.style.display = 'none';
    if (courseContent) courseContent.style.display = 'block';
    if (topicContent) topicContent.style.display = 'none';
    
    // Show course overview section
    const courseOverview = document.querySelector('.course-overview');
    if (courseOverview) courseOverview.style.display = 'block';
    
    // Show action buttons
    const actionButtons = document.querySelectorAll('.course-actions, .action-buttons');
    actionButtons.forEach(btn => btn.style.display = 'flex');
    
    // Update sidebar to show course topics
    await loadCourseSidebar(courseId);
    
    // Load course overview content
    await loadCourseOverview(courseId);
    
    // Update URL
    window.history.pushState({}, '', `?course=${courseId}`);
    
    // Open sidebar on desktop
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && window.innerWidth > 900) {
        sidebar.classList.add('open');
    }
}

async function loadCourseSidebar(courseId) {
    try {
        const courseData = await window.learningapi.api.getCourse(courseId);
        
        // Update sidebar title
        const sidebarTitle = document.querySelector('.sidebar-course-title');
        if (sidebarTitle) {
            sidebarTitle.textContent = courseData.title || 'Course';
        }
        
        // Render course sections and topics
        const sidebarContent = document.querySelector('.sidebar-topics');
        if (sidebarContent) {
            sidebarContent.innerHTML = renderCourseSections(courseData);
        }
        
        // Initialize topic click handlers
        initTopicClickHandlers();
        
    } catch (error) {
        console.error('Failed to load course sidebar:', error);
    }
}

function renderCourseSections(courseData) {
    if (!courseData.sections || courseData.sections.length === 0) {
        return '<p style="padding:20px;color:#8b949e;">No topics available</p>';
    }
    
    return courseData.sections.map((section, sectionIndex) => `
        <div class="course-section">
            <div class="section-header" onclick="toggleSection(${sectionIndex})">
                <span class="section-number">${sectionIndex + 1}:</span>
                <span class="section-title">${section.title}</span>
                <svg class="section-chevron" width="16" height="16" fill="currentColor">
                    <path d="M4.427 9.573l3.396-3.396a.25.25 0 01.354 0l3.396 3.396a.25.25 0 01-.177.427H4.604a.25.25 0 01-.177-.427z"/>
                </svg>
            </div>
            <div class="section-topics" id="section-${sectionIndex}">
                ${section.topics.map(topic => `
                    <div class="topic-item" 
                         data-topic-id="${topic.id}" 
                         data-course-id="${courseData.id}">
                        <span class="topic-number">${topic.number}</span>
                        <span class="topic-title">${topic.title}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function toggleSection(sectionIndex) {
    const section = document.getElementById(`section-${sectionIndex}`);
    if (section) {
        section.classList.toggle('collapsed');
    }
}

async function loadCourseOverview(courseId) {
    const overviewContent = document.querySelector('.course-overview-content');
    if (!overviewContent) return;
    
    overviewContent.innerHTML = `
        <h2>Course Overview</h2>
        <p>Select a topic from the sidebar to begin learning.</p>
    `;
}
```

## 2.4 Topic View

```javascript
// ============================================
// TOPIC VIEW (SIMULATION)
// ============================================

async function showTopicView(courseId, topicId) {
    console.log('📖 Showing topic view:', { courseId, topicId });
    
    // Hide home and course overview
    const homeSection = document.querySelector('.home-landing');
    const courseOverview = document.querySelector('.course-overview');
    
    if (homeSection) homeSection.style.display = 'none';
    if (courseOverview) courseOverview.style.display = 'none';
    
    // Hide action buttons
    const actionButtons = document.querySelectorAll('.course-actions, .action-buttons');
    actionButtons.forEach(btn => btn.style.display = 'none');
    
    // Show topic content area
    const topicContent = document.querySelector('.topic-content');
    if (topicContent) {
        topicContent.style.display = 'block';
        topicContent.classList.add('active');
    }
    
    // Show breadcrumb navigation
    showBreadcrumb(courseId, topicId);
    
    // Load simulation
    await loadSimulation(topicId);
    
    // Update URL
    window.history.pushState({}, '', `?course=${courseId}&topic=${topicId}`);
    
    // Highlight active topic in sidebar
    highlightActiveTopic(topicId);
}

function showBreadcrumb(courseId, topicId) {
    let breadcrumb = document.getElementById('breadcrumb-nav');
    
    // Create breadcrumb if it doesn't exist
    if (!breadcrumb) {
        breadcrumb = document.createElement('div');
        breadcrumb.id = 'breadcrumb-nav';
        breadcrumb.style.cssText = `
            padding: 12px 24px;
            background: #1a1d24;
            border-bottom: 1px solid #2d3139;
            display: flex;
            align-items: center;
            gap: 16px;
        `;
        
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.prepend(breadcrumb);
        }
    }
    
    breadcrumb.innerHTML = `
        <button onclick="backToCourse()" style="
            background: transparent;
            border: none;
            color: #8b949e;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 6px 12px;
            border-radius: 6px;
            transition: all 0.2s;
        " onmouseover="this.style.background='#21262d'; this.style.color='#c9d1d9';" 
           onmouseout="this.style.background='transparent'; this.style.color='#8b949e';">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm3.5 7.5a.5.5 0 0 1 0 1H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5H11.5z"/>
            </svg>
            Back to Course Outline
        </button>
    `;
    
    breadcrumb.style.display = 'flex';
}

function backToCourse() {
    if (currentCourseId) {
        switchView(ViewState.COURSE, { courseId: currentCourseId });
    } else {
        switchView(ViewState.HOME);
    }
    
    // Hide breadcrumb
    const breadcrumb = document.getElementById('breadcrumb-nav');
    if (breadcrumb) breadcrumb.style.display = 'none';
}

function highlightActiveTopic(topicId) {
    // Remove active class from all topics
    document.querySelectorAll('.topic-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Add active class to current topic
    const activeTopic = document.querySelector(`.topic-item[data-topic-id="${topicId}"]`);
    if (activeTopic) {
        activeTopic.classList.add('active');
    }
}
```

## 2.5 Topic Click Handlers

```javascript
// ============================================
// TOPIC CLICK HANDLERS
// ============================================

function initTopicClickHandlers() {
    const topicItems = document.querySelectorAll('.topic-item');
    
    topicItems.forEach(item => {
        // Remove old listeners
        item.replaceWith(item.cloneNode(true));
    });
    
    // Re-query after cloning
    document.querySelectorAll('.topic-item').forEach(item => {
        item.addEventListener('click', function() {
            const topicId = this.getAttribute('data-topic-id');
            const courseId = this.getAttribute('data-course-id');
            
            if (topicId && courseId) {
                switchView(ViewState.TOPIC, { courseId, topicId });
            }
        });
    });
    
    console.log(`✅ Initialized ${topicItems.length} topic click handlers`);
}
```

---

# 🎬 SECTION 3: Simulation Viewer

## 3.1 Load Simulation

```javascript
// ============================================
// SIMULATION LOADER
// ============================================

async function loadSimulation(topicId) {
    const simulationContainer = document.getElementById('simulation-container');
    if (!simulationContainer) {
        console.error('Simulation container not found');
        return;
    }
    
    // Show loading state
    simulationContainer.innerHTML = `
        <div style="
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            gap: 16px;
        ">
            <div class="loading-spinner"></div>
            <p style="color: #8b949e; font-size: 14px;">Loading simulation...</p>
        </div>
    `;
    
    try {
        console.log('🎬 Fetching simulation:', topicId);
        
        // Fetch simulation from API
        const data = await window.learningapi.api.getSimulation(topicId);
        
        if (!data || !data.html_content) {
            throw new Error('No simulation content received from server');
        }
        
        console.log('✅ Simulation data received');
        
        // Create iframe
        const iframe = document.createElement('iframe');
        iframe.id = 'simulation-iframe';
        iframe.style.cssText = `
            width: 100%;
            height: 100%;
            border: none;
            position: absolute;
            top: 0;
            left: 0;
        `;
        iframe.sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals';
        
        // Clear container and add iframe
        simulationContainer.innerHTML = '';
        simulationContainer.style.position = 'relative';
        simulationContainer.style.height = 'calc(100vh - 48px)'; // Account for breadcrumb
        simulationContainer.appendChild(iframe);
        
        // Load HTML content into iframe
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        iframeDoc.open();
        iframeDoc.write(data.html_content);
        iframeDoc.close();
        
        console.log('✅ Simulation loaded successfully');
        
        // Track view (optional analytics)
        try {
            await window.learningapi.api.trackView(topicId);
        } catch (e) {
            console.warn('Failed to track view:', e);
        }
        
    } catch (error) {
        console.error('❌ Failed to load simulation:', error);
        
        // Show error state
        simulationContainer.innerHTML = `
            <div style="
                padding: 60px 40px;
                text-align: center;
                color: #8b949e;
            ">
                <h3 style="color: #c9d1d9; margin-bottom: 12px;">Unable to load simulation</h3>
                <p style="margin-bottom: 24px;">${error.message}</p>
                <button onclick="loadSimulation('${topicId}')" style="
                    padding: 10px 20px;
                    background: #238636;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 14px;
                ">
                    Retry
                </button>
            </div>
        `;
    }
}
```

---

# 🎨 SECTION 4: CSS Additions

## 4.1 Navigation States CSS

Add this to your `<style>` section:

```css
/* ============================================
   NAVIGATION STATES
   ============================================ */

/* Topic view - full screen simulation */
.topic-content.active {
    padding: 0 !important;
    margin: 0 !important;
    height: calc(100vh - 60px) !important; /* Account for header */
    overflow: hidden !important;
}

/* Hide course overview in topic view */
.topic-content.active .course-overview {
    display: none !important;
}

/* Simulation container */
#simulation-container {
    width: 100%;
    height: 100%;
    position: relative;
}

/* Breadcrumb navigation */
#breadcrumb-nav {
    position: sticky;
    top: 0;
    z-index: 100;
}

/* Loading spinner */
.loading-spinner {
    width: 40px;
    height: 40px;
    border: 4px solid rgba(139, 148, 158, 0.3);
    border-top-color: #58a6ff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

/* Topic item active state */
.topic-item.active {
    background: #388bfd26 !important;
    border-left: 3px solid #58a6ff !important;
}

/* Course sections */
.course-section {
    margin-bottom: 8px;
}

.section-header {
    padding: 12px 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    background: transparent;
    border-radius: 6px;
    transition: background 0.2s;
}

.section-header:hover {
    background: #21262d;
}

.section-topics {
    margin-left: 16px;
    max-height: 1000px;
    overflow: hidden;
    transition: max-height 0.3s ease;
}

.section-topics.collapsed {
    max-height: 0;
}

.topic-item {
    padding: 10px 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 12px;
    border-radius: 6px;
    border-left: 3px solid transparent;
    margin-bottom: 4px;
    transition: all 0.2s;
}

.topic-item:hover {
    background: #21262d;
    border-left-color: #8b949e;
}

.topic-number {
    color: #8b949e;
    font-size: 13px;
    min-width: 24px;
}

.topic-title {
    color: #c9d1d9;
    font-size: 14px;
}

/* Course cards (home page) */
.course-card {
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
}

.course-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

/* Responsive adjustments */
@media (max-width: 900px) {
    .topic-content.active {
        height: calc(100vh - 108px) !important; /* Account for header + breadcrumb */
    }
}
```

---

# 📦 SECTION 5: Complete HTML Structure

## 5.1 Required HTML Elements

Make sure your GradStudio.html has these elements:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <!-- Your existing head content -->
</head>
<body>
    <!-- Header -->
    <header class="main-header">
        <button class="hamburger" onclick="toggleSidebar()">☰</button>
        <div class="logo">Grad Studio</div>
        <!-- Your other header elements -->
    </header>

    <!-- Sidebar -->
    <aside class="sidebar">
        <div class="sidebar-content">
            <!-- Sidebar course title (shown in course view) -->
            <h2 class="sidebar-course-title" style="display:none;"></h2>
            
            <!-- Sidebar topics (populated dynamically) -->
            <div class="sidebar-topics"></div>
        </div>
    </aside>

    <!-- Main Content Area -->
    <main class="main-content">
        <!-- HOME VIEW -->
        <section class="home-landing">
            <h1>GRAD STUDIO</h1>
            <p>Designed to make learning technical concepts simple...</p>
            
            <div class="explore-section">
                <h2>Explore</h2>
                <div class="course-grid">
                    <!-- Course cards with data-course-id -->
                    <div class="course-card" data-course-id="azure">
                        <div class="card-icon">📘</div>
                        <h3>Azure</h3>
                        <p>Cloud computing services created by Microsoft.</p>
                    </div>
                    
                    <div class="course-card" data-course-id="aws">
                        <div class="card-icon">☁️</div>
                        <h3>AWS Cloud</h3>
                        <p>Compute, storage, networking, and identity management.</p>
                    </div>
                    
                    <!-- Add more course cards -->
                </div>
            </div>
        </section>

        <!-- COURSE VIEW -->
        <section class="course-content" style="display:none;">
            <!-- Course overview section (hide in topic view) -->
            <div class="course-overview">
                <div class="course-overview-content">
                    <h2>Course overview</h2>
                    <p>Views: 0 • Jan 2026</p>
                </div>
                
                <!-- Action buttons (hide in topic view) -->
                <div class="course-actions">
                    <button class="btn-like">👍 0</button>
                    <button class="btn-dislike">👎 0</button>
                    <button class="btn-save">🔖 Save</button>
                    <button class="btn-feedback">💬 Feedback</button>
                    <button class="btn-share">🔗 Share</button>
                    <button class="btn-fullscreen">⛶ Full Screen</button>
                </div>
            </div>
        </section>

        <!-- TOPIC VIEW -->
        <section class="topic-content" style="display:none;">
            <!-- Breadcrumb will be inserted here dynamically -->
            
            <!-- Simulation container -->
            <div id="simulation-container"></div>
        </section>
    </main>

    <!-- Your styles and scripts -->
    <style>
        /* Add all CSS from Section 4 here */
    </style>

    <script>
        /* Add all JavaScript from Sections 1-3 here */
    </script>
</body>
</html>
```

---

# 🚀 SECTION 6: Initialization

## 6.1 Initialize on Page Load

Add this at the end of your `<script>` section:

```javascript
// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initializing GradStudio...');
    
    try {
        // Initialize course cards
        initCourseCards();
        
        // Handle deep links (e.g., ?course=azure&topic=1.1)
        handleDeepLink();
        
        // Initialize hamburger menu
        initHamburgerMenu();
        
        // Initialize browser back button
        window.addEventListener('popstate', handleDeepLink);
        
        console.log('✅ GradStudio initialized successfully');
        
    } catch (error) {
        console.error('❌ Initialization failed:', error);
    }
});

/**
 * Handle deep links from URL parameters
 */
function handleDeepLink() {
    const params = new URLSearchParams(window.location.search);
    const courseId = params.get('course');
    const topicId = params.get('topic');
    
    if (topicId && courseId) {
        // Go directly to topic view
        switchView(ViewState.TOPIC, { courseId, topicId });
    } else if (courseId) {
        // Go to course view
        switchView(ViewState.COURSE, { courseId });
    } else {
        // Stay on home view
        switchView(ViewState.HOME);
    }
}

/**
 * Initialize hamburger menu for mobile
 */
function initHamburgerMenu() {
    const hamburger = document.querySelector('.hamburger');
    const sidebar = document.querySelector('.sidebar');
    
    if (hamburger && sidebar) {
        hamburger.addEventListener('click', function() {
            sidebar.classList.toggle('open');
        });
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
    }
}
```

---

# ✅ SECTION 7: Testing Checklist

## 7.1 Manual Tests

After implementation, test these flows:

### Test 1: Home → Course
1. Open GradStudio.html
2. Click "Azure" card
3. **Expected**: Sidebar shows Azure topics, main shows course overview

### Test 2: Course → Topic
1. From course view, click "1.1 Principles of Cloud Computing"
2. **Expected**: 
   - Course overview disappears
   - Action buttons disappear
   - "Back to Course Outline" button appears
   - Loading spinner shows briefly
   - Simulation iframe loads

### Test 3: Topic → Course
1. From topic view, click "Back to Course Outline"
2. **Expected**: Return to course overview

### Test 4: Deep Linking
1. Open URL: `GradStudio.html?course=azure&topic=1.1`
2. **Expected**: Goes directly to topic view with simulation

### Test 5: Mobile
1. Open Chrome DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Set to iPhone 12 (390x844)
4. Test hamburger menu and navigation

## 7.2 Console Tests

Open browser console (F12) and run:

```javascript
// Test API connection
window.learningapi.api.getCourses()
    .then(data => console.log('✅ API works:', data))
    .catch(err => console.error('❌ API failed:', err));

// Test view switching
switchView('course', { courseId: 'azure' });

// Check current state
console.log('Current view:', currentView);
console.log('Current course:', currentCourseId);
console.log('Current topic:', currentTopicId);
```

---

# 📝 SECTION 8: Troubleshooting

## Common Issues

### Issue 1: "API_BASE_URL is not defined"
**Fix**: Make sure you set the correct Cloudflare Worker URL in Section 1.1

### Issue 2: "Simulation not loading"
**Check**:
- Network tab for API errors
- Console for JavaScript errors
- Verify API returns `html_content` field

### Issue 3: "Course cards not clickable"
**Fix**: Ensure `data-course-id` attribute is set on each card

### Issue 4: "Breadcrumb not showing"
**Fix**: Check that `.main-content` element exists

### Issue 5: "Course overview still visible in topic view"
**Fix**: Verify CSS classes are applied correctly in `showTopicView()`

---

# 🎯 Summary

This complete implementation guide provides:

1. ✅ **API Integration** - Full API client with all methods
2. ✅ **Navigation System** - Home → Course → Topic flow
3. ✅ **Simulation Viewer** - Full-screen iframe loader
4. ✅ **UI State Management** - Clean view transitions
5. ✅ **CSS Styling** - All necessary styles
6. ✅ **HTML Structure** - Required elements
7. ✅ **Initialization** - Page load and deep linking
8. ✅ **Testing Guide** - Manual and console tests

**Total Implementation Time**: ~3-4 hours

**Result**: Fully functional GradStudio.html with beautiful UI and complete backend integration!

---

**Created for**: Sabareesh @ GradStudio  
**Date**: February 9, 2026  
**Purpose**: Complete implementation of GradStudio.html navigation and simulation loading
