# Deployment Guide

## Overview
This guide describes how to deploy the Emergency Response Application using Docker Compose for local or server-based deployment.

## Components
- PostgreSQL database
- Node.js backend API
- React web dashboard
- Optional Redis cache

## Prerequisites
- Docker
- Docker Compose
- Environment variables configured for backend and web dashboard

## Environment Setup

### Backend
Copy the backend environment template and provide real values:

```bash
cp backend/.env.example backend/.env
```

Required values:
- `PORT=3000`
- `NODE_ENV=production`
- `DB_HOST=postgres`
- `DB_PORT=5432`
- `DB_NAME=ersos_db`
- `DB_USER=postgres`
- `DB_PASSWORD=<secure-password>`
- `JWT_SECRET=<strong-secret>`

Optional external services:
- Google Maps API key
- Twilio credentials
- SendGrid API key
- Firebase credentials

### Web Dashboard
The production dashboard is served by Nginx. At runtime it expects the backend API to be reachable at:
- `REACT_APP_API_URL=http://localhost:3000/api/v1`
- `REACT_APP_SOCKET_URL=http://localhost:3000`

## Docker Deployment

### Build and Start
From the project root:

```bash
docker-compose up -d --build
```

### Services
- Backend API: `http://localhost:3000`
- Web Dashboard: `http://localhost:80`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

### Check Status

```bash
docker-compose ps
```

### View Logs

```bash
docker-compose logs -f backend
docker-compose logs -f web
```

## Database Initialization
The application uses the defined schema and models. If required, initialize the database with the SQL schema or migration commands before starting the service.

## Health Checks
- Backend health endpoint: `http://localhost:3000/health`
- Web dashboard health endpoint: `http://localhost/health`

## Deployment Notes
1. Use secure production secrets for JWT and third-party APIs.
2. Do not expose development-only keys in production images.
3. Ensure database backups are enabled on the host platform.
4. For external access, place the services behind a reverse proxy and HTTPS termination.
5. Confirm that SMS, email, push, and geocoding APIs are enabled and billed correctly.

## Troubleshooting
- If the backend cannot connect to PostgreSQL, verify `DB_HOST=postgres` inside Docker and that the container is running.
- If the web dashboard cannot contact the API, confirm the API base URL matches the backend service address.
- If notification services are skipped, verify the provider credentials are present in `backend/.env`.
