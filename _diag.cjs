const fs = require('fs');
const c = fs.readFileSync('LearningPlatform/index.html', 'utf8');
const lines = c.split('\n');

const targets = [
  'id="main-content"',
  'id="main-sidebar"',
  'id="sidebar-content"',
  'id="course-container"',
  'class="viewer-screen"',
  'class="chapter-sidebar"',
  'id="content-frame"',
  'id="welcome-content"',
  'class="docs-sidebar"',
  'class="docs-nav"',
  'greeting-header',
  'innerHTML',
  'getElementById',
  'course-container',
  'viewer-screen'
];

for (const t of targets) {
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(t)) found.push(i + 1);
  }
  console.log(`${t}: lines [${found.slice(0, 10).join(', ')}]${found.length > 10 ? ` (+${found.length - 10} more)` : ''}`);
}

// Check for unclosed style/script tags
let styleOpen = 0, styleClose = 0, scriptOpen = 0, scriptClose = 0;
for (const line of lines) {
  if (line.includes('<style')) styleOpen++;
  if (line.includes('</style>')) styleClose++;
  if (line.includes('<script')) scriptOpen++;
  if (line.includes('</script>')) scriptClose++;
}
console.log(`\nstyle tags: ${styleOpen} open, ${styleClose} close`);
console.log(`script tags: ${scriptOpen} open, ${scriptClose} close`);
console.log(`Total lines: ${lines.length}`);
