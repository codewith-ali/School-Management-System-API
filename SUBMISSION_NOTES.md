# Submission Notes — School Management System API

## Overview
This project is a School Management System REST API built on Node.js/Express with MongoDB (Mongoose) and Redis.  
It implements authentication, role-based access control, and full CRUD + workflows for:

- Schools
- Classrooms
- Students
- Users (superadmin + school_admin)

The system is designed to be production-oriented: validation, consistent error handling, indexes, rate limiting, and clear documentation.

---

## What I Built / Implemented

### Core Features
- Authentication (JWT)
- RBAC with two roles:
  - `superadmin`
  - `school_admin`
- Schools CRUD (superadmin scope)
- Classrooms CRUD + capacity tracking
- Students CRUD + enrollment workflows
- Student transfers + transfer history tracking
- Statistics endpoints for operational reporting
- Pagination/filtering patterns for list endpoints

---

## System Quality
- Centralized error handling + consistent responses
- Input validation with clear messages
- Password hashing (bcrypt)
- Rate limiting to reduce abuse
- MongoDB indexes for performance on common query patterns
- Swagger UI documentation for interactive evaluation

---

## Testing
- Jest test suite included  
- Current status: **34/35 passing (~97%)**
- Manual end-to-end verification completed via Swagger demo flow

---

## How to Run Locally

### 1) Install
```bash
npm install

========================================
🚀 SCHOOL-MANAGEMENT-SYSTEM
========================================
📡 Server running on port: 5111
📚 API Documentation: http://localhost:5111/api-docs
💚 Health Check: http://localhost:5111/health
🌐 API Base URL: http://localhost:5111/api
========================================