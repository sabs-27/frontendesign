const fs = require('fs');
const grad = fs.readFileSync('backups/gradstudio-snapshots/gradstudio_org_index_snapshot_v2.html', 'utf8');
const lines = grad.split('\n');

// Find sidebar HTML
lines.forEach((l, i) => {
  if (l.includes('class="sidebar"') || l.includes('id="sidebar"') || l.includes('class="sidebar ')) {
    console.log(`Sidebar HTML at line ${i+1}: ${l.trim().substring(0,100)}`);
  }
});

// Find course-container HTML
lines.forEach((l, i) => {
  if (l.includes('class="course-container"') || l.includes('id="course-container"')) {
    console.log(`Course container at line ${i+1}: ${l.trim().substring(0,100)}`);
  }
});

// Find content-frame / viewer-screen HTML
lines.forEach((l, i) => {
  if (l.includes('id="content-frame"') || l.includes('class="viewer-screen"')) {
    console.log(`Content frame at line ${i+1}: ${l.trim().substring(0,100)}`);
  }
});

// Find sidebar-item HTML
let count = 0;
lines.forEach((l, i) => {
  if (l.includes('sidebar-item') && l.includes('<') && count < 5) {
    console.log(`Sidebar item at line ${i+1}: ${l.trim().substring(0,120)}`);
    count++;
  }
});
