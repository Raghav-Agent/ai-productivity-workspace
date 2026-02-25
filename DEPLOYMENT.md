# Deployment Guide - AI Productivity Workspace

This guide covers deploying the SaaS to a VPS (Ubuntu) with Docker, Nginx, and SSL.

## Prerequisites

- Ubuntu 20.04+ VPS with SSH access
- Domain name (optional but recommended)
- Root or sudo access

## Step 1: Initial Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install essential packages
sudo apt install -y \
  curl \
  wget \
  git \
  docker.io \
  docker-compose \
  nginx \
  certbot \
  python3-certbot-nginx \
  ufw

# Start and enable Docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER
# Log out and back in to apply group changes
```

## Step 2: Clone Repository

```bash
# Clone your repository
cd ~
git clone https://github.com/YOUR_USERNAME/ai-productivity-workspace.git
cd ai-productivity-workspace

# If using SSH:
# git clone git@github.com:YOUR_USERNAME/ai-productivity-workspace.git
```

## Step 3: Configure Environment

```bash
# Copy and edit server environment file
cp server/.env.example server/.env
nano server/.env
```

Required environment variables:

```env
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb://admin:YOUR_PASSWORD@mongodb:27017/ai-workspace?authSource=admin
JWT_SECRET=generate-a-very-long-random-string-min-32-chars
JWT_REFRESH_SECRET=another-very-long-random-string-min-32-chars
OPENROUTER_API_KEY=sk-or-v1-your-actual-key
FRONTEND_URL=https://yourdomain.com
```

Generate secrets:
```bash
openssl rand -base64 32  # for JWT_SECRET
openssl rand -base64 32  # for JWT_REFRESH_SECRET
```

## Step 4: Build and Start with Docker Compose

```bash
# From project root
docker-compose up -d --build

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

Wait for all services to be healthy:
- MongoDB: `healthy`
- Backend: `healthy`
- Frontend: `healthy`

## Step 5: Configure Nginx as Reverse Proxy

Create Nginx configuration:

```bash
sudo nano /etc/nginx/sites-available/ai-workspace
```

Add:

```nginx
# HTTP - redirect to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL certificates (will be added by Certbot)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase timeout for streaming responses
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }

    # Uploads (static files)
    location /uploads {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/ai-workspace /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl reload nginx
```

## Step 6: Setup SSL with Let's Encrypt

```bash
# Stop Nginx temporarily if needed
sudo systemctl stop nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal test
sudo certbot renew --dry-run

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

## Step 7: Configure Firewall

```bash
# Enable UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow http
sudo ufw allow https
sudo ufw enable
```

## Step 8: Setup MongoDB Backup (Optional but Recommended)

```bash
# Create backup script
sudo nano /usr/local/bin/mongo-backup.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)
docker exec ai-workspace-mongo mongodump --username admin --password YOUR_PASSWORD --authenticationDatabase admin --out /dump
docker cp ai-workspace-mongo:/dump $BACKUP_DIR/backup_$DATE
docker exec ai-workspace-mongo rm -rf /dump
find $BACKUP_DIR -type f -mtime +7 -delete
```

```bash
# Make executable and add to cron
sudo chmod +x /usr/local/bin/mongo-backup.sh
sudo crontab -e
# Add: 0 2 * * * /usr/local/bin/mongo-backup.sh
```

## Step 9: Monitoring and Maintenance

### View logs:

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f mongodb

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Update application:

```bash
cd ~/ai-productivity-workspace
git pull origin master
docker-compose down
docker-compose up -d --build
```

### Restart services:

```bash
docker-compose restart
# or individually
docker-compose restart frontend
docker-compose restart backend
```

## Step 10: Verify Deployment

1. Visit https://yourdomain.com
2. You should see the login page
3. Register a test account
4. Test chat, notes, file upload, settings

## Troubleshooting

### Services not starting
```bash
docker-compose ps  # Check status
docker-compose logs [service_name]  # View logs
```

### Port conflicts
Check what's using the port:
```bash
sudo netstat -tulpn | grep :3000
sudo netstat -tulpn | grep :3001
```

### MongoDB connection refused
```bash
docker-compose logs mongodb
docker-compose restart mongodb
```

### SSL certificate issues
```bash
sudo certbot certonly --nginx -d yourdomain.com
sudo systemctl reload nginx
```

## Performance Tuning

### Increase resource limits (in docker-compose.yml):
```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

### Enable MongoDB WiredTiger cache:
Edit MongoDB config in docker-compose.yml:
```yaml
command: mongod --wiredTigerCacheSizeGB 1
```

## Security Checklist

- [ ] Changed all default passwords in .env
- [ ] Used strong JWT secrets (32+ random chars)
- [ ] Enabled MongoDB authentication
- [ ] Configured CORS for your domain only
- [ ] Enabled HTTPS with SSL
- [ ] Set up firewall (UFW)
- [ ] Regular security updates: `sudo apt update && sudo apt upgrade -y`
- [ ] MongoDB backups configured
- [ ] Docker and containers updated regularly

## Scaling Considerations

For higher traffic:

1. **Add Redis** for session storage and caching
2. **Use MongoDB Atlas** instead of local container for better performance
3. **Add load balancer** (HAProxy, Nginx upstream) if scaling backend horizontally
4. **Set up CDN** for static assets (Cloudflare, CloudFront)
5. **Implement rate limiting** per user at application level
6. **Add monitoring** (Prometheus, Grafana, or hosted solution)
7. **Use managed file storage** (S3, MinIO) instead of local uploads

---

**Support**: Check logs, inspect containers, review Nginx error logs.
