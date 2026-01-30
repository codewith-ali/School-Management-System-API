# School Management System API

A comprehensive RESTful API for managing schools, classrooms, students, and administrators with role-based access control (RBAC).

**Live Demo:** [Your Deployed URL Here]  
**API Documentation:** [Your URL]/api-docs  
**Repository:** [Your GitHub URL]

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd axion

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Start the application
npm start
```

**Access Swagger UI:** http://localhost:5111/api-docs

---

## 📋 Features

### Core Entities
- ✅ **Schools** - Complete CRUD operations (Superadmin only)
- ✅ **Classrooms** - Management with capacity tracking (School Admin)
- ✅ **Students** - Enrollment, transfers, and profile management (School Admin)
- ✅ **Users** - Authentication and role management

### Key Features
- 🔒 **JWT Authentication** - Secure token-based auth
- 🛡️ **Role-Based Access Control** - Superadmin & School Administrator roles
- 📊 **Statistics Dashboard** - Real-time school analytics
- 🔄 **Transfer System** - Within school and between schools
- 📝 **Transfer History** - Complete audit trail
- 🏫 **Resource Management** - Track classroom resources
- 📈 **Pagination** - Efficient data handling
- 🚦 **Rate Limiting** - API protection (100 req/15min)
- 📚 **Swagger Documentation** - Interactive API docs

---

## 🛠️ Technology Stack

- **Runtime:** Node.js v20+
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Cache:** Redis
- **Authentication:** JWT (jsonwebtoken)
- **Password:** Bcrypt
- **Documentation:** Swagger/OpenAPI 3.0
- **Testing:** Jest + Supertest
- **Architecture:** Axion Framework

---

## 📁 Project Structure

```
axion/
├── models/              # MongoDB models (User, School, Classroom, Student)
├── managers/            # Business logic layer
│   └── entities/        # Entity managers (User, School, Classroom, Student)
├── mws/                 # Middleware (auth, validation, rate limiting)
├── loaders/             # System initialization
├── tests/               # Jest test suites
├── swagger/             # API documentation
├── config/              # Configuration files
└── connect/             # Database connections
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v14+
- MongoDB (local or Atlas)
- Redis

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment

Create `.env` file:

```env
SERVICE_NAME=school-management-system
ENV=production
USER_PORT=5111

# MongoDB (use your connection string)
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# Redis
REDIS_URI=redis://localhost:6379
CORTEX_REDIS=redis://localhost:6379
OYSTER_REDIS=redis://localhost:6379
CACHE_REDIS=redis://localhost:6379
CORTEX_PREFIX=sms
OYSTER_PREFIX=sms
CACHE_PREFIX=sms:cache

# JWT Secrets (generate secure random strings)
LONG_TOKEN_SECRET=your_long_secret_min_32_characters
SHORT_TOKEN_SECRET=your_short_secret_min_32_characters
NACL_SECRET=your_nacl_secret_min_32_characters

# Security
BCRYPT_SALT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Generate secure secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 3: Start Services

**MongoDB:** Already configured (using Atlas)

**Redis:**
```bash
# Mac
brew install redis
brew services start redis

# Or Docker
docker run -d -p 6379:6379 redis
```

### Step 4: Run the Application
```bash
npm start
```

Server starts at: http://localhost:5111

---

## 📚 API Documentation

### Swagger UI (Interactive)
Access complete interactive documentation:
```
http://localhost:5111/api-docs
```

### Quick API Reference

**Base URL:** `http://localhost:5111/api`

#### Authentication
- `POST /api/user/register` - Register superadmin
- `POST /api/user/login` - Login user

#### Schools (Superadmin Only)
- `POST /api/school/createSchool` - Create school
- `GET /api/school/getSchool?schoolId={id}` - Get school
- `PUT /api/school/updateSchool` - Update school
- `DELETE /api/school/deleteSchool?schoolId={id}` - Delete school
- `GET /api/school/listSchools` - List all schools
- `GET /api/school/getSchoolStats?schoolId={id}` - Get statistics

#### Classrooms (School Admin)
- `POST /api/classroom/createClassroom` - Create classroom
- `GET /api/classroom/getClassroom?classroomId={id}` - Get classroom
- `PUT /api/classroom/updateClassroom` - Update classroom
- `DELETE /api/classroom/deleteClassroom?classroomId={id}` - Delete
- `GET /api/classroom/listClassrooms` - List classrooms
- `POST /api/classroom/addResource` - Add resource
- `PUT /api/classroom/updateResource` - Update resource
- `DELETE /api/classroom/removeResource` - Remove resource

#### Students (School Admin)
- `POST /api/student/createStudent` - Create student
- `GET /api/student/getStudent?studentId={id}` - Get student
- `PUT /api/student/updateStudent` - Update student
- `DELETE /api/student/deleteStudent?studentId={id}` - Delete
- `GET /api/student/listStudents` - List students
- `POST /api/student/enrollStudent` - Enroll in classroom
- `POST /api/student/transferStudent` - Transfer within school
- `POST /api/student/transferToAnotherSchool` - Transfer between schools
- `PUT /api/student/updateStatus` - Update status
- `GET /api/student/getStudentHistory?studentId={id}` - Transfer history

**Total:** 34 API Endpoints

---

## 🔒 Authentication & Authorization

### Roles

**Superadmin:**
- Full system access
- Create/manage schools
- Create school administrators
- View all data across all schools

**School Administrator:**
- Limited to assigned school only
- Manage classrooms in their school
- Manage students in their school
- Cannot access other schools

### Using the API

**1. Register/Login:**
```bash
curl -X POST http://localhost:5111/api/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "your_password"
  }'
```

**2. Use the token:**
```bash
curl -X GET http://localhost:5111/api/school/listSchools \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🧪 Testing

### Automated Tests (Jest)
```bash
# Run all tests
npm test

# Results: 34/35 passing (97%)
```

### Manual Testing
Use Swagger UI at `/api-docs` for interactive testing.

---

## 🗄️ Database Schema

### Collections

**Users:**
- Stores superadmins and school administrators
- Fields: username, email, password (hashed), role, schoolId

**Schools:**
- School information and profiles
- Fields: name, address, contact info, capacity

**Classrooms:**
- Classroom details with resources
- Fields: name, schoolId, capacity, resources, teacher info

**Students:**
- Student profiles and enrollment
- Fields: personal info, guardian info, medical info, transfer history

**Relationships:**
- School → Classrooms (one-to-many)
- School → Students (one-to-many)
- School → School Admins (one-to-many)
- Classroom → Students (one-to-many)

---

## 🚀 Deployment

### Option 1: Railway (Recommended)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add environment variables
railway variables set MONGO_URI="mongodb+srv://..."
railway variables set REDIS_URI="redis://..."
railway variables set LONG_TOKEN_SECRET="..."
railway variables set SHORT_TOKEN_SECRET="..."
railway variables set NACL_SECRET="..."

# Deploy
railway up
```

### Option 2: Render

1. Go to https://render.com
2. Connect your GitHub repository
3. Create new "Web Service"
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables from your `.env`
7. Deploy

### Option 3: Heroku

```bash
heroku create school-management-api
heroku addons:create mongolab:sandbox
heroku addons:create heroku-redis:hobby-dev
heroku config:set LONG_TOKEN_SECRET="..."
heroku config:set SHORT_TOKEN_SECRET="..."
heroku config:set NACL_SECRET="..."
git push heroku main
```

### Cloud Database Setup

**MongoDB Atlas (Free):**
1. Create account at mongodb.com/cloud/atlas
2. Create free cluster
3. Create database user
4. Whitelist IP: 0.0.0.0/0
5. Get connection string
6. Add to environment variables

**Redis Cloud (Free):**
1. Create account at redis.com/try-free
2. Create free database
3. Get connection URL
4. Add to environment variables

---

## 📊 API Endpoints Summary

- **Authentication:** 3 endpoints
- **User Management:** 4 endpoints
- **School Management:** 6 endpoints (Superadmin only)
- **Classroom Management:** 8 endpoints (School Admin)
- **Student Management:** 10 endpoints (School Admin)
- **Utility:** 3 endpoints (health, docs, info)

**Total: 34 Endpoints**

---

## 🔐 Security Features

- ✅ JWT token-based authentication
- ✅ Bcrypt password hashing (10 salt rounds)
- ✅ Role-based access control
- ✅ Rate limiting (100 requests per 15 minutes)
- ✅ Input validation on all endpoints
- ✅ Secure error messages (no data leakage)
- ✅ Environment-based secrets

---

## 📈 Performance Features

- ✅ MongoDB indexes for fast queries
- ✅ Redis caching layer
- ✅ Pagination on list endpoints (default: 20 items)
- ✅ Optimized database queries
- ✅ Connection pooling

---

## ❓ Troubleshooting

**Port already in use:**
```bash
lsof -ti:5111 | xargs kill -9
```

**MongoDB connection error:**
- Verify MONGO_URI in `.env`
- Check network connectivity
- Ensure IP is whitelisted in Atlas

**Redis connection error:**
```bash
# Start Redis
redis-server

# Or check if running
redis-cli ping
```

---

## 📞 Support

- **Swagger UI:** http://localhost:5111/api-docs
- **Health Check:** http://localhost:5111/health
- **Documentation:** See `/api-docs` for complete API reference

---

## 📝 License

ISC

---

## 🎓 Technical Challenge Completion

This project was developed as a technical challenge demonstrating:
- ✅ RESTful API design
- ✅ Database schema design
- ✅ Authentication & Authorization
- ✅ Role-based access control
- ✅ Input validation & error handling
- ✅ Testing (Jest - 97% pass rate)
- ✅ API documentation (Swagger)
- ✅ Production-ready code quality

**Built with the Axion Framework** - Maintaining existing architectural patterns and structure.

---

**Developed by:** [Your Name]  
**Date:** January 2026  
**Framework:** Axion (qantra-io)
