# Instructions for Anti-Gravity AI Agent

## Objective
Transform the mobile simulation view into a YouTube-style mobile player layout with two distinct sections: white content area at top and dark metadata area at bottom.

---

## Current State Analysis

**File**: Website.html
**Current Issue**: Mobile simulations display in a dark modal/card format instead of a clean YouTube-style player layout.

**Current Classes to Target**:
- `.mobile-simulation` - Main simulation container
- `.mobile-simulation-frame` - iframe container
- `.mobile-course-detail-header` - Header with back button and title
- `.mobile-dark-screen` - Dark background wrapper

---

## Required Layout Structure

Create a two-section layout for mobile simulation view:

```
┌─────────────────────────────────────┐
│ ← Back    SIMULATION           ×    │ ← Sticky header (purple/dark)
├─────────────────────────────────────┤
│                                     │
│     [INTERACTIVE CONTENT]           │ ← White section
│     Simulation iframe               │   Full viewport width
│     16:9 aspect ratio               │   Scrollable if needed
│                                     │
├─────────────────────────────────────┤
│ 📊 Course Title                     │
│ 12K views • 2 hours ago             │ ← Dark section
│                                     │   (like YouTube)
│ 👍 Like  📤 Share  💾 Save         │   Fixed metadata
│                                     │
│ UP NEXT                             │
│ ┌─────────────────────────────┐    │
│ │ ▶  Next Topic Title         │    │
│ └─────────────────────────────┘    │
│                                     │
├─────────────────────────────────────┤
│ 🏠 Home  ▶ Player  💾 Saved  👤    │ ← Bottom nav
└─────────────────────────────────────┘
```

---

## Step-by-Step Implementation

### STEP 1: Update Mobile Simulation Container CSS

**Location**: Find `.mobile-simulation.mobile-dark-screen` styles (around line 1470-1500)

**Replace with**:
```css
.mobile-simulation.mobile-dark-screen {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100dvh;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    z-index: 10000;
    overflow: hidden;
}
```

**Why**: Creates fullscreen container with white background, not dark modal.

---

### STEP 2: Create Header Section

**Location**: Find `.mobile-course-detail-header` styles

**Update to**:
```css
.mobile-simulation .mobile-course-detail-header {
    position: sticky;
    top: 0;
    z-index: 10001;
    background: #3d4b6b;
    padding: calc(12px + env(safe-area-inset-top)) 16px 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    flex-shrink: 0;
}

.mobile-course-detail-kicker {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.7);
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.mobile-course-detail-title {
    font-size: 16px;
    font-weight: 700;
    color: #ffffff;
}

.mobile-back-btn,
.mobile-course-detail-action {
    width: 36px;
    height: 36px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #ffffff;
    display: grid;
    place-items: center;
}
```

**Why**: Creates YouTube-style header that stays at top.

---

### STEP 3: Create White Content Section

**Add new CSS**:
```css
.mobile-simulation-content-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
}

.mobile-simulation-frame {
    width: 100%;
    aspect-ratio: 16 / 9;
    background: #f3f4f6;
    position: relative;
    flex-shrink: 0;
}

.mobile-simulation-frame iframe {
    width: 100%;
    height: 100%;
    border: none;
    display: block;
    background: #ffffff;
}
```

**Why**: Creates the white top section with proper aspect ratio for content.

---

### STEP 4: Create Dark Metadata Section

**Add new CSS**:
```css
.mobile-simulation-metadata {
    background: linear-gradient(180deg, #1a1d2e 0%, #0f1117 100%);
    color: #ffffff;
    padding: 16px;
    flex-shrink: 0;
}

.mobile-sim-title {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 8px;
    color: #ffffff;
}

.mobile-sim-stats {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.mobile-sim-actions {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
}

.mobile-sim-action-btn {
    flex: 1;
    padding: 10px 16px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 20px;
    color: #ffffff;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.mobile-sim-action-btn:active {
    background: rgba(255, 255, 255, 0.15);
}

.mobile-up-next-section {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.mobile-up-next-title {
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 12px;
}

.mobile-next-item {
    display: flex;
    gap: 12px;
    padding: 12px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    margin-bottom: 8px;
}

.mobile-next-item-thumb {
    width: 60px;
    height: 60px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.1);
    flex-shrink: 0;
    display: grid;
    place-items: center;
    font-size: 24px;
}

.mobile-next-item-info {
    flex: 1;
}

.mobile-next-item-title {
    font-size: 14px;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 4px;
}

.mobile-next-item-meta {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
}
```

**Why**: Creates YouTube-style dark bottom section with metadata.

---

### STEP 5: Update HTML Structure

**Location**: Find the mobile simulation HTML structure (search for `<div class="mobile-simulation`)

**Update structure to**:
```html
<div class="mobile-screen mobile-simulation mobile-dark-screen">
    <!-- Header -->
    <div class="mobile-course-detail-header">
        <button class="mobile-back-btn" onclick="closeMobileSimulation()">
            <i data-lucide="arrow-left" width="20"></i>
        </button>
        <div class="mobile-course-detail-title-wrap">
            <div class="mobile-course-detail-kicker">SIMULATION</div>
            <div class="mobile-course-detail-title">Course Title Here</div>
        </div>
        <button class="mobile-course-detail-action" onclick="closeMobileSimulation()">
            <i data-lucide="x" width="20"></i>
        </button>
    </div>

    <!-- White Content Wrapper -->
    <div class="mobile-simulation-content-wrapper">
        <!-- Simulation Frame -->
        <div class="mobile-simulation-frame">
            <iframe id="mobile-sim-iframe" src="" allow="fullscreen"></iframe>
        </div>

        <!-- Dark Metadata Section -->
        <div class="mobile-simulation-metadata">
            <!-- Title & Stats -->
            <div class="mobile-sim-title" id="mobile-sim-title">Topic Title</div>
            <div class="mobile-sim-stats">
                <span id="mobile-sim-views">12K views</span>
                <span>•</span>
                <span id="mobile-sim-date">2 hours ago</span>
            </div>

            <!-- Action Buttons -->
            <div class="mobile-sim-actions">
                <button class="mobile-sim-action-btn" onclick="handleSimLike()">
                    <i data-lucide="thumbs-up" width="18"></i>
                    <span id="mobile-like-count">2.4K</span>
                </button>
                <button class="mobile-sim-action-btn" onclick="handleSimShare()">
                    <i data-lucide="share-2" width="18"></i>
                    <span>Share</span>
                </button>
                <button class="mobile-sim-action-btn" onclick="handleSimBookmark()">
                    <i data-lucide="bookmark" width="18"></i>
                    <span>Save</span>
                </button>
            </div>

            <!-- Up Next Section -->
            <div class="mobile-up-next-section">
                <div class="mobile-up-next-title">UP NEXT</div>
                <div id="mobile-next-items-container">
                    <!-- Will be populated dynamically -->
                </div>
            </div>
        </div>
    </div>
</div>
```

**Why**: Proper structure separation for two-section layout.

---

### STEP 6: Add JavaScript Functions

**Location**: Add before closing `</script>` tag in main JavaScript section

**Add these functions**:
```javascript
// Populate "Up Next" items
function populateUpNext(currentSimId, courseData) {
    const container = document.getElementById('mobile-next-items-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Get next items from current section
    const allItems = [];
    courseData.sections.forEach(section => {
        section.items.forEach(item => {
            if (item.id !== currentSimId) {
                allItems.push({
                    ...item,
                    sectionTitle: section.title
                });
            }
        });
    });
    
    // Show first 3 items
    allItems.slice(0, 3).forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'mobile-next-item';
        itemEl.onclick = () => openMobileSimulation(item.link, item.name);
        
        itemEl.innerHTML = `
            <div class="mobile-next-item-thumb">▶</div>
            <div class="mobile-next-item-info">
                <div class="mobile-next-item-title">${item.name}</div>
                <div class="mobile-next-item-meta">${item.sectionTitle}</div>
            </div>
        `;
        
        container.appendChild(itemEl);
    });
}

// Handle Like button
function handleSimLike() {
    const btn = event.currentTarget;
    const icon = btn.querySelector('i');
    
    // Toggle like state
    if (btn.classList.contains('liked')) {
        btn.classList.remove('liked');
        icon.style.fill = 'none';
    } else {
        btn.classList.add('liked');
        icon.style.fill = 'currentColor';
    }
    
    // Update count (integrate with your API)
    console.log('Like toggled');
}

// Handle Share button
function handleSimShare() {
    if (navigator.share) {
        navigator.share({
            title: document.getElementById('mobile-sim-title').textContent,
            url: window.location.href
        }).catch(err => console.log('Share cancelled'));
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(window.location.href);
        showToast('Link copied to clipboard');
    }
}

// Handle Bookmark button
function handleSimBookmark() {
    const btn = event.currentTarget;
    
    // Toggle bookmark state
    if (btn.classList.contains('bookmarked')) {
        btn.classList.remove('bookmarked');
        showToast('Removed from bookmarks');
    } else {
        btn.classList.add('bookmarked');
        showToast('Added to bookmarks');
    }
    
    // Integrate with your bookmark API
}

// Update the openMobileSimulation function
function openMobileSimulation(simLink, simTitle, courseData) {
    // Show simulation screen
    const simScreen = document.querySelector('.mobile-simulation');
    simScreen.classList.add('active');
    
    // Update header title
    document.querySelector('.mobile-course-detail-title').textContent = simTitle;
    
    // Load iframe
    const iframe = document.getElementById('mobile-sim-iframe');
    iframe.src = simLink;
    
    // Update metadata
    document.getElementById('mobile-sim-title').textContent = simTitle;
    document.getElementById('mobile-sim-views').textContent = '12K views'; // Get from API
    document.getElementById('mobile-sim-date').textContent = '2 hours ago'; // Get from API
    
    // Populate "Up Next"
    populateUpNext(simLink, courseData);
    
    // Add to history
    history.pushState({ screen: 'simulation' }, '', '?sim=' + simLink);
}
```

**Why**: Adds YouTube-style functionality for likes, shares, and "Up Next" items.

---

### STEP 7: Add Bottom Navigation

**Add CSS**:
```css
.mobile-bottom-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: rgba(15, 17, 23, 0.98);
    backdrop-filter: blur(20px);
    display: flex;
    align-items: center;
    justify-content: space-around;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: env(safe-area-inset-bottom);
    z-index: 9999;
}

.mobile-nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    color: rgba(255, 255, 255, 0.6);
    font-size: 12px;
    font-weight: 600;
    padding: 8px 16px;
    cursor: pointer;
    transition: color 0.2s;
}

.mobile-nav-item.active {
    color: #3b82f6;
}

.mobile-nav-item i {
    width: 24px;
    height: 24px;
}
```

**Why**: Creates persistent bottom navigation like YouTube app.

---

## Testing Checklist

After implementation, verify:

- [ ] Header stays at top when scrolling
- [ ] White content section displays iframe correctly
- [ ] Dark metadata section is visible below content
- [ ] Like/Share/Save buttons work
- [ ] "Up Next" items populate correctly
- [ ] Bottom navigation is always visible
- [ ] Layout works on different screen sizes
- [ ] Safe areas respected on notched devices
- [ ] Smooth scrolling in content area
- [ ] Back button returns to course list

---

## Expected Result

Mobile simulation view will look exactly like YouTube mobile player:
- Clean white content area at top
- Dark metadata section below
- Persistent header and bottom nav
- Professional, polished appearance

---

## Files to Modify

1. **Website.html** - Main file with all CSS and JavaScript
2. No additional files needed - all changes in one file

---

## Integration Notes

- All existing functionality (bookmarks, comments, view tracking) should continue working
- This only changes the visual layout for mobile simulation view
- Desktop view remains unchanged
- Maintains compatibility with existing API calls

---

## Support Resources

If issues arise:
1. Check browser console for JavaScript errors
2. Verify CSS is not being overridden by other styles
3. Test on actual mobile device, not just DevTools
4. Ensure all Lucide icons are loaded properly

---

## Priority: HIGH
This transforms the mobile UX to match industry-standard video player layouts, significantly improving user experience.

---

**End of Instructions for Anti-Gravity AI Agent**
