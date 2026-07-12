# MaintainIQ Backend

MaintainIQ is a production-ready maintenance management backend with authentication, assets, issues, maintenance workflows, analytics, media uploads, realtime notifications, email delivery, and full API documentation.

## Features
- JWT authentication and refresh tokens
- Role-based authorization
- Asset and issue lifecycle management
- Maintenance workflows and history tracking
- Dashboard analytics
- Media uploads via Cloudinary
- Socket.IO realtime channels
- Nodemailer-based email notifications
- Swagger/OpenAPI documentation

## Installation

### Prerequisites
- Node.js 20+
- MongoDB

### Install dependencies
```bash
npm install
```

### Environment variables
Create a `.env` file with:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/maintainiq
JWT_SECRET=change-me
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=30d
COOKIE_SECURE=false
CORS_ORIGIN=http://localhost:5173
PUBLIC_BASE_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=no-reply@maintainiq.local
GEMINI_API_KEY=
```

### Run locally
```bash
npm run backend:dev
```

The API will be available at:
- http://localhost:5000/health
- http://localhost:5000/api/docs

## Docker

### Development
```bash
docker compose up --build mongo backend
```

### Production
```bash
docker compose up --build backend-prod
```

The backend will be available on port 5000 for development and 5001 for the production container.

## API documentation
Swagger UI is available at `/api/docs`.
A Postman collection is available at [postman/maintainiq.postman_collection.json](postman/maintainiq.postman_collection.json).

## Deployment guide
1. Provision MongoDB and configure `MONGO_URI`.
2. Configure SMTP credentials for email delivery.
3. Set strong secrets for `JWT_SECRET` and `COOKIE_SECURE=true`.
4. Build the backend:
   ```bash
   npm run backend:build
   ```
5. Start the backend:
   ```bash
   npm run backend:start
   ```
6. Put the app behind a reverse proxy and enable HTTPS.
# MantainIQ
