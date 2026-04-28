# 🛒 Enterprise E-Commerce Platform

A production-ready, microservices-based e-commerce platform built with Node.js, TypeScript, React, Docker, and Kubernetes.

## 🏗️ Architecture Overview

```
Client (React) → API Gateway → [Auth, Product, Order, User] Services → Databases
```

| Service | Port | Database | Purpose |
|---|---|---|---|
| Frontend | 3000 | — | React storefront |
| API Gateway | 4000 | — | Single entry point, auth, routing |
| Auth Service | 3001 | PostgreSQL | Login, register, JWT tokens |
| Product Service | 3002 | MongoDB | Product catalog, inventory |
| Order Service | 3003 | PostgreSQL | Checkout, order tracking |
| User Service | 3004 | MongoDB | User profiles, addresses |

## 🚀 Quick Start (Local Development)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed
- That's it! Docker handles everything else.

### 1. Clone and run
```bash
git clone https://github.com/yourusername/ecommerce-enterprise.git
cd ecommerce-enterprise

# Start ALL services with one command
docker-compose up --build

# Wait ~2 minutes for everything to start, then open:
# 🌐 Frontend:    http://localhost:3000
# 🔌 API Gateway: http://localhost:4000
# 📊 Monitoring:  http://localhost:9090
```

### 2. Verify everything is running
```bash
# Check all services are healthy
curl http://localhost:4000/health

# Expected response:
# {"status":"ok","service":"api-gateway","services":{...}}
```

## 📁 Project Structure

```
ecommerce-enterprise/
├── services/
│   ├── auth-service/        # JWT auth, login, register
│   │   ├── src/index.ts
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── product-service/     # Product catalog
│   ├── order-service/       # Orders and checkout
│   ├── user-service/        # User profiles
│   └── api-gateway/         # Routes requests to services
├── frontend/                # React + TypeScript store
│   └── src/
│       ├── App.tsx
│       ├── store/           # Redux global state
│       ├── pages/           # Page components
│       └── components/      # Shared UI components
├── kubernetes/              # K8s deployment configs
├── docs/                    # Architecture & API docs
├── .github/workflows/       # CI/CD pipeline
└── docker-compose.yml       # Local dev setup
```

## 🔐 Security Features

- **JWT Authentication** — short-lived access tokens (15 min) + refresh tokens (7 days)
- **Role-Based Access Control (RBAC)** — CUSTOMER, ADMIN, VENDOR roles
- **Rate Limiting** — 100 req/15min globally, 20 login attempts/15min
- **Security Headers** — via Helmet.js (CSP, HSTS, X-Frame-Options, etc.)
- **Password Hashing** — bcrypt with 12 salt rounds
- **Input Validation** — all inputs validated before processing

## 🧪 Running Tests

```bash
# Run tests for a specific service
cd services/auth-service
npm test

# Run with coverage report
npm test -- --coverage

# Run all services from root
npm run test:all
```

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# View logs for one service
docker-compose logs -f auth-service

# Stop everything
docker-compose down

# Stop and remove data volumes (fresh start)
docker-compose down -v
```

## ☸️ Kubernetes Deployment

```bash
# Apply all Kubernetes configs
kubectl apply -f kubernetes/

# Check pods are running
kubectl get pods

# View logs
kubectl logs -f deployment/auth-service

# Scale manually
kubectl scale deployment product-service --replicas=3
```

## 📡 API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Create account |
| POST | `/api/auth/login` | None | Get tokens |
| POST | `/api/auth/refresh` | None | Refresh access token |

### Products
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | None | List products |
| GET | `/api/products/:id` | None | Get one product |
| POST | `/api/products` | Admin | Create product |
| PATCH | `/api/products/:id` | Admin | Update product |

### Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/orders` | Required | My orders |
| POST | `/api/orders` | Required | Place order |
| PATCH | `/api/orders/:id/status` | Admin | Update status |

## 🛠️ Tech Stack

**Backend:** Node.js, TypeScript, Express.js, Prisma ORM, Mongoose
**Frontend:** React 18, TypeScript, Redux Toolkit, React Router
**Databases:** PostgreSQL (relational), MongoDB (document), Redis (cache)
**DevOps:** Docker, Kubernetes, GitHub Actions CI/CD
**Security:** JWT, bcrypt, Helmet.js, express-rate-limit
**Monitoring:** Prometheus, Grafana

## 📖 Learn More

- [Architecture Deep Dive](./docs/architecture.md)
- [API Documentation](./docs/api-documentation.md)
- [Deployment Guide](./docs/deployment-guide.md)
- [Development Guide](./docs/development-guide.md)

---

Built as an enterprise capstone project demonstrating microservices architecture, security best practices, and professional DevOps workflows.
