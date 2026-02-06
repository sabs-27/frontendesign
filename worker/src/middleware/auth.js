import { verifyAccessToken } from '../utils/auth.js';
import { AuthError } from '../utils/constants.js';

export async function authenticateToken(request, env) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error(AuthError.TOKEN_MISSING);
    }

    const token = authHeader.split(' ')[1];
    return await verifyAccessToken(token, env);
}

export async function getUserFromRequest(request, env) {
    try {
        const user = await authenticateToken(request, env);
        return { user, error: null };
    } catch (err) {
        return { user: null, error: err.message };
    }
}
