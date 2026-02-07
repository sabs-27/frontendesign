
# Debugging Report: Session Persistence Issue

## Summary
The user reported a bug where the application persisted the last viewed course/topic even after closing the browser tab or restarting the browser, preventing a "fresh start" experience. Despite multiple attempts to fix this by modifying `localStorage` and `sessionStorage` logic in `index.html`, the issue persisted.

## Root Cause Analysis
Upon deep investigation of the Cloudflare Worker code, a critical issue was identified:
- The worker was serving `index.html` from a **hardcoded base64 string** stored in `worker/src/index_html_base64.js`.
- This file was **not** automatically updated when `index.html` was modified on the filesystem.
- Consequently, all previous deployments were serving an **old version** of `index.html` that still contained the `localStorage` logic, ignoring all recent fixes.

## Attempts & Fixes
1.  **Attempt 1:** Switched storage mechanism from `localStorage` to `sessionStorage` in `index.html`.
    *   *Result:* Failed because the change was not propagated to the worker.
2.  **Attempt 2:** Removed all storage logic entirely from `index.html` to rely solely on URL parameters.
    *   *Result:* Failed initially for the same reason—the worker was still serving the old HTML.
3.  **Final Fix:**
    *   Identified the `worker/src/index_html_base64.js` file as the source of truth for the served HTML.
    *   Created a script (`update_base64.py`) to read the latest `index.html`, encode it to base64, and update the worker file.
    *   Executed the script and redeployed the worker.
    *   **Outcome:** The worker is now serving the latest `index.html` which has **zero** persistence logic. Opening the base URL will now always result in a fresh start.

## Bug Details for Future AI/Devs
- **Bug:** "Stale HTML Served by Worker"
- **Location:** `worker/src/index.js` imports `htmlBase64` from `worker/src/index_html_base64.js`.
- **Mechanism:** The worker serves this static string instead of reading from the filesystem or KV at runtime.
- **Resolution:** Any change to `index.html` **MUST** be followed by updating `worker/src/index_html_base64.js` with the new base64 content (`python update_base64.py`) before running `npx wrangler deploy`.

## Attached Files
A zip bundle (`debug_bundle.zip`) has been created at the root of the project containing:
- `worker/src/` (The worker source code including the updated base64 file)
- `worker/wrangler.toml` (if present)
- `update_base64.py` (The script to sync HTML to Worker)
