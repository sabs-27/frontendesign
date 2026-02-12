const fs = require('fs');
const c = fs.readFileSync('C:/Users/sabar/OneDrive/Desktop/My Website - Copy/LearningPlatform/index.html', 'utf8').split('\n');
c.forEach((l, i) => {
  if (/Sign in|Sign up|openAuth|auth-modal|authModal/.test(l)) {
    console.log((i + 1) + ': ' + l.trim());
  }
});
