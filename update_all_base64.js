import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const files = [
    // Source of Truth for Index: The main development file
    { src: 'index.html', dest: 'worker/src/index_html_base64.js', exportName: 'htmlBase64' },

    // New Pages (from root/legal)
    { src: 'about.html', dest: 'worker/src/about_html_base64.js', exportName: 'aboutHtmlBase64' },
    { src: 'contact.html', dest: 'worker/src/contact_html_base64.js', exportName: 'contactHtmlBase64' },
    { src: 'legal/privacy.html', dest: 'worker/src/privacy_html_base64.js', exportName: 'privacyHtmlBase64' },
    { src: 'legal/terms.html', dest: 'worker/src/terms_html_base64.js', exportName: 'termsHtmlBase64' },
    { src: 'legal/cookies.html', dest: 'worker/src/cookies_html_base64.js', exportName: 'cookiesHtmlBase64' },
    { src: 'legal/cookie-preferences.html', dest: 'worker/src/cookie_preferences_html_base64.js', exportName: 'cookiePreferencesHtmlBase64' }
];

files.forEach(file => {
    try {
        const htmlPath = path.join(__dirname, file.src);
        const jsPath = path.join(__dirname, file.dest);

        if (!fs.existsSync(htmlPath)) {
            console.error(`Skipping missing file: ${htmlPath}`);
            return;
        }

        console.log(`Processing: ${file.src} -> ${file.dest}`);
        const content = fs.readFileSync(htmlPath);
        const base64 = content.toString('base64');
        const jsContent = `export const ${file.exportName} = "${base64}";`;

        fs.writeFileSync(jsPath, jsContent);
        console.log(`Updated ${file.dest}`);
    } catch (error) {
        console.error(`Error processing ${file.src}:`, error);
        // Don't exit process so we try others
    }
});
