API Rate Limiting & Abuse Prevention System
**** Overview

This project implements a API rate limiting and abuse prevention system using Node.js, Redis, and MongoDB.
It supports user-based, IP-based, and endpoint-based rate limiting with progressive blocking and audit logging.

**** Tech Stack

Node.js (Express)

Redis (Rate limiting, blocking)

MongoDB Atlas (Audit logs)

JWT Authentication

**** Authentication

JWT-based authentication

Token must be sent in Authorization header:

Authorization: Bearer <token>


JWT payload includes:

userId

role (admin / free / paid)

tenantId

**** Rate Limiting Rules
Per-User Limits
Role	Limit
Free	100 req/min
Paid	1000 req/min
Admin	Unlimited
Per-IP Limits

200 requests per minute per IP

Applied even if user is authenticated

Per-Endpoint Limits
Endpoint	Method	Limit
/auth/login	POST	10/min
/api/reports	GET	20/min

**** Rate Limiting Algorithm

Fixed window counter using Redis INCR + EXPIRE

Chosen for simplicity and performance

Can be upgraded to Sliding Window or Token Bucket

**** Abuse Prevention

Tracks violations per user

Progressive blocking:

3 violations → 5 minutes block

5+ violations → 15 minutes block

Block state stored in Redis with TTL

**** Audit Logging

All violations are logged in MongoDB:

userId

IP address

Endpoint

HTTP method

Reason

Timestamp

****Project Structure
src/
 ├─ config/
 ├─ middleware/
 ├─ routes/
 ├─ utils/
 ├─ app.js
 └─ server.js

****Environment Variables

Create .env file:

PORT=3000
JWT_SECRET=your_secret
JWT_EXPIRES_IN=1h
MONGO_URI=your_mongodb_atlas_uri
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

****How to Run
npm install
npm start

****Testing

Postman collection included

Redis TTL-based blocking verified

MongoDB audit logs verified

Note:- I have execyte it on browser by using below code to verify rate limit and user block testing in dev console.
for (let i = 0; i < 20; i++) {
  fetch("http://localhost:3000/api/reports", {
    headers: {
      Authorization: "Bearer JWT_Token"
    }
  }).then(res => console.log(i, res.status));
}