
async function verify() {
    try {
        const res = await fetch('https://gradstudio.org', { headers: { 'Cache-Control': 'no-cache' } });
        const html = await res.text();
        const hasGS = html.includes('GRAD STUDIO');
        const modalCount = (html.match(/id="auth-modal"/g) || []).length;
        const hasAuthLogic = html.includes('checkAuthStatus');
        const hasGoogle = html.includes('handleGoogleSignIn');

        console.log(`VERIFY: GS=${hasGS} ModalCount=${modalCount} AuthLogic=${hasAuthLogic} Google=${hasGoogle}`);
    } catch (e) { console.error(e); }
}
verify();
