# Banking Management System

Full-stack banking project with a Spring Boot backend, PostgreSQL database, and React frontend.

## Features

- Admin login with seeded default admin (JWT secured)
- Customer CRUD from the admin portal (JWT secured)
- Minimum account opening amount of Rs. 500
- Automatic account number generation
- First-time customer verification with name, account number, and mobile number
- First-time password creation
- Customer login with account number and password (JWT secured)
- Customer profile, account details, balance, deposit, withdraw, and transaction history
- JWT token-based authentication with 24-hour expiration
- Protected API endpoints

## Tech Stack

- Backend: Java 17, Spring Boot, Spring Data JPA
- Database: PostgreSQL
- Frontend: React, Vite

## Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE banking_db;
```

Update credentials in:

```text
backend/src/main/resources/application.properties
```

Default settings:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/banking_db
spring.datasource.username=postgres
spring.datasource.password=postgres
```

## Run Backend

```bash
cd backend
mvn spring-boot:run
```

The API runs on:

```text
http://localhost:8080
```

Default admin:

```text
username: admin
password: admin123
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on:

```text
http://localhost:5173
```

## Main API Routes

```text
POST   /api/admin/login         -> returns JWT token
GET    /api/admin/customers     -> requires JWT (Authorization: Bearer <token>)
POST   /api/admin/customers     -> requires JWT
PUT    /api/admin/customers/{id} -> requires JWT
DELETE /api/admin/customers/{id} -> requires JWT

POST   /api/customer/verify          -> no auth required
POST   /api/customer/create-password -> no auth required
POST   /api/customer/login          -> returns JWT token
GET    /api/customer/{accountNumber} -> requires JWT
POST   /api/customer/deposit        -> requires JWT
POST   /api/customer/withdraw       -> requires JWT
GET    /api/customer/{accountNumber}/transactions -> requires JWT
```
