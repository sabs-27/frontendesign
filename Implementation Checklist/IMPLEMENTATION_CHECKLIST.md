# 🚀 GradStudio Refactor Implementation Checklist

## 📋 Overview
**Goal**: Refactor GradStudio.html to follow GRADSTUDIO_IMPLEMENTATION_GUIDE.md architecture  
**Approach**: State-based navigation (Home → Course → Topic)  
**Estimated Time**: 3-4 hours  
**Status**: Ready for implementation

---

## ✅ PHASE 1: HTML Structure Refactor (30 min)

### Step 1.1: Backup Current File
```bash
# Windows PowerShell
Copy-Item "GradStudio.html" "GradStudio.html.backup.$(Get-Date -Format 'yyyyMMdd_HHmmss')"

# Or manually: Save As → GradStudio.html.backup
```
**Status**: [ ]

### Step 1.2: Locate `<main class="main-content">`
**Find this section** in GradStudio.html (approximately line 200-800):
```html
<main class="main-content">
    <!-- Current content here -->
</main>
```
**Status**: [ ]

### Step 1.3: Replace with Three-Section Structure
**Delete everything** inside `<main>` and replace with:

```html
<main class="main-content">
    <!-- ==================== HOME VIEW ==================== -->
    <section class="home-landing" id="home-view">
        <div class="hero-section">
            <h1 class="hero-title">GRAD STUDIO</h1>
            <p class="hero-description">
                Designed to make learning technical concepts simple for beginners
                while also helping learners refresh and strengthen their existing knowledge.
            </p>
            <div class="hero-actions">
                <button class="btn-primary" onclick="document.querySelector('.explore-section').scrollIntoView({behavior:'smooth'})">
                    Quickstart
                </button>
                <button class="btn-secondary">Overview</button>
            </div>
        </div>

        <div class="explore-section">
            <h2 class="section-title">Explore</h2>
            <div class="course-grid">
                <!-- Azure -->
                <div class="course-card" data-course-id="azure">
                    <div class="card-icon">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="#0078D4">
                            <path d="M10 2l8 8-8 8-2-2 6-6-6-6 2-2z"/>
                        </svg>
                    </div>
                    <h3 class="card-title">Azure</h3>
                    <p class="card-description">Cloud computing services created by Microsoft.</p>
                </div>

                <!-- AWS Cloud -->
                <div class="course-card" data-course-id="aws">
                    <div class="card-icon">☁️</div>
                    <h3 class="card-title">AWS Cloud</h3>
                    <p class="card-description">Compute, storage, networking, and identity management simulations.</p>
                </div>

                <!-- Python -->
                <div class="course-card" data-course-id="python">
                    <div class="card-icon">🐍</div>
                    <h3 class="card-title">Python</h3>
                    <p class="card-description">Learn syntax, data structures, and automation scripting.</p>
                </div>

                <!-- Linux Administration -->
                <div class="course-card" data-course-id="linux">
                    <div class="card-icon">🐧</div>
                    <h3 class="card-title">Linux Administration</h3>
                    <p class="card-description">Master the command line, permissions, and processes.</p>
                </div>

                <!-- Docker & Containers -->
                <div class="course-card" data-course-id="docker">
                    <div class="card-icon">🐳</div>
                    <h3 class="card-title">Docker & Containers</h3>
                    <p class="card-description">Containerization fundamentals and orchestration.</p>
                </div>

                <!-- SQL & Databases -->
                <div class="course-card" data-course-id="sql">
                    <div class="card-icon">🗄️</div>
                    <h3 class="card-title">SQL & Databases</h3>
                    <p class="card-description">Querying, schema design, and relational data management.</p>
                </div>

                <!-- Add more courses as needed -->
            </div>
        </div>
    </section>

    <!-- ==================== COURSE VIEW ==================== -->
    <section class="course-content" id="course-view" style="display: none;">
        <!-- Course Overview Section -->
        <div class="course-overview">
            <div class="course-header">
                <h1 class="course-title" id="course-title">Course Title</h1>
                <p class="course-description" id="course-description">Course description will appear here.</p>
            </div>

            <div class="course-metadata">
                <span class="metadata-item">
                    <svg width="16" height="16" fill="currentColor"><path d="M8 0a8 8 0 110 16A8 8 0 018 0z"/></svg>
                    Views: <span id="course-views">0</span>
                </span>
                <span class="metadata-item">
                    <svg width="16" height="16" fill="currentColor"><path d="M3.5 0a.5.5 0 01.5.5V1h8V.5a.5.5 0 011 0V1h1a2 2 0 012 2v11a2 2 0 01-2 2H2a2 2 0 01-2-2V3a2 2 0 012-2h1V.5a.5.5 0 01.5-.5z"/></svg>
                    <span id="course-date">Jan 2026</span>
                </span>
            </div>

            <div class="course-overview-content" id="course-overview-content">
                <p>Select a topic from the sidebar to begin learning.</p>
            </div>
        </div>

        <!-- Action Buttons -->
        <div class="course-actions">
            <button class="action-btn btn-like" onclick="handleLike()">
                <svg width="16" height="16" fill="currentColor"><path d="M8.864.046C7.908-.193 7.02.53 6.956 1.466c-.072 1.051-.23 2.016-.428 2.59-.125.36-.479 1.013-1.04 1.639-.557.623-1.282 1.178-2.131 1.41C2.685 7.288 2 7.87 2 8.72v4.001c0 .845.682 1.464 1.448 1.545 1.07.114 1.564.415 2.068.723l.048.03c.272.165.578.348.97.484.397.136.861.217 1.466.217h3.5c.937 0 1.599-.477 1.934-1.064a1.86 1.86 0 00.254-.912c0-.152-.023-.312-.077-.464.201-.263.38-.578.488-.901.11-.33.172-.762.004-1.149.069-.13.12-.269.159-.403.077-.27.113-.568.113-.857 0-.288-.036-.585-.113-.856a2.144 2.144 0 00-.138-.362 1.9 1.9 0 00.234-1.734c-.206-.592-.682-1.1-1.2-1.272-.847-.282-1.803-.276-2.516-.211a9.84 9.84 0 00-.443.05 9.365 9.365 0 00-.062-4.509A1.38 1.38 0 009.125.111L8.864.046zM11.5 14.721H8c-.51 0-.863-.069-1.14-.164-.281-.097-.506-.228-.776-.393l-.04-.024c-.555-.339-1.198-.731-2.49-.868-.333-.036-.554-.29-.554-.55V8.72c0-.254.226-.543.62-.65 1.095-.3 1.977-.996 2.614-1.708.635-.71 1.064-1.475 1.238-1.978.243-.7.407-1.768.482-2.85.025-.362.36-.594.667-.518l.262.066c.16.04.258.143.288.255a8.34 8.34 0 01-.145 4.725.5.5 0 00.595.644l.003-.001.014-.003.058-.014a8.908 8.908 0 011.036-.157c.663-.06 1.457-.054 2.11.164.175.058.45.3.57.65.107.308.087.67-.266 1.022l-.353.353.353.354c.043.043.105.141.154.315.048.167.075.37.075.581 0 .212-.027.414-.075.582-.05.174-.111.272-.154.315l-.353.353.353.354c.047.047.109.177.005.488a2.224 2.224 0 01-.505.805l-.353.353.353.354c.006.005.041.05.041.17a.866.866 0 01-.121.416c-.165.288-.503.56-1.066.56z"/></svg>
                <span id="like-count">0</span>
            </button>
            <button class="action-btn btn-dislike" onclick="handleDislike()">
                <svg width="16" height="16" fill="currentColor"><path d="M8.864 15.674c-.956.24-1.843-.484-1.908-1.42-.072-1.05-.23-2.015-.428-2.59-.125-.36-.479-1.012-1.04-1.638-.557-.624-1.282-1.179-2.131-1.41C2.685 8.432 2 7.85 2 7V3c0-.845.682-1.464 1.448-1.546 1.07-.113 1.564-.415 2.068-.723l.048-.029c.272-.166.578-.349.97-.484C6.931.082 7.395 0 8 0h3.5c.937 0 1.599.478 1.934 1.064.164.287.254.607.254.913 0 .152-.023.312-.077.464.201.262.38.577.488.9.11.33.172.762.004 1.15.069.129.12.268.159.403.077.27.113.567.113.856 0 .289-.036.586-.113.856-.035.12-.08.244-.138.363.394.571.418 1.2.234 1.733-.206.592-.682 1.1-1.2 1.272-.847.283-1.803.276-2.516.211a9.877 9.877 0 01-.443-.05 9.364 9.364 0 01-.062 4.51c-.138.508-.55.848-1.012.964l-.261.065zM11.5 1H8c-.51 0-.863.068-1.14.163-.281.097-.506.229-.776.393l-.04.025c-.555.338-1.198.73-2.49.868-.333.035-.554.29-.554.55V7c0 .255.226.543.62.65 1.095.3 1.977.997 2.614 1.709.635.71 1.064 1.475 1.238 1.977.243.7.407 1.768.482 2.85.025.362.36.595.667.518l.262-.065c.16-.04.258-.144.288-.255a8.34 8.34 0 00-.145-4.726.5.5 0 01.595-.643h.003l.014.004.058.013a8.912 8.912 0 001.036.157c.663.06 1.457.054 2.11-.163.175-.059.45-.301.57-.651.107-.308.087-.67-.266-1.021L12.793 7l.353-.354c.043-.042.105-.14.154-.315.048-.167.075-.37.075-.581 0-.211-.027-.414-.075-.581-.05-.174-.111-.273-.154-.315l-.353-.354.353-.354c.047-.047.109-.176.005-.488a2.224 2.224 0 00-.505-.804l-.353-.354.353-.354c.006-.005.041-.05.041-.17a.866.866 0 00-.121-.415C12.4 1.272 12.063 1 11.5 1z"/></svg>
                <span id="dislike-count">0</span>
            </button>
            <button class="action-btn btn-bookmark" onclick="handleBookmark()">
                <svg width="16" height="16" fill="currentColor"><path d="M2 2a2 2 0 012-2h8a2 2 0 012 2v13.5a.5.5 0 01-.777.416L8 13.101l-5.223 2.815A.5.5 0 012 15.5V2zm2-1a1 1 0 00-1 1v12.566l4.723-2.482a.5.5 0 01.554 0L13 14.566V2a1 1 0 00-1-1H4z"/></svg>
                Save
            </button>
            <button class="action-btn btn-feedback" onclick="handleFeedback()">
                <svg width="16" height="16" fill="currentColor"><path d="M2.678 11.894a1 1 0 01.287.801 10.97 10.97 0 01-.398 2c1.395-.323 2.247-.697 2.634-.893a1 1 0 01.71-.074A8.06 8.06 0 008 14c3.996 0 7-2.807 7-6 0-3.192-3.004-6-7-6S1 4.808 1 8c0 1.468.617 2.83 1.678 3.894zm-.493 3.905a21.682 21.682 0 01-.713.129c-.2.032-.352-.176-.273-.362a9.68 9.68 0 00.244-.637l.003-.01c.248-.72.45-1.548.524-2.319C.743 11.37 0 9.76 0 8c0-3.866 3.582-7 8-7s8 3.134 8 7-3.582 7-8 7a9.06 9.06 0 01-2.347-.306c-.52.263-1.639.742-3.468 1.105z"/></svg>
                Feedback
            </button>
            <button class="action-btn btn-share" onclick="handleShare()">
                <svg width="16" height="16" fill="currentColor"><path d="M11 2.5a2.5 2.5 0 11.603 1.628l-6.718 3.12a2.499 2.499 0 010 1.504l6.718 3.12a2.5 2.5 0 11-.488.876l-6.718-3.12a2.5 2.5 0 110-3.256l6.718-3.12A2.5 2.5 0 0111 2.5z"/></svg>
                Share
            </button>
            <button class="action-btn btn-fullscreen" onclick="handleFullscreen()">
                <svg width="16" height="16" fill="currentColor"><path d="M1.5 1a.5.5 0 00-.5.5v4a.5.5 0 01-1 0v-4A1.5 1.5 0 011.5 0h4a.5.5 0 010 1h-4zM10 .5a.5.5 0 01.5-.5h4A1.5 1.5 0 0116 1.5v4a.5.5 0 01-1 0v-4a.5.5 0 00-.5-.5h-4a.5.5 0 01-.5-.5zM.5 10a.5.5 0 01.5.5v4a.5.5 0 00.5.5h4a.5.5 0 010 1h-4A1.5 1.5 0 010 14.5v-4a.5.5 0 01.5-.5zm15 0a.5.5 0 01.5.5v4a1.5 1.5 0 01-1.5 1.5h-4a.5.5 0 010-1h4a.5.5 0 00.5-.5v-4a.5.5 0 01.5-.5z"/></svg>
                Full Screen
            </button>
        </div>
    </section>

    <!-- ==================== TOPIC VIEW ==================== -->
    <section class="topic-content" id="topic-view" style="display: none;">
        <!-- Breadcrumb navigation (inserted dynamically) -->
        
        <!-- Simulation container -->
        <div id="simulation-container" style="width:100%; height:100%;"></div>
    </section>
</main>
```

**Status**: [ ]

### Step 1.4: Update Sidebar Structure
**Find the sidebar** (approximately line 100-200):
```html
<aside class="sidebar">
```

**Replace its content** with:
```html
<aside class="sidebar" id="main-sidebar">
    <div class="sidebar-header">
        <div class="sidebar-user">
            <span class="user-greeting">Hi, Guest</span>
        </div>
        <nav class="sidebar-nav">
            <a href="#" class="nav-item" onclick="switchView('home'); return false;">
                <svg width="16" height="16" fill="currentColor"><path d="M8.707 1.5a1 1 0 00-1.414 0L.646 8.146a.5.5 0 00.708.708L2 8.207V13.5A1.5 1.5 0 003.5 15h9a1.5 1.5 0 001.5-1.5V8.207l.646.647a.5.5 0 00.708-.708L13 5.793V2.5a.5.5 0 00-.5-.5h-1a.5.5 0 00-.5.5v1.293L8.707 1.5z"/></svg>
                Home
            </a>
            <a href="#" class="nav-item">
                <svg width="16" height="16" fill="currentColor"><path d="M2 2a2 2 0 012-2h8a2 2 0 012 2v13.5a.5.5 0 01-.777.416L8 13.101l-5.223 2.815A.5.5 0 012 15.5V2z"/></svg>
                My Bookmarks
            </a>
        </nav>
    </div>

    <!-- Course categories (shown on home) -->
    <div class="sidebar-categories" id="sidebar-categories">
        <div class="category-section">
            <h3 class="category-title">SKILL BASED</h3>
            <div class="category-items">
                <div class="category-item" data-course-id="azure">
                    <svg width="16" height="16" fill="#0078D4"><path d="M0 0h16v16H0z"/></svg>
                    Azure
                </div>
                <div class="category-item" data-course-id="linux">
                    <svg width="16" height="16" fill="#FCC624"><path d="M0 0h16v16H0z"/></svg>
                    Linux
                </div>
                <div class="category-item" data-course-id="aws">
                    <svg width="16" height="16" fill="#FF9900"><path d="M0 0h16v16H0z"/></svg>
                    Amazon AWS
                </div>
                <div class="category-item" data-course-id="python">
                    <svg width="16" height="16" fill="#3776AB"><path d="M0 0h16v16H0z"/></svg>
                    Python
                </div>
            </div>
        </div>

        <div class="category-section">
            <h3 class="category-title">ROLE BASED</h3>
            <div class="category-items">
                <div class="category-item" data-course-id="frontend">
                    <svg width="16" height="16" fill="#61DAFB"><path d="M0 0h16v16H0z"/></svg>
                    Front End
                </div>
                <div class="category-item" data-course-id="ai">
                    <svg width="16" height="16" fill="#00D9FF"><path d="M0 0h16v16H0z"/></svg>
                    AI
                </div>
                <div class="category-item" data-course-id="backend">
                    <svg width="16" height="16" fill="#68A063"><path d="M0 0h16v16H0z"/></svg>
                    Backend
                </div>
                <div class="category-item" data-course-id="devops">
                    <svg width="16" height="16" fill="#0DB7ED"><path d="M0 0h16v16H0z"/></svg>
                    DevOps
                </div>
            </div>
        </div>
    </div>

    <!-- Course topics (shown when course selected) -->
    <div class="sidebar-course" id="sidebar-course" style="display:none;">
        <div class="course-title-header">
            <button class="back-btn" onclick="switchView('home')">
                <svg width="16" height="16" fill="currentColor"><path d="M8 0a8 8 0 110 16A8 8 0 018 0zm3.5 7.5a.5.5 0 010 1H5.707l2.147 2.146a.5.5 0 01-.708.708l-3-3a.5.5 0 010-.708l3-3a.5.5 0 11.708.708L5.707 7.5H11.5z"/></svg>
            </button>
            <h2 class="sidebar-course-title" id="sidebar-course-title">Course</h2>
        </div>

        <input type="text" 
               class="course-search" 
               id="course-search" 
               placeholder="Search course contents..."
               oninput="filterTopics(this.value)">

        <!-- Topics will be rendered here dynamically -->
        <div class="sidebar-topics" id="sidebar-topics"></div>
    </div>
</aside>
```

**Status**: [ ]

---

## ✅ PHASE 2: CSS Updates (45 min)

### Step 2.1: Locate `<style>` Section
Find the `<style>` tag in your HTML (usually near the top or in `<head>`).

**Status**: [ ]

### Step 2.2: Add Navigation State CSS
**Add this at the end** of your `<style>` section:

```css
/* ============================================
   NAVIGATION STATES
   ============================================ */

/* Home view - default */
.home-landing {
    display: block;
    padding: 40px;
    animation: fadeIn 0.3s ease-in;
}

/* Course view */
.course-content {
    display: none;
    padding: 40px;
    animation: fadeIn 0.3s ease-in;
}

.course-content.active {
    display: block;
}

/* Topic view - full screen */
.topic-content {
    display: none;
    padding: 0;
    margin: 0;
    height: calc(100vh - 60px);
    overflow: hidden;
}

.topic-content.active {
    display: block;
    animation: fadeIn 0.3s ease-in;
}

/* Simulation container */
#simulation-container {
    width: 100%;
    height: 100%;
    position: relative;
    background: #0d1117;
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

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

/* ============================================
   COURSE SIDEBAR STYLES
   ============================================ */

.sidebar-course {
    padding: 16px;
}

.course-title-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
}

.back-btn {
    background: transparent;
    border: none;
    color: #8b949e;
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
}

.back-btn:hover {
    background: #21262d;
    color: #c9d1d9;
}

.sidebar-course-title {
    font-size: 18px;
    font-weight: 600;
    color: #c9d1d9;
    margin: 0;
}

.course-search {
    width: 100%;
    padding: 8px 12px;
    background: #0d1117;
    border: 1px solid #30363d;
    border-radius: 6px;
    color: #c9d1d9;
    font-size: 14px;
    margin-bottom: 16px;
}

.course-search:focus {
    outline: none;
    border-color: #58a6ff;
}

/* Course sections */
.course-section {
    margin-bottom: 8px;
}

.section-header {
    padding: 10px 12px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    background: transparent;
    border-radius: 6px;
    transition: background 0.2s;
    color: #c9d1d9;
    font-weight: 600;
    font-size: 14px;
}

.section-header:hover {
    background: #21262d;
}

.section-number {
    color: #8b949e;
    font-size: 13px;
}

.section-title {
    flex: 1;
}

.section-chevron {
    transition: transform 0.2s;
}

.section-header.collapsed .section-chevron {
    transform: rotate(180deg);
}

.section-topics {
    margin-left: 8px;
    max-height: 2000px;
    overflow: hidden;
    transition: max-height 0.3s ease, opacity 0.3s ease;
    opacity: 1;
}

.section-topics.collapsed {
    max-height: 0;
    opacity: 0;
}

/* Topic items */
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

.topic-item.active {
    background: #388bfd26;
    border-left-color: #58a6ff;
}

.topic-number {
    color: #8b949e;
    font-size: 13px;
    min-width: 32px;
    font-weight: 500;
}

.topic-title {
    color: #c9d1d9;
    font-size: 14px;
    flex: 1;
}

.topic-item.active .topic-title {
    color: #58a6ff;
    font-weight: 500;
}

/* ============================================
   BREADCRUMB NAVIGATION
   ============================================ */

#breadcrumb-nav {
    padding: 12px 24px;
    background: #0d1117;
    border-bottom: 1px solid #21262d;
    display: flex;
    align-items: center;
    gap: 16px;
    position: sticky;
    top: 0;
    z-index: 100;
}

.breadcrumb-btn {
    background: transparent;
    border: none;
    color: #8b949e;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 14px;
    transition: all 0.2s;
}

.breadcrumb-btn:hover {
    background: #21262d;
    color: #c9d1d9;
}

/* ============================================
   COURSE CARDS (HOME PAGE)
   ============================================ */

.course-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;
    margin-top: 32px;
}

.course-card {
    background: #161b22;
    border: 1px solid #30363d;
    border-radius: 12px;
    padding: 24px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
}

.course-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #58a6ff, #79c0ff);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.3s ease;
}

.course-card:hover {
    transform: translateY(-4px);
    border-color: #58a6ff;
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.4);
}

.course-card:hover::before {
    transform: scaleX(1);
}

.card-icon {
    width: 64px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    margin-bottom: 16px;
}

.card-title {
    font-size: 18px;
    font-weight: 600;
    color: #c9d1d9;
    margin: 0 0 8px 0;
}

.card-description {
    font-size: 14px;
    color: #8b949e;
    line-height: 1.5;
    margin: 0;
}

/* ============================================
   COURSE OVERVIEW SECTION
   ============================================ */

.course-overview {
    background: #161b22;
    border: 1px solid #30363d;
    border-radius: 12px;
    padding: 32px;
    margin-bottom: 24px;
}

.course-header {
    margin-bottom: 24px;
}

.course-title {
    font-size: 32px;
    font-weight: 700;
    color: #c9d1d9;
    margin: 0 0 12px 0;
}

.course-description {
    font-size: 16px;
    color: #8b949e;
    line-height: 1.6;
    margin: 0;
}

.course-metadata {
    display: flex;
    gap: 24px;
    padding: 16px 0;
    border-top: 1px solid #21262d;
    border-bottom: 1px solid #21262d;
    margin-bottom: 24px;
}

.metadata-item {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #8b949e;
    font-size: 14px;
}

.metadata-item svg {
    fill: #8b949e;
}

/* ============================================
   ACTION BUTTONS
   ============================================ */

.course-actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
}

.action-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: #21262d;
    border: 1px solid #30363d;
    border-radius: 6px;
    color: #c9d1d9;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
}

.action-btn:hover {
    background: #30363d;
    border-color: #58a6ff;
}

.action-btn svg {
    fill: currentColor;
}

.btn-like:hover {
    color: #3fb950;
    border-color: #3fb950;
}

.btn-dislike:hover {
    color: #f85149;
    border-color: #f85149;
}

.btn-bookmark:hover {
    color: #d29922;
    border-color: #d29922;
}

/* ============================================
   RESPONSIVE DESIGN
   ============================================ */

@media (max-width: 900px) {
    .course-grid {
        grid-template-columns: 1fr;
    }

    .sidebar-course {
        width: 100%;
    }

    .topic-content {
        height: calc(100vh - 108px); /* Account for mobile header */
    }

    .course-actions {
        justify-content: center;
    }
}
```

**Status**: [ ]

---

## ✅ PHASE 3: JavaScript Refactor (90 min)

### Step 3.1: Locate `<script>` Section
Find the opening `<script>` tag (usually near the bottom of the file).

**Status**: [ ]

### Step 3.2: Add API Configuration (Section 1)
**Add this at the VERY TOP** of your `<script>` section:

```javascript
// ============================================
// API CONFIGURATION
// ============================================

const USE_LOCAL_API = localStorage.getItem('lp_use_local_api') === 'true';
const API_BASE_URL = USE_LOCAL_API 
    ? 'http://localhost:8787' 
    : 'https://gradstudio-api.workers.dev'; // ⚠️ UPDATE THIS

console.log('🔌 API Base URL:', API_BASE_URL);
```

**⚠️ IMPORTANT**: Replace `gradstudio-api.workers.dev` with your actual Cloudflare Worker URL!

**Status**: [ ]

### Step 3.3: Add Complete API Client (Section 1.2)
**Copy the ENTIRE `LearningPlatformApi` class** from GRADSTUDIO_IMPLEMENTATION_GUIDE.md Section 1.2

**Status**: [ ]

### Step 3.4: Delete Old `switchProvider` Logic
**Find and DELETE** all code related to:
- `switchProvider()`
- `window.switchProvider`
- Any references to `provider` variable

**Status**: [ ]

### Step 3.5: Add View State System (Section 2.1)
**Add this after the API client**:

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

function switchView(newView, data = {}) {
    console.log(`🔄 Switching view: ${currentView} → ${newView}`, data);
    
    // Hide all views
    document.querySelectorAll('.home-landing, .course-content, .topic-content').forEach(el => {
        el.style.display = 'none';
        el.classList.remove('active');
    });
    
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

// Make switchView globally accessible
window.switchView = switchView;
```

**Status**: [ ]

### Step 3.6: Copy Navigation Functions (Section 2.2-2.4)
**Copy ALL functions** from GRADSTUDIO_IMPLEMENTATION_GUIDE.md:
- Section 2.2: `showHomeView()`, `initCourseCards()`
- Section 2.3: `showCourseView()`, `loadCourseSidebar()`, `renderCourseSections()`, `toggleSection()`, `loadCourseOverview()`
- Section 2.4: `showTopicView()`, `showBreadcrumb()`, `backToCourse()`, `highlightActiveTopic()`
- Section 2.5: `initTopicClickHandlers()`

**Status**: [ ]

### Step 3.7: Copy Simulation Loader (Section 3.1)
**Copy the `loadSimulation()` function** from GRADSTUDIO_IMPLEMENTATION_GUIDE.md Section 3.1

**Status**: [ ]

### Step 3.8: Add Initialization Code (Section 6.1)
**Add this at the VERY END** of your `<script>` section:

```javascript
// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initializing GradStudio...');
    
    try {
        // Initialize course cards
        initCourseCards();
        
        // Handle deep links
        handleDeepLink();
        
        // Initialize hamburger menu (if exists)
        const hamburger = document.querySelector('.hamburger');
        const sidebar = document.querySelector('.sidebar');
        if (hamburger && sidebar) {
            hamburger.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }
        
        // Handle browser back button
        window.addEventListener('popstate', handleDeepLink);
        
        console.log('✅ GradStudio initialized successfully');
        
    } catch (error) {
        console.error('❌ Initialization failed:', error);
    }
});

function handleDeepLink() {
    const params = new URLSearchParams(window.location.search);
    const courseId = params.get('course');
    const topicId = params.get('topic');
    
    if (topicId && courseId) {
        switchView(ViewState.TOPIC, { courseId, topicId });
    } else if (courseId) {
        switchView(ViewState.COURSE, { courseId });
    } else {
        switchView(ViewState.HOME);
    }
}
```

**Status**: [ ]

---

## ✅ PHASE 4: Testing (30 min)

### Step 4.1: Save and Open in Browser
1. Save GradStudio.html
2. Open in browser (Chrome recommended)
3. Open DevTools (F12)

**Status**: [ ]

### Step 4.2: Run Console Verification Script

**Paste this in browser console**:

```javascript
// ============================================
// VERIFICATION SCRIPT
// ============================================

console.log('🧪 Running GradStudio Verification...\n');

// Test 1: API Client
console.log('Test 1: API Client');
if (window.learningapi && window.learningapi.api) {
    console.log('✅ API client exists');
    console.log('   API Base URL:', window.learningapi.api.baseUrl);
} else {
    console.error('❌ API client missing');
}

// Test 2: ViewState
console.log('\nTest 2: ViewState');
if (typeof ViewState !== 'undefined') {
    console.log('✅ ViewState defined');
    console.log('   States:', ViewState);
} else {
    console.error('❌ ViewState missing');
}

// Test 3: switchView function
console.log('\nTest 3: switchView function');
if (typeof switchView === 'function') {
    console.log('✅ switchView exists');
} else {
    console.error('❌ switchView missing');
}

// Test 4: showHomeView
console.log('\nTest 4: showHomeView function');
if (typeof showHomeView === 'function') {
    console.log('✅ showHomeView exists');
} else {
    console.error('❌ showHomeView missing');
}

// Test 5: showCourseView
console.log('\nTest 5: showCourseView function');
if (typeof showCourseView === 'function') {
    console.log('✅ showCourseView exists');
} else {
    console.error('❌ showCourseView missing');
}

// Test 6: showTopicView
console.log('\nTest 6: showTopicView function');
if (typeof showTopicView === 'function') {
    console.log('✅ showTopicView exists');
} else {
    console.error('❌ showTopicView missing');
}

// Test 7: loadSimulation
console.log('\nTest 7: loadSimulation function');
if (typeof loadSimulation === 'function') {
    console.log('✅ loadSimulation exists');
} else {
    console.error('❌ loadSimulation missing');
}

// Test 8: HTML Structure
console.log('\nTest 8: HTML Structure');
const homeView = document.querySelector('.home-landing');
const courseView = document.querySelector('.course-content');
const topicView = document.querySelector('.topic-content');
const simContainer = document.getElementById('simulation-container');

console.log(homeView ? '✅ Home view exists' : '❌ Home view missing');
console.log(courseView ? '✅ Course view exists' : '❌ Course view missing');
console.log(topicView ? '✅ Topic view exists' : '❌ Topic view missing');
console.log(simContainer ? '✅ Simulation container exists' : '❌ Simulation container missing');

// Test 9: Course Cards
console.log('\nTest 9: Course Cards');
const cards = document.querySelectorAll('.course-card[data-course-id]');
console.log(`Found ${cards.length} course cards`);
if (cards.length > 0) {
    console.log('✅ Course cards exist');
    console.log('   Sample IDs:', Array.from(cards).slice(0, 3).map(c => c.dataset.courseId));
} else {
    console.error('❌ No course cards found');
}

// Summary
console.log('\n' + '='.repeat(50));
console.log('VERIFICATION COMPLETE');
console.log('='.repeat(50));
```

**Status**: [ ]

### Step 4.3: Manual Navigation Tests

#### Test A: Home → Course
1. Open GradStudio.html
2. Click "Azure" card
3. **Expected**: 
   - Home view disappears
   - Course view appears
   - Sidebar shows Azure topics
   - URL changes to `?course=azure`

**Result**: [ ] Pass [ ] Fail

#### Test B: Course → Topic
1. From course view, click "1.1 Principles of Cloud Computing"
2. **Expected**:
   - Course overview disappears
   - Action buttons disappear
   - Breadcrumb "Back to Course Outline" appears
   - Simulation container shows loading spinner
   - (If API connected) Simulation iframe loads

**Result**: [ ] Pass [ ] Fail

#### Test C: Topic → Course
1. From topic view, click "Back to Course Outline"
2. **Expected**:
   - Return to course overview
   - Action buttons reappear
   - Breadcrumb disappears

**Result**: [ ] Pass [ ] Fail

#### Test D: Deep Link
1. Open URL: `GradStudio.html?course=azure&topic=1.1`
2. **Expected**:
   - Goes directly to topic view
   - Shows simulation (or loading state)

**Result**: [ ] Pass [ ] Fail

#### Test E: Mobile View
1. Open Chrome DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Set to iPhone 12 (390x844)
4. Test hamburger menu
5. Test all navigation flows

**Result**: [ ] Pass [ ] Fail

**Status**: [ ]

---

## ✅ PHASE 5: Final Verification (15 min)

### Step 5.1: Check Console for Errors
Open browser console and verify:
- [ ] No red errors
- [ ] "✅ GradStudio initialized successfully" message appears
- [ ] "✅ API Client initialized" message appears

### Step 5.2: Test API Connection (if Worker deployed)
Run in console:
```javascript
window.learningapi.api.getCourses()
    .then(data => console.log('✅ API Response:', data))
    .catch(err => console.error('❌ API Error:', err));
```

**Status**: [ ] Pass [ ] Fail (Expected if Worker not deployed yet)

### Step 5.3: Document Known Issues
List any issues found:
1. ___________________________________________
2. ___________________________________________
3. ___________________________________________

### Step 5.4: Create Backup of Working Version
```bash
# Windows PowerShell
Copy-Item "GradStudio.html" "GradStudio.html.working.$(Get-Date -Format 'yyyyMMdd_HHmmss')"
```

**Status**: [ ]

---

## 📊 Implementation Summary

### Completed Phases
- [ ] Phase 1: HTML Structure Refactor (30 min)
- [ ] Phase 2: CSS Updates (45 min)
- [ ] Phase 3: JavaScript Refactor (90 min)
- [ ] Phase 4: Testing (30 min)
- [ ] Phase 5: Final Verification (15 min)

**Total Estimated Time**: 3 hours 30 minutes

### Success Criteria
- [ ] All 3 views (Home, Course, Topic) functional
- [ ] Navigation flows working correctly
- [ ] No console errors
- [ ] Deep linking works
- [ ] Mobile responsive
- [ ] Ready for API integration

---

## 🚨 Troubleshooting Guide

### Issue: Course cards not clickable
**Solution**: 
1. Check `data-course-id` attributes exist on cards
2. Verify `initCourseCards()` is called in DOMContentLoaded
3. Check console for errors

### Issue: Sidebar not showing topics
**Solution**:
1. Verify `renderCourseSections()` function exists
2. Check if `loadCourseSidebar()` is being called
3. Verify course data structure from API

### Issue: Simulation not loading
**Solution**:
1. Check if `loadSimulation()` function is defined
2. Verify API returns `html_content` field
3. Check Network tab for API errors
4. Ensure `#simulation-container` element exists

### Issue: Views not switching
**Solution**:
1. Verify `switchView()` function is globally accessible (`window.switchView`)
2. Check if ViewState is defined
3. Verify HTML elements have correct classes (`.home-landing`, `.course-content`, `.topic-content`)

### Issue: Breadcrumb not appearing
**Solution**:
1. Check if `showBreadcrumb()` is called in `showTopicView()`
2. Verify `.main-content` element exists
3. Check CSS for `#breadcrumb-nav` styles

---

## 📝 Post-Implementation Checklist

After completing all phases:

- [ ] GradStudio.html opens without errors
- [ ] Console shows "✅ GradStudio initialized successfully"
- [ ] Home view displays course cards
- [ ] Clicking a course card switches to course view
- [ ] Sidebar updates with course topics
- [ ] Clicking a topic switches to topic view
- [ ] "Back to Course Outline" button works
- [ ] Deep linking works (`?course=azure&topic=1.1`)
- [ ] Mobile hamburger menu works
- [ ] No JavaScript errors in console
- [ ] Backup of working version created
- [ ] Ready to connect to Cloudflare Workers API

---

**Implementation Date**: _______________  
**Implemented By**: Antigravity (Gemini)  
**Verified By**: Sabareesh  
**Status**: [ ] Complete [ ] In Progress [ ] Not Started

**Notes**:
_________________________________________
_________________________________________
_________________________________________
