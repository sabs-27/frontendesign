const fs = require('fs');
const o = fs.readFileSync('LearningPlatform/index_original.html', 'utf8');
console.log('Lines:', o.split('\n').length);

// Verify key elements exist
const targets = ['id="main-content"', 'id="sidebar-content"', 'id="course-container"', 'id="content-frame"', 'id="welcome-content"', 'class="docs-nav"'];
for (const t of targets) {
  console.log(t, o.includes(t) ? 'FOUND' : 'MISSING');
}
