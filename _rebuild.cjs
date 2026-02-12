const fs = require('fs');
const html = fs.readFileSync('LearningPlatform/index.html', 'utf8');
const b64 = Buffer.from(html, 'utf8').toString('base64');
fs.writeFileSync('LearningPlatform/worker/src/index_html_base64.js', `export const htmlBase64 = "${b64}";\n`);
console.log('Base64 rebuilt. HTML lines:', html.split('\n').length);
