
try {
    const res = await fetch('https://gradstudio.org');
    const text = await res.text();
    if (text.includes('v2.1-CLAUDE-FIX')) {
        console.log('SUCCESS: Found version string!');
    } else {
        console.log('FAILURE: Version string NOT found.');
        const titleMatch = text.match(/<title>(.*?)<\/title>/);
        console.log('Title:', titleMatch ? titleMatch[1] : 'No title found');
    }
} catch (error) {
    console.error('Error fetching site:', error);
}
