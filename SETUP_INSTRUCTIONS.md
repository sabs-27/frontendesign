# Setup Instructions - Complete Guide

## ✅ What We've Built

Your project structure is ready! Here's what you have:
```
learning-platform/
├── .github/workflows/        # GitHub Actions (auto-upload)
├── scripts/                  # Upload automation
├── simulations/             # Sample HTML files
├── worker/                  # Cloudflare Worker API
├── package.json            # Dependencies
├── upload-config.json      # Batch upload config
└── README.md              # Documentation
```

---

## 🚀 Next Steps to Deploy

### Step 1: Install Dependencies

Open terminal in VS Code and run:
```bash
npm install
```

This installs: `nanoid`, `node-html-parser`, and `wrangler`

---

### Step 2: Setup Cloudflare Account

1. Go to https://dash.cloudflare.com
2. Sign up (free account)
3. Login to your dashboard

---

### Step 3: Create Cloudflare Services
```bash
cd worker

# Login to Cloudflare
wrangler login

# Create D1 database
wrangler d1 create learning-platform-db
# Copy the database_id that appears

# Create KV namespace
wrangler kv:namespace create KV
# Copy the id that appears

# Create R2 bucket
wrangler r2 bucket create learning-simulations
```

---

### Step 4: Update Configuration

Open `worker/wrangler.toml` and replace:
```toml
database_id = "REPLACE_WITH_YOUR_D1_ID"     # Paste D1 id here
id = "REPLACE_WITH_YOUR_KV_ID"              # Paste KV id here
```

---

### Step 5: Initialize Database
```bash
# Still in worker/ folder

# Apply schema
wrangler d1 execute learning-platform-db --file=schema.sql

# Add sample data
wrangler d1 execute learning-platform-db --file=sample-data.sql

# Verify it worked
wrangler d1 execute learning-platform-db --command="SELECT COUNT(*) FROM simulations"
```

You should see: `40` simulations

---

### Step 6: Deploy Worker API
```bash
# Deploy to production
wrangler deploy

# You'll see output like:
# Published learning-platform-api
# https://learning-platform-api.abc123.workers.dev
```

**Copy that URL!** You'll need it for the frontend.

---

### Step 7: Test API

Open browser and visit:
```
https://your-worker-url.workers.dev/api/courses/aws
```

You should see JSON with AWS course data! 🎉

---

### Step 8: Upload Simulations to R2
```bash
# Go back to root folder
cd ..

# Upload EC2 simulation
npm run upload -- --course aws --section aws-sec-003 --path ./simulations/aws/ec2-basics

# Upload S3 simulation
npm run upload -- --course aws --section aws-sec-004 --path ./simulations/aws/s3-basics

# Upload Cloudflare simulation
npm run upload -- --course aws --section aws-sec-001 --path ./simulations/aws/cloudflare-architecture
```

---

## 🎯 Quick Commands Reference
```bash
# Install dependencies
npm install

# Deploy Worker
cd worker && wrangler deploy

# Upload single section
npm run upload -- --course aws --section aws-sec-003 --path ./simulations/aws/compute

# Batch upload multiple sections
npm run batch-upload

# Local development (test Worker locally)
npm run dev

# Check database
wrangler d1 execute learning-platform-db --command="SELECT * FROM courses"
```

---

## 📁 File Overview

| File | Purpose |
|------|---------|
| `worker/src/index.js` | Main Worker API (8 endpoints) |
| `worker/schema.sql` | Database structure |
| `worker/sample-data.sql` | Initial course data |
| `scripts/upload-simulations.js` | Auto-upload script |
| `simulations/` | Your HTML learning files |

---

## 🐛 Troubleshooting

### Issue: "wrangler command not found"
```bash
npm install -g wrangler
```

### Issue: "Database not found"
Make sure you updated `wrangler.toml` with correct `database_id`

### Issue: Simulations not loading
1. Check R2 bucket name matches in `wrangler.toml`
2. Verify files uploaded: `wrangler r2 object list learning-simulations`

---

## 🎉 Success Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] Cloudflare account created
- [ ] D1 database created and initialized
- [ ] KV namespace created
- [ ] R2 bucket created
- [ ] `wrangler.toml` updated with IDs
- [ ] Worker deployed successfully
- [ ] API returns data when tested
- [ ] Simulations uploaded to R2

---

## 📚 Resources

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [D1 Database Guide](https://developers.cloudflare.com/d1/)
- [R2 Storage Docs](https://developers.cloudflare.com/r2/)
- [Wrangler CLI Reference](https://developers.cloudflare.com/workers/wrangler/)

---

**Status**: Setup Complete ✅  
**Cost**: $0-2/month  
**Scalability**: Unlimited  

Ready to deploy! 🚀
```

5. **Save the file** (Ctrl+S)

---



Project structure:

learning-platform/
├── .github/workflows/
│   └── upload-simulations.yml  ✅
├── scripts/
│   ├── batch-upload.js  ✅
│   └── upload-simulations.js  ✅
├── simulations/
│   └── aws/
│       ├── cloudflare-architecture/
│       │   └── index.html  ✅
│       ├── ec2-basics/
│       │   └── index.html  ✅
│       └── s3-basics/
│           └── index.html  ✅
├── worker/
│   ├── src/
│   │   └── index.js  ✅
│   ├── sample-data.sql  ✅
│   ├── schema.sql  ✅
│   └── wrangler.toml  ✅
├── .gitignore  ✅
├── package.json  ✅
├── README.md  ✅
├── SETUP_INSTRUCTIONS.md  ✅
└── upload-config.json  ✅