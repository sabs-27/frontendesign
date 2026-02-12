const fs = require('fs');
const src = 'LearningPlatform/index_restored.html';
const dst = 'LearningPlatform/index.html';
const content = fs.readFileSync(src, 'utf8');
fs.writeFileSync(dst, content, 'utf8');
console.log('Restored index.html from git. Lines:', content.split('\n').length);
