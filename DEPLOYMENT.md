# Deployment Guide

## Architecture

```
Frontend (Vercel)        Backend (AWS EC2)         Database
┌─────────────┐         ┌─────────────────┐      ┌────────────┐
│  React App  │ ────►   │  FastAPI +       │ ──► │ PostgreSQL │
│  + Tailwind │  HTTPS  │  Uvicorn/Gunicorn│      │  RDS/Aurora│
└─────────────┘         └─────────────────┘      └────────────┘
                              │
                    ┌─────────┴────────────┐
                    │                      │
               ┌─────────┐          ┌──────────┐
               │ Firebase│          │ External │
               │  Auth    │          │ APIs     │
               └─────────┘          └──────────┘
                                        │
                              ┌─────────┴────────┐
                              │  Google │OpenW│Gemini│
                              │  Maps   │eather│  AI  │
                              └─────────┴──────┴──────┘
```

## 1. Backend Deployment (AWS EC2)

### Prerequisites
- AWS account with EC2 access
- Domain name (optional)
- SSL certificate (optional)

### Steps

#### 1.1 Launch EC2 Instance
```bash
# Ubuntu 22.04 LTS - t3.medium or larger
# Security Group rules:
# - SSH (22) - Your IP
# - HTTP (80) - 0.0.0.0/0
# - HTTPS (443) - 0.0.0.0/0
# - Custom TCP (8000) - 0.0.0.0/0 (for testing)
```

#### 1.2 SSH into Instance
```bash
ssh -i your-key.pem ubuntu@your-ec2-public-dns
```

#### 1.3 Install Dependencies
```bash
# System packages
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3.11 python3.11-venv python3-pip nginx postgresql-client

# Install Docker (optional)
sudo apt install -y docker.io
sudo systemctl start docker
sudo systemctl enable docker

# Clone project
git clone https://github.com/yourusername/ai-travel-planner.git
cd ai-travel-planner/backend
```

#### 1.4 Set Up Python Environment
```bash
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip install gunicorn
```

#### 1.5 Configure Environment
```bash
nano .env
# Fill in all the required environment variables:
# DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/travel_planner
# SECRET_KEY=your-secret-key
# GEMINI_API_KEY=your-gemini-key
# GOOGLE_MAPS_API_KEY=your-maps-key
# OPENWEATHER_API_KEY=your-weather-key
# FIREBASE_CREDENTIALS_PATH=/path/to/firebase-credentials.json
```

#### 1.6 Set Up PostgreSQL (Use Amazon RDS for production)
```bash
# Install PostgreSQL locally (dev only)
sudo apt install -y postgresql postgresql-contrib
sudo -u postgres createuser --interactive
sudo -u postgres createdb travel_planner

# Run migrations
alembic upgrade head
```

#### 1.7 Set Up Gunicorn + Systemd Service
```bash
sudo nano /etc/systemd/system/travel-planner.service
```

```ini
[Unit]
Description=AI Travel Planner Backend
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/ai-travel-planner/backend
Environment="PATH=/home/ubuntu/ai-travel-planner/backend/venv/bin"
ExecStart=/home/ubuntu/ai-travel-planner/backend/venv/bin/gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app --bind 0.0.0.0:8000
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable travel-planner
sudo systemctl start travel-planner
```

#### 1.8 Set Up Nginx Reverse Proxy
```bash
sudo nano /etc/nginx/sites-available/travel-planner
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static {
        alias /home/ubuntu/ai-travel-planner/backend/static;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/travel-planner /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 1.9 SSL with Certbot
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 2. Frontend Deployment (Vercel)

### Prerequisites
- Vercel account
- Git repository

### Steps

#### 2.1 Prepare Frontend
```bash
cd frontend

# Update .env with production values
nano .env
```

```
VITE_API_URL=https://your-domain.com/api
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

#### 2.2 Deploy via Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Or connect GitHub repo in Vercel dashboard for automatic deployments
```

#### 2.3 Vercel Configuration
Create `vercel.json` in frontend root:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

### 2.4 Environment Variables in Vercel
Set all environment variables in Vercel dashboard:
- Go to Project Settings > Environment Variables
- Add all variables from `.env` file
- Redeploy

## 3. Database Setup (PostgreSQL)

### Option A: Amazon RDS (Recommended for Production)
1. Create RDS instance (PostgreSQL 15+)
2. Configure security group (allow inbound from EC2)
3. Note endpoint, port, username, password
4. Update DATABASE_URL in backend `.env`

### Option B: AWS Aurora Serverless
1. Create Aurora Serverless v2 cluster
2. Configure same as RDS
3. Auto-scaling for cost efficiency

```sql
-- Create database
CREATE DATABASE travel_planner;

-- Run migrations
alembic upgrade head

-- Create initial admin user (via API)
curl -X POST https://your-domain.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"securepass","name":"Admin"}'
```

## 4. Firebase Setup

1. Create Firebase project at https://console.firebase.google.com
2. Enable Authentication > Sign-in methods > Email/Password + Google
3. Generate service account key:
   - Project Settings > Service Accounts > Generate new private key
   - Save as `firebase-credentials.json`
   - Upload to EC2: `scp -i key.pem firebase-credentials.json ubuntu@ec2:/path/`
4. Copy Firebase config values to frontend `.env`

## 5. External API Keys

### Google Maps API
1. Go to Google Cloud Console
2. Enable APIs: Maps JavaScript, Places, Directions, Distance Matrix
3. Create API key
4. Restrict key to your domain/IP

### OpenWeather API
1. Sign up at https://openweathermap.org/api
2. Get API key (free tier: 60 calls/min)

### Gemini AI API
1. Go to https://makersuite.google.com/app/apikey
2. Create API key
3. Enable billing (free tier available)

## 6. Monitoring & Maintenance

### Backend Health Check
```bash
curl https://your-domain.com/health
```

### Logs
```bash
# Backend logs
sudo journalctl -u travel-planner -f

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Updates
```bash
cd /home/ubuntu/ai-travel-planner
git pull
cd backend
source venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart travel-planner
```

## 7. Scaling Considerations

### Backend
- Use `gunicorn` with multiple workers (4-8 for t3.medium)
- Add Redis for caching frequently accessed data
- Use Celery for async tasks (AI generation, email notifications)

### Database
- Enable RDS Multi-AZ for high availability
- Use RDS Proxy for connection pooling
- Set up read replicas for reporting queries

### Frontend
- Vercel handles CDN and scaling automatically
- Implement service workers for offline support
- Use lazy loading for large components

## 8. Security Checklist

- [ ] HTTPS enabled (Certbot/SSL)
- [ ] API keys restricted by IP/domain
- [ ] Firebase security rules configured
- [ ] CORS configured for frontend domain only
- [ ] Rate limiting on API endpoints
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (Content-Security-Policy headers)
- [ ] Secrets management (not in code)
- [ ] Regular security updates
