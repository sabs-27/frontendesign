// Native fetch in Node 18+
async function check() {
    console.log('Fetching https://gradstudio.org...');
    try {
        const res = await fetch('https://gradstudio.org', {
            headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
            }
        });
        const text = await res.text();

        // Look for version log
        const versionMatch = text.match(/console\.log\('Version: (.*?)'\)/);
        if (versionMatch) {
            console.log('FOUND VERSION:', versionMatch[1]);
        } else {
            console.log('NO VERSION STRING FOUND');
        }

        // Look for auth fix indicator
        const authMatch = text.match(/console\.log\('AUTH FIX: (.*?)'\)/);
        if (authMatch) {
            console.log('FOUND AUTH FIX:', authMatch[1]);
        } else {
            console.log('NO AUTH FIX STRING FOUND');
        }

        // Check for duplicate auth modal
        const modals = (text.match(/id="auth-modal"/g) || []).length;
        console.log('Auth Modal Count:', modals);

    } catch (e) {
        console.error('Fetch error:', e);
    }
}

check();
