const fs = require('fs');

const grad = fs.readFileSync('backups/gradstudio-snapshots/gradstudio_org_index_snapshot_v2.html', 'utf8');
const curr = fs.readFileSync('LearningPlatform/index.html', 'utf8');

const patterns = [
  'chapter-sidebar', 'chapter-item', 'chapter-badge', 'chapter-title',
  'chapter-section-header', 'chapter-search', 'viewer-screen',
  'course-container', 'course-header', 'content-frame', 'welcome-content',
  'course-title', 'course-logo'
];

const gradLines = grad.split('\n');
const currLines = curr.split('\n');

console.log('=== GRADSTUDIO CSS BLOCKS ===');
for (const pat of patterns) {
  const matches = [];
  gradLines.forEach((line, i) => {
    if (line.includes(pat) && (line.trim().startsWith('.') || line.trim().startsWith('#') || line.includes('body['))) {
      matches.push(i + 1);
    }
  });
  if (matches.length > 0) console.log(`${pat}: lines ${matches.slice(0, 8).join(', ')}`);
}

console.log('\n=== CURRENT INDEX.HTML CSS BLOCKS ===');
for (const pat of patterns) {
  const matches = [];
  currLines.forEach((line, i) => {
    if (line.includes(pat) && (line.trim().startsWith('.') || line.trim().startsWith('#') || line.includes('body['))) {
      matches.push(i + 1);
    }
  });
  if (matches.length > 0) console.log(`${pat}: lines ${matches.slice(0, 8).join(', ')}`);
}
