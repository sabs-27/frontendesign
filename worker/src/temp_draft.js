async function handleAdminUpdateUserRole(targetUserId, data, adminUser, env, corsHeaders) {
    const { role } = data;
    if (!role || !['admin', 'user'].includes(role)) {
        return jsonResponse({ error: { code: 'INVALID_ROLE', message: 'Role must be admin or user' } }, 400, corsHeaders);
    }

    // Prevent editing self
    if (targetUserId === adminUser.userId) {
        return jsonResponse({ error: { code: 'SELF_DEMOTION_DENIED', message: 'Cannot change your own role' } }, 403, corsHeaders);
    }

    // Prevent demoting last admin
    if (role === 'user') {
        const adminCount = await env.DB.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").first();
        // Assuming we add a role column. Wait, users table schema?
        // Current schema: id, email, password_hash, display_name, is_active.
        // Need to ADD role column to users table first!
    }
}
