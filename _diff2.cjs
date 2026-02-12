const fs = require('fs');
const grad = fs.readFileSync('backups/gradstudio-snapshots/gradstudio_org_index_snapshot_v2.html','utf8').split('\n');
const curr = fs.readFileSync('LearningPlatform/index.html','utf8').split('\n');
console.log('Grad lines:', grad.length, 'Current lines:', curr.length);

// Find lines in current that are NOT in grad
const gradSet = new Set(grad.map(l => l.trim()));
const extra = [];
for (let i = 0; i < curr.length; i++) {
    if (!gradSet.has(curr[i].trim()) && curr[i].trim().length > 5) {
        extra.push({ line: i+1, text: curr[i].trim().substring(0, 120) });
    }
}
console.log('Extra lines in current (not in grad):', extra.length);
extra.slice(0, 50).forEach(e => console.log(`  ${e.line}: ${e.text}`));
console.log('...');
extra.slice(-20).forEach(e => console.log(`  ${e.line}: ${e.text}`));
