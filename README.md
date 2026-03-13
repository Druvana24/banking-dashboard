# Personal Finance & Banking Dashboard

A full-stack banking application built with Java Spring Boot and React, simulating real-world banking workflows with secure authentication, fund transfers, transaction tracking, and AI-powered spending insights.

## Features
- JWT Authentication with Role-Based Access Control (RBAC)
- Account management and real-time balance tracking
- Fund transfers with idempotent API design and validation
- Transaction history with pagination and filtering
- LLM-powered spending insights and unusual pattern detection
- Account statement export (CSV)
- Centralized error handling and input validation

## Tech Stack
| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3, Spring MVC |
| Security | Spring Security, JWT, BCrypt, RBAC |
| Database | PostgreSQL, Spring Data JPA, Hibernate |
| Frontend | React 18, Axios, React Router |
| AI | OpenAI GPT API |

## Project Structure
```
banking-dashboard/
├── backend/                         # Spring Boot application
│   └── src/main/java/com/banking/
│       ├── config/                  # JWT, Security configuration
│       ├── controller/              # REST API endpoints
│       ├── dto/                     # Request/Response objects
│       ├── exception/               # Global error handling
│       ├── model/                   # JPA Entity classes
│       ├── repository/              # Database layer
│       └── service/                 # Business logic
└── frontend/                        # React application
    └── src/
        ├── context/                 # Auth state management
        ├── pages/                   # Login, Register, Dashboard
        └── services/                # API integration layer
```

## Setup & Run

### Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL

### Database Setup
```sql
CREATE DATABASE banking_db;
CREATE USER banking_user WITH PASSWORD 'banking123';
GRANT ALL PRIVILEGES ON DATABASE banking_db TO banking_user;
```

### Backend
```bash
cd backend
./mvnw spring-boot:run
# Runs at http://localhost:8080
```

### Frontend
```bash
cd frontend
npm install
npm start
# Runs at http://localhost:3000
```

## API Endpoints
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /api/auth/register | Register new user | Public |
| POST | /api/auth/login | Login and get JWT | Public |
| GET | /api/accounts | Get user accounts | JWT |
| POST | /api/transactions/transfer | Fund transfer | JWT |
| GET | /api/transactions/account/{id} | Transaction history | JWT |
| GET | /api/transactions/insights/{id} | AI spending insights | JWT |
| GET | /api/transactions/export/{id} | Export CSV statement | JWT |
