const fs = require('fs');
const grad = fs.readFileSync('backups/gradstudio-snapshots/gradstudio_org_index_snapshot_v2.html', 'utf8');
const curr = fs.readFileSync('LearningPlatform/index.html', 'utf8');

const gLines = grad.split('\n');
const cLines = curr.split('\n');

console.log('Grad lines:', gLines.length, 'Current lines:', cLines.length);

let diffs = 0;
const maxShow = 30;
for (let i = 0; i < Math.max(gLines.length, cLines.length); i++) {
  if (gLines[i] !== cLines[i]) {
    diffs++;
    if (diffs <= maxShow) {
      console.log(`Line ${i+1}:`);
      console.log(`  GRAD: ${(gLines[i]||'').substring(0, 120)}`);
      console.log(`  CURR: ${(cLines[i]||'').substring(0, 120)}`);
    }
  }
}
console.log('Total different lines:', diffs);
