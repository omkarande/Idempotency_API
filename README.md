# 🚀 Idempotent API with Redis & Node.js

A production-grade REST API that ensures safe retries and prevents duplicate operations using idempotency keys, Redis caching, and distributed locking.

---

## 🧠 Problem

In real-world systems (payments, orders), retrying the same request can lead to duplicate operations.

This project solves that using **idempotency**.

---

## ⚙️ Features

- 🔑 Idempotency-Key support
- ⚡ Redis caching for fast response reuse
- 🔒 Distributed locking (prevents race conditions)
- 🧠 Request hashing (prevents misuse)
- ⏳ Processing state handling (handles in-flight requests)
- 🐳 Dockerized setup (Node + Redis)

---

## 🏗️ Architecture

Client → API (Node.js)
↓
Redis (cache + lock)
↓
MongoDB (persistent storage)

---

## 🔄 Flow

1. Client sends request with Idempotency-Key
2. Server checks Redis:
   - If exists → return cached response
   - Else → process request
3. Lock prevents duplicate processing
4. Response stored in Redis
5. Future retries return same response

---

## 🧪 Example

```http
POST /api/orders
Idempotency-Key: abc123
```
