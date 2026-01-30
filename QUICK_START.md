# Quick Start Guide - API Integration

## ✅ What's Done

The frontend is now fully integrated with the Worker API:
- ✅ API client with retry logic and caching
- ✅ Dynamic course loading with loading states
- ✅ View tracking and like functionality
- ✅ Recent simulations from database
- ✅ Error handling with retry buttons

## 🚀 Next Steps (In Order)

### Step 1: Deploy the Worker
```bash
cd worker
wrangler deploy
```

Copy the URL from the output (e.g., `https://learning-platform-api.YOUR-SUBDOMAIN.workers.dev`)

### Step 2: Update API Configuration

Open `Website.html` and find line ~1556:

```javascript
const API_CONFIG = {
    baseUrl: 'https://learning-platform-api.YOUR-WORKER-URL.workers.dev', // ← CHANGE THIS
    timeout: 10000,
    retryAttempts: 2
};
```

Replace `YOUR-WORKER-URL` with your actual Worker subdomain.

### Step 3: Initialize Database

```bash
# Create tables
wrangler d1 execute DB --file=worker/schema.sql

# Load sample data
wrangler d1 execute DB --file=worker/sample-data.sql
```

### Step 4: Test Locally

Open `Website.html` in your browser and verify:
- Course data loads (you'll see a spinner first)
- Click a simulation → view count increments
- Click the like button → color changes
- Recent topics table shows database content

### Step 5: Deploy Frontend

Upload `Website.html` to your hosting provider.

## 🔧 Configuration Reference

### API Endpoints Used
- `GET /api/courses/:courseId` - Course structure
- `POST /api/views/:simId` - Increment views
- `POST /api/likes/:simId` - Toggle likes
- `GET /api/recent?limit=5` - Recent simulations

### Worker Bindings Required
Check `wrangler.toml` has:
```toml
[[d1_databases]]
binding = "DB"
database_name = "learning-platform"
database_id = "your-database-id"

[[kv_namespaces]]
binding = "KV"
id = "your-kv-id"

[[r2_buckets]]
binding = "R2"
bucket_name = "simulations"
```

## 🐛 Troubleshooting

**Problem:** "Failed to load course content"
- Check Worker is deployed: `wrangler deployments list`
- Verify API URL in `API_CONFIG.baseUrl`
- Check browser console for errors

**Problem:** View counts don't update
- Verify KV namespace is bound
- Check `data-sim-id` exists on chapter items
- View Worker logs: `wrangler tail`

**Problem:** CORS errors
- Worker already has CORS headers
- Check Worker is deployed to correct subdomain

## 📝 Files Modified

- `Website.html` - Added API client, updated data loading
- All changes are backward compatible
- No database changes needed

## 🎯 What Changed

**Before:**
```javascript
const awsData = [/* hardcoded array */];
renderCourseView(awsData, ...);
```

**After:**
```javascript
const courseData = await api.getCourse('aws');
renderCourseView(courseData, ...);
```

## 📊 Expected Behavior

1. **Page Load:** Shows loading spinner → Loads course data from API
2. **Click Simulation:** Opens iframe → Increments view count → Updates counter
3. **Click Like:** Toggles like state → Changes button color
4. **Recent Topics:** Populated from database (top 5)

---

**Ready to deploy!** Just update the API URL and you're good to go. 🚀
