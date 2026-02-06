/**
 * CLOUDFLARE WORKER - LEARNING PLATFORM API
 * Main entry point for all API requests
 */
import { htmlBase64 } from './index_html_base64.js';
import { generateTokens, verifyRefreshToken, createRefreshCookie, clearRefreshCookie } from './utils/auth.js';
import { authenticateToken, getUserFromRequest } from './middleware/auth.js';
import { requireRole } from './middleware/authorize.js';
import { AuthError } from './utils/constants.js';
import { rateLimit } from './middleware/rateLimit.js';
import { trackFailedLogin, recordLoginFailure, resetLoginFailures } from './utils/rateLimiter.js';
import { validateBody } from './middleware/validateBody.js';
import { sanitizeHtml, sanitizeForSQL } from './utils/sanitizer.js';
import { handleCors, getCorsHeaders } from './middleware/cors.js';
import { addSecurityHeaders } from './middleware/securityHeaders.js';
import { sanitizeFilename, validateFileExtension, validateMimeType } from './utils/fileSecurity.js';
import { scanHtmlFile, addSecurityWrapper } from './utils/htmlScanner.js';
import { handleError, createRequestId } from './utils/errorHandler.js';
import { withErrorHandling } from './middleware/errorWrapper.js';
import { checkBotProtection, checkHoneypot } from './middleware/botProtection.js';
import { logSecurityEvent } from './utils/securityLogger.js';
import {
    handleGetMetricsOverview,
    handleGetMetricsAuth,
    handleGetMetricsThreats,
    handleGetMetricsContent,
    handleGetMetricsUsers,
    handleUnblockIp,
    handleUnlockAccount,
    handleSetupSecurityTable
} from './handlers/adminMetrics.js';
import {
    handleTrackView,
    handleTrackDuration,
    handleTrackShare,
    handleReportContent
} from './handlers/analytics.js';
import {
    handleGetAnalyticsOverview,
    handleGetContentAnalytics,
    handleGetContentDeepDive,
    handleGetPlatformTrends,
    handleGetReports,
    handleResolveReport
} from './handlers/adminAnalytics.js';

function getClientIp(request) {
    return request.headers.get('CF-Connecting-IP') || 'unknown';
}

function jsonResponse(data, status = 200, corsHeaders = {}) {
    const res = new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
        }
    });
    return addSecurityHeaders(res);
}

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;

        const corsHeaders = getCorsHeaders(request, env);

        // Health Check - EXPLICITLY ADDED
        if (path === '/api/health') {
            return jsonResponse({ status: 'ok', version: '1.0.0', environment: env.ENVIRONMENT || 'production' }, 200, corsHeaders);
        }

        // CORS Preflight
        if (request.method === 'OPTIONS') {
            return handleCors(request, env);
        }

        try {
            // Fallback for everything else for now
            return jsonResponse({ message: "Worker Alive" }, 200, corsHeaders);

        } catch (error) {
            console.error('Worker error:', error);
            return jsonResponse(
                { error: 'Internal server error', message: error.message },
                500,
                corsHeaders
            );
        }
    }
};
