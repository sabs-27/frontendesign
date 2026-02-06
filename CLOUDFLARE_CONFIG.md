# Cloudflare Dashboard Configuration

Step-by-step instructions to configure platform-level protections.

## 1. Rate Limiting Rules (WAF)
Go to **Security > WAF > Rate Limiting**.

### Rule 1: Global API Limit
- **Name**: `API Global Limit`
- **If Request matches**:
  - URL Path starts with `/api/`
- **Rate Limit**:
  - Requests: `100`
  - Period: `10 seconds`
  - Group by: `IP Address`
- **Action**: `Block` for `60 seconds` (Response: 429)

### Rule 2: Login Protection
- **Name**: `Login Limit`
- **If Request matches**:
  - URL Path equals `/api/auth/login`
  - Method equals `POST`
- **Rate Limit**:
  - Requests: `10`
  - Period: `1 minute`
  - Group by: `IP Address`
- **Action**: `Block` for `60 seconds`

### Rule 3: Registration Protection
- **Name**: `Register Limit`
- **If Request matches**:
  - URL Path equals `/api/auth/register`
  - Method equals `POST`
- **Rate Limit**:
  - Requests: `5`
  - Period: `1 minute`
  - Group by: `IP Address`
- **Action**: `Block` for `60 seconds`

## 2. Bot Fight Mode
Go to **Security > Bots**.
- Enable **Bot Fight Mode**.
- Checks for known bot patterns and challenges them.

## 3. Redirects (Optional)
Go to **Rules > Redirect Rules**.
- Create a rule to redirect `http://` to `https://` if not already handled.
