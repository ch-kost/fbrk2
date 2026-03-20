# Project for practices 07-11

Monorepo with backend (Node.js + Express) and frontend (React + Vite).

## What is implemented

- practice 07 — registration/login + product CRUD + bcrypt password hashing;
- practice 08 — JWT access token + protected routes + `/api/auth/me`;
- practice 09 — refresh token rotation + `POST /api/auth/refresh`;
- practice 10 — React frontend with localStorage and auto refresh via axios interceptors;
- practice 11 — roles: `user`, `seller`, `admin` and user management for admin.

## Run

### 1. Install root dependency

```bash
npm install
```

### 2. Install project dependencies

```bash
npm run install:all
```

### 3. Start backend and frontend together

```bash
npm run dev
```

Backend: `http://localhost:4000`
Frontend: `http://localhost:5173`

## Test users

Password for all test users: `123456`

- admin@example.com
- seller@example.com
- user@example.com
- blocked@example.com

## Routes

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`

### Products
- `POST /api/products`
- `GET /api/products`
- `GET /api/products/:id`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

### Users
- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

## Access by role

- guest: register, login, refresh;
- user: view products, view me;
- seller: user rights + create/update products;
- admin: seller rights + delete products + manage users.
