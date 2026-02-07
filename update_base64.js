import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

try {
    const htmlPath = path.join(__dirname, 'index.html');
    const jsPath = path.join(__dirname, 'worker/src/index_html_base64.js');

    console.log(`Reading from: ${htmlPath}`);
    const content = fs.readFileSync(htmlPath);
    const base64 = content.toString('base64');

    const jsContent = `export const htmlBase64 = "${base64}";`;

    console.log(`Writing to: ${jsPath}`);
    fs.writeFileSync(jsPath, jsContent);
    console.log('Successfully updated index_html_base64.js');
} catch (error) {
    console.error('Error updating base64:', error);
    process.exit(1);
}
