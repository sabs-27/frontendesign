const fs = require('fs');
const html = fs.readFileSync('LearningPlatform/index.html', 'utf8');
const lines = html.split('\n');
lines.forEach((line, i) => {
  if (line.includes('learning-platform-api') || line.includes('API_BASE') || line.includes('apiBase') || line.includes('api_base')) {
    console.log(`${i+1}: ${line.trim().substring(0, 200)}`);
  }
});
