console.log('admin-drag system booted');

const API_BASE = 'https://learning-platform-api.sabareeshrao.workers.dev';
let draggedElement = null;
let allCoursesData = [];
let deletedCourses = [];
let collapsedCategories = new Set();
let viewingRecycleBin = false;

// Wait for DOM and sidebar to be ready
document.addEventListener('DOMContentLoaded', function () {
    // Capture course data from global scope if available
    setTimeout(function () {
        if (window.allCourses) {
            allCoursesData = window.allCourses;
            console.log('Captured', allCoursesData.length, 'courses from global scope');
        }

        // Load deleted courses
        loadDeletedCourses();
    }, 100);

    // Use MutationObserver to detect when sidebar content is rendered
    const observer = new MutationObserver(function () {
        const courseItems = document.querySelectorAll('.course-item');
        if (courseItems.length > 0) {
            console.log('Found', courseItems.length, 'course items - wiring handlers');
            wireupDragHandlers();
            wireupCollapseHandlers();
            wireupRecycleBinUI();
            observer.disconnect();
        }
    });

    const sidebarContent = document.getElementById('sidebar-content');
    if (sidebarContent) {
        observer.observe(sidebarContent, { childList: true, subtree: true });
    }
});

async function loadDeletedCourses() {
    try {
        const res = await fetch(API_BASE + '/api/admin/courses/deleted');
        const data = await res.json();
        deletedCourses = data.courses || [];
        console.log('Loaded', deletedCourses.length, 'deleted courses');

        // Update badge if recycle bin UI exists
        updateRecycleBinBadge();
    } catch (error) {
        console.error('Failed to load deleted courses:', error);
        deletedCourses = [];
    }
}

function updateRecycleBinBadge() {
    const badge = document.querySelector('.recycle-bin-badge');
    if (badge) {
        if (deletedCourses.length > 0) {
            badge.textContent = deletedCourses.length;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

function wireupRecycleBinUI() {
    // Find or create recycle bin entry in sidebar
    const sidebarContent = document.getElementById('sidebar-content');
    if (!sidebarContent) return;

    // Check if recycle bin entry already exists
    let recycleBinEntry = sidebarContent.querySelector('.recycle-bin-entry');

    if (!recycleBinEntry) {
        // Create recycle bin entry
        recycleBinEntry = document.createElement('div');
        recycleBinEntry.className = 'recycle-bin-entry';
        recycleBinEntry.style.marginTop = '20px';
        recycleBinEntry.style.paddingTop = '16px';
        recycleBinEntry.style.borderTop = '1px solid #e2e8f0';

        recycleBinEntry.innerHTML = `
            <div class="course-item" style="cursor: pointer;">
                <i class="fas fa-trash-restore"></i>
                <span>Recycle Bin</span>
                <span class="recycle-bin-badge count" style="background: #ef4444; color: white; display: none;"></span>
            </div>
        `;

        sidebarContent.appendChild(recycleBinEntry);
    }

    // Update badge
    updateRecycleBinBadge();

    // Add click handler
    const recycleBinItem = recycleBinEntry.querySelector('.course-item');
    recycleBinItem.addEventListener('click', function () {
        viewRecycleBin();
    });

    console.log('Recycle Bin UI wired');
}

function viewRecycleBin() {
    viewingRecycleBin = true;
    console.log('Viewing Recycle Bin');

    // Update main title
    const mainTitle = document.getElementById('main-title');
    if (mainTitle) {
        mainTitle.innerHTML = '<i class="fas fa-trash-restore"></i> Recycle Bin';
    }

    // Clear header actions
    const headerActions = document.getElementById('header-actions');
    if (headerActions) {
        headerActions.innerHTML = '';
    }

    // Render recycle bin content
    renderRecycleBin();
}

function renderRecycleBin() {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;

    if (deletedCourses.length === 0) {
        mainContent.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon"><i class="fas fa-trash" style="font-size:24px;"></i></div>
                <h3>Recycle Bin is Empty</h3>
                <p>Deleted courses will appear here and can be restored.</p>
            </div>
        `;
        return;
    }

    let html = '';
    deletedCourses.forEach(function (course) {
        const categoryName = course.category === 'role' ? 'Role Based' : 'Skill Based';
        const deletedDate = new Date(course.deleted_at);
        const timeAgo = getTimeAgo(deletedDate);

        html += `
            <div class="section-card">
                <div class="section-header">
                    <div class="section-title">
                        <i class="${course.icon_class || 'fas fa-book'}"></i> ${escapeHtml(course.title)}
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-sm" onclick="restoreCourse('${course.id}', '${escapeHtml(course.title)}')" title="Restore">
                            <i class="fas fa-undo"></i> Restore
                        </button>
                        <button class="btn btn-sm" style="background: #ef4444; color: white; border-color: #ef4444;" 
                                onclick="permanentDeleteCourse('${course.id}', '${escapeHtml(course.title)}')" title="Delete Forever">
                            <i class="fas fa-trash"></i> Delete Forever
                        </button>
                    </div>
                </div>
                <div class="section-content">
                    <p style="color: #64748b; font-size: 13px;"><strong>Category:</strong> ${categoryName}</p>
                    <p style="color: #64748b; font-size: 13px; margin-top: 4px;"><strong>Deleted:</strong> ${timeAgo}</p>
                </div>
            </div>
        `;
    });

    mainContent.innerHTML = html;
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval + ' year' + (interval > 1 ? 's' : '') + ' ago';
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval + ' month' + (interval > 1 ? 's' : '') + ' ago';
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval + ' day' + (interval > 1 ? 's' : '') + ' ago';
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval + ' hour' + (interval > 1 ? 's' : '') + ' ago';
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval + ' minute' + (interval > 1 ? 's' : '') + ' ago';
    return 'just now';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions global so onclick handlers can access them
window.restoreCourse = async function (id, title) {
    if (!confirm('Restore "' + title + '"?')) return;

    console.log('Restoring course:', id);

    try {
        const res = await fetch(API_BASE + '/api/admin/courses/' + id + '/restore', {
            method: 'POST'
        });

        if (res.ok) {
            const result = await res.json();
            console.log('✅ Course restored:', result.message || 'Success');
            alert(result.message || 'Course restored!');

            // Reload deleted courses
            await loadDeletedCourses();

            // Reload main data if available
            if (window.loadData) {
                await window.loadData();
            }

            // Re-render recycle bin
            renderRecycleBin();
        } else {
            const error = await res.json();
            throw new Error(error.error || 'Failed to restore');
        }
    } catch (error) {
        console.error('❌ Restore failed:', error);
        alert('Failed to restore: ' + error.message);
    }
};

window.permanentDeleteCourse = async function (id, title) {
    if (!confirm('PERMANENTLY delete "' + title + '"?\n\nThis action CANNOT be undone!')) return;

    console.log('Permanently deleting course:', id);

    try {
        const res = await fetch(API_BASE + '/api/admin/courses/' + id + '/permanent', {
            method: 'DELETE'
        });

        if (res.ok) {
            const result = await res.json();
            console.log('✅ Course permanently deleted:', result.message || 'Success');
            alert(result.message || 'Course permanently deleted');

            // Reload deleted courses
            await loadDeletedCourses();

            // Re-render recycle bin
            renderRecycleBin();
        } else {
            const error = await res.json();
            throw new Error(error.error || 'Failed to delete');
        }
    } catch (error) {
        console.error('❌ Permanent delete failed:', error);
        alert('Failed to delete: ' + error.message);
    }
};

function getCourseIdFromElement(element) {
    if (element.dataset.courseId) {
        return element.dataset.courseId;
    }
    const onclick = element.getAttribute('onclick');
    if (onclick) {
        const match = onclick.match(/selectCourse\('([^']+)'\)/);
        if (match) return match[1];
    }
    return null;
}

function getCategoryFromList(courseList) {
    const categorySection = courseList.closest('.category-section');
    if (categorySection) {
        const categoryTitle = categorySection.querySelector('.category-title');
        if (categoryTitle) {
            const text = categoryTitle.textContent.trim();
            if (text.includes('Role')) return 'role';
            if (text.includes('Skill')) return 'skill';
        }
    }
    return 'skill';
}

function getCategoryId(categorySection) {
    const categoryTitle = categorySection.querySelector('.category-title');
    if (categoryTitle) {
        const text = categoryTitle.textContent.trim();
        if (text.includes('Role')) return 'role';
        if (text.includes('Skill')) return 'skill';
    }
    return null;
}

function wireupCollapseHandlers() {
    const categorySections = document.querySelectorAll('.category-section');

    categorySections.forEach(function (section) {
        const categoryHeader = section.querySelector('.category-header');
        const courseList = section.querySelector('.course-list');
        const categoryId = getCategoryId(section);

        if (!categoryHeader || !courseList || !categoryId) return;

        let collapseIndicator = categoryHeader.querySelector('.collapse-indicator');
        if (!collapseIndicator) {
            collapseIndicator = document.createElement('span');
            collapseIndicator.className = 'collapse-indicator';
            collapseIndicator.style.cursor = 'pointer';
            collapseIndicator.style.marginRight = '8px';
            collapseIndicator.style.fontSize = '12px';
            collapseIndicator.style.transition = 'transform 0.2s';
            collapseIndicator.innerHTML = '▼';

            categoryHeader.insertBefore(collapseIndicator, categoryHeader.firstChild);
        }

        if (collapsedCategories.has(categoryId)) {
            courseList.style.display = 'none';
            collapseIndicator.style.transform = 'rotate(-90deg)';
            collapseIndicator.innerHTML = '▶';
        }

        categoryHeader.style.cursor = 'pointer';
        categoryHeader.style.userSelect = 'none';

        categoryHeader.addEventListener('click', function (e) {
            if (e.target.closest('.category-actions')) {
                return;
            }

            // Exit recycle bin view when clicking category
            if (viewingRecycleBin) {
                viewingRecycleBin = false;
                console.log('Exited Recycle Bin view');
            }

            toggleCategory(categoryId, courseList, collapseIndicator);
        });
    });

    console.log('Collapse handlers attached to', categorySections.length, 'categories');
}

function toggleCategory(categoryId, courseList, indicator) {
    if (collapsedCategories.has(categoryId)) {
        collapsedCategories.delete(categoryId);
        courseList.style.display = '';
        indicator.style.transform = 'rotate(0deg)';
        indicator.innerHTML = '▼';
        console.log('Expanded category:', categoryId);
    } else {
        collapsedCategories.add(categoryId);
        courseList.style.display = 'none';
        indicator.style.transform = 'rotate(-90deg)';
        indicator.innerHTML = '▶';
        console.log('Collapsed category:', categoryId);
    }
}

function wireupDragHandlers() {
    const courseItems = document.querySelectorAll('.course-item');

    courseItems.forEach(function (item) {
        const courseId = getCourseIdFromElement(item);
        if (courseId) {
            item.setAttribute('data-course-id', courseId);
            const courseData = allCoursesData.find(function (c) { return c.id === courseId; });
            if (courseData) {
                item.setAttribute('data-category', courseData.category || 'skill');
            }
        }

        item.setAttribute('draggable', 'true');

        item.addEventListener('dragstart', function (e) {
            draggedElement = this;
            this.style.opacity = '0.5';
            const id = this.dataset.courseId;
            console.log('dragstart:', id);
        });

        item.addEventListener('dragover', function (e) {
            e.preventDefault();

            if (!draggedElement) return;
            if (this === draggedElement) return;

            const rect = this.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;
            const insertBefore = e.clientY < midpoint;

            document.querySelectorAll('.drop-indicator').forEach(function (el) {
                el.remove();
            });

            const indicator = document.createElement('div');
            indicator.className = 'drop-indicator';
            indicator.style.height = '2px';
            indicator.style.background = '#3b82f6';
            indicator.style.margin = '2px 0';

            if (insertBefore) {
                this.parentNode.insertBefore(indicator, this);
            } else {
                this.parentNode.insertBefore(indicator, this.nextSibling);
            }
        });

        item.addEventListener('drop', function (e) {
            e.preventDefault();
            e.stopPropagation();

            if (!draggedElement) return;
            if (this === draggedElement) return;

            const draggedParent = draggedElement.closest('.course-list');
            const targetParent = this.closest('.course-list');
            const isCrossCategory = draggedParent !== targetParent;

            const rect = this.getBoundingClientRect();
            const insertBefore = e.clientY < rect.top + rect.height / 2;

            if (insertBefore) {
                this.parentNode.insertBefore(draggedElement, this);
            } else {
                this.parentNode.insertBefore(draggedElement, this.nextSibling);
            }

            const draggedId = draggedElement.dataset.courseId;

            if (isCrossCategory) {
                const targetCategory = getCategoryFromList(targetParent);
                console.log('Cross-category move:', draggedId, 'to', targetCategory);
                draggedElement.setAttribute('data-category', targetCategory);
                persistCrossCategory(draggedParent, targetParent);
            } else {
                console.log('Same-category reorder:', draggedId);
                persistCourseOrder(targetParent);
            }

            document.querySelectorAll('.drop-indicator').forEach(function (el) {
                el.remove();
            });
        });

        item.addEventListener('dragend', function (e) {
            this.style.opacity = '1';
            document.querySelectorAll('.drop-indicator').forEach(function (el) {
                el.remove();
            });
            draggedElement = null;
        });
    });

    console.log('Drag handlers attached to', courseItems.length, 'items');
}

async function persistCourseOrder(courseList) {
    const courseItems = courseList.querySelectorAll('.course-item[data-course-id]');
    const category = getCategoryFromList(courseList);

    console.log('Persisting order for category:', category);

    const updates = [];
    courseItems.forEach(function (item, index) {
        const courseId = item.dataset.courseId;
        const courseData = allCoursesData.find(function (c) { return c.id === courseId; });

        if (courseData) {
            updates.push({
                id: courseId,
                title: courseData.title,
                icon_class: courseData.icon_class,
                category: item.dataset.category || category,
                display_order: index + 1
            });
        }
    });

    try {
        for (let i = 0; i < updates.length; i++) {
            const update = updates[i];
            const res = await fetch(API_BASE + '/api/admin/courses', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(update)
            });

            if (!res.ok) {
                throw new Error('Failed to update course ' + update.id);
            }
        }

        console.log('✅ Order persisted successfully');
    } catch (error) {
        console.error('❌ Failed to persist order:', error);
        alert('Failed to save order: ' + error.message + '\n\nReloading page...');

        if (window.loadData) {
            window.loadData();
        } else {
            location.reload();
        }
    }
}

async function persistCrossCategory(sourceList, targetList) {
    const sourceCategory = getCategoryFromList(sourceList);
    const targetCategory = getCategoryFromList(targetList);

    const allUpdates = [];

    const sourceItems = sourceList.querySelectorAll('.course-item[data-course-id]');
    sourceItems.forEach(function (item, index) {
        const courseId = item.dataset.courseId;
        const courseData = allCoursesData.find(function (c) { return c.id === courseId; });

        if (courseData) {
            allUpdates.push({
                id: courseId,
                title: courseData.title,
                icon_class: courseData.icon_class,
                category: sourceCategory,
                display_order: index + 1
            });
        }
    });

    const targetItems = targetList.querySelectorAll('.course-item[data-course-id]');
    targetItems.forEach(function (item, index) {
        const courseId = item.dataset.courseId;
        const courseData = allCoursesData.find(function (c) { return c.id === courseId; });

        if (courseData) {
            allUpdates.push({
                id: courseId,
                title: courseData.title,
                icon_class: courseData.icon_class,
                category: targetCategory,
                display_order: index + 1
            });
        }
    });

    try {
        for (let i = 0; i < allUpdates.length; i++) {
            const update = allUpdates[i];
            const res = await fetch(API_BASE + '/api/admin/courses', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(update)
            });

            if (!res.ok) {
                throw new Error('Failed to update course ' + update.id);
            }
        }

        console.log('✅ Cross-category move persisted successfully');
    } catch (error) {
        console.error('❌ Failed to persist cross-category move:', error);
        alert('Failed to save changes: ' + error.message + '\n\nReloading page...');

        if (window.loadData) {
            window.loadData();
        } else {
            location.reload();
        }
    }
}
