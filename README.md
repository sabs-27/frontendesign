# Learning Platform - Cloudflare Native

A fully automated, scalable learning platform built on Cloudflare's edge infrastructure.

## 🚀 Features

- **Serverless Architecture** - Runs on Cloudflare Workers (300+ edge locations)
- **D1 Database** - SQLite at the edge for metadata
- **R2 Storage** - Unlimited simulations storage (zero egress fees)
- **KV Caching** - Lightning-fast performance with automatic cache
- **Automated Uploads** - Zero manual database work
- **Real-time Analytics** - View counts and like tracking
- **Full-text Search** - Instant simulation discovery

## 📊 Architecture
```
Frontend (HTML/CSS/JS) → Cloudflare Pages
         ↓
    API Layer → Cloudflare Workers
         ↓
Database → D1 (metadata) + KV (cache) + R2 (files)
```

## 💰 Cost

**$0-$10/month** for 100,000+ simulations

- Cloudflare Pages: Free
- Workers: Free (100k requests/day)
- D1: Free (10GB database)
- KV: Free (1GB storage)
- R2: ~$1-2/month (storage only, no bandwidth charges)

## 🛠️ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Cloudflare Services
```bash
cd worker
wrangler login
wrangler d1 create learning-platform-db
wrangler kv:namespace create KV
wrangler r2 bucket create learning-simulations
```

### 3. Deploy
```bash
wrangler deploy
```

## 📁 Project Structure
```
learning-platform/
├── .github/workflows/     # GitHub Actions
├── scripts/               # Upload automation
├── simulations/           # HTML simulation files
├── worker/               # Cloudflare Worker API
└── package.json
```

## 📚 Documentation

- Worker API: See `worker/README.md`
- Upload Scripts: See `scripts/README.md`

## 📄 License

MIT
