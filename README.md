# AI Productivity Workspace

A full-stack AI SaaS web application with modern design, secure authentication, streaming AI chat, notes & tasks management, and file uploads.

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Framer Motion animations
- next-themes (dark/light mode)

**Backend:**
- Node.js + Express.js
- MongoDB with Mongoose
- JWT authentication (access + refresh tokens)
- OpenRouter AI integration (streaming)
- Multer file uploads
- Winston logging
- Helmet security
- Rate limiting

**DevOps:**
- Docker + Docker Compose
- Nginx ready configuration
- Production-grade setup

## Features

- **Authentication:** Secure JWT-based login/signup with refresh tokens
- **Dashboard:** Modern SaaS dashboard with stats, charts, and quick actions
- **AI Chat:** Streaming responses with ChatGPT-style UI, markdown rendering, chat history
- **Notes & Tasks:** Create, edit, delete notes with tags, task tracking with priorities
- **File Uploads:** Drag & drop file uploads with support for images, PDFs, docs
- **Settings:** Profile management, API key input, theme toggle (dark/light)
- **Responsive:** Works on desktop and mobile

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenRouter API key

### Local Development

1. **Clone and setup:**

```bash
git clone <your-repo>
cd ai-productivity-workspace
cp server/.env.example server/.env
# Edit server/.env with your values
```

2. **Install dependencies:**

```bash
# Frontend
cd client
npm install

# Backend
cd ../server
npm install
```

3. **Start MongoDB:**

```bash
# If using Docker:
docker run -d -p 27017:27017 --name mongo mongo:7-jammy

# Or ensure your local MongoDB is running
```

4. **Run development servers:**

```bash
# Terminal 1 - Backend (from server directory)
npm run dev

# Terminal 2 - Frontend (from client directory)
npm run dev
```

5. Open http://localhost:3000 in your browser.

### Docker Setup

```bash
# Copy environment template
cp server/.env.example server/.env

# Edit server/.env with your OpenRouter API key and secrets

# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- MongoDB: localhost:27017

## Project Structure

```
ai-productivity-workspace/
├── client/                 # Next.js frontend
│   ├── app/
│   │   ├── (dashboard)/   # Dashboard layout and pages
│   │   │   ├── chat/
│   │   │   ├── notes/
│   │   │   ├── files/
│   │   │   ├── settings/
│   │   │   └── layout.tsx
│   │   └── layout.tsx
│   ├── components/
│   │   ├── layout/        # Sidebar, header, navigation
│   │   ├── dashboard/     # Dashboard widgets
│   │   └── ui/            # shadcn/ui components
│   ├── lib/
│   └── public/
├── server/                # Express backend
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/   # (planned for expansion)
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── index.js
│   ├── uploads/
│   ├── logs/
│   └── .env.example
├── docker-compose.yml
└── README.md
```

## API Documentation

### Authentication

All protected routes require `Authorization: Bearer <token>` header.

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/logout` - Logout

### Chat

- `GET  /api/chat` - Get user's chats (query: page, limit, archived)
- `POST /api/chat` - Send message, gets streaming response (SSE)
- `GET  /api/chat/:id` - Get single chat
- `DELETE /api/chat/:id` - Delete or archive chat

### Notes

- `GET    /api/notes` - Get notes (query: page, limit, archived, pinned, tag)
- `POST   /api/notes` - Create note
- `PUT    /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete/archive note
- `POST   /api/notes/:id/pin` - Pin/unpin note

### Files

- `GET    /api/files` - Get user's files
- `POST   /api/files/upload` - Upload file (multipart/form-data)
- `GET    /api/files/:id` - Get file details
- `DELETE /api/files/:id` - Delete file

### Users

- `GET    /api/users/profile` - Get profile
- `PUT    /api/users/profile` - Update profile
- `POST   /api/users/api-keys` - Add API key
- `DELETE /api/users/api-keys/:keyId` - Delete API key
- `PUT    /api/users/settings` - Update settings

## Environment Variables

### Server (.env)

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Environment (development/production) | No (default: development) |
| `PORT` | Server port | No (default: 3001) |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret for access tokens | Yes (min 32 chars) |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | Yes (min 32 chars) |
| `JWT_EXPIRES_IN` | Access token expiry | No (default: 7d) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | No (default: 30d) |
| `OPENROUTER_API_KEY` | OpenRouter API key | Yes |
| `FRONTEND_URL` | Frontend URL for CORS | No (default: http://localhost:3000) |

## Deployment

### VPS Deployment (Ubuntu)

1. **Install Docker & Docker Compose:**

```bash
sudo apt update
sudo apt install -y docker.io docker-compose
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER
```

2. **Clone and configure:**

```bash
git clone <your-repo>
cd ai-productivity-workspace
cp server/.env.example server/.env
# Edit server/.env with production values
```

3. **Build and run:**

```bash
docker-compose up -d --build
```

4. **Setup Nginx (optional, for domain & SSL):**

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

5. **Setup SSL with Certbot:**

```bash
sudo certbot --nginx -d yourdomain.com
```

## Security Considerations

- Change all default secrets in production
- Use strong JWT secrets (minimum 32 random characters)
- Enable MongoDB authentication
- Configure CORS properly for your domain
- Use HTTPS in production
- Set up rate limiting (already included)
- Regular security updates for dependencies
- Backup MongoDB regularly

## Contributing

This is a production-grade SaaS foundation. Extend features thoughtfully:
- Add email verification
- Add 2FA authentication
- Implement file sharing
- Add more AI models
- Add analytics dashboard
- Implement webhooks

## License

MIT

---

**Built with ❤️ by your autonomous engineering team**
