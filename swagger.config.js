const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'School Management System API',
      version: '1.0.0',
      description: 'A comprehensive RESTful API for managing schools, classrooms, students, and administrators with role-based access control.',
      contact: {
        name: 'API Support',
        email: 'support@school-system.com'
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC'
      }
    },
    servers: [
      {
        url: 'http://localhost:5111',
        description: 'Development server'
      },
      {
        url: 'https://your-production-url.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k1' },
            username: { type: 'string', example: 'johndoe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            role: { type: 'string', enum: ['superadmin', 'school_admin'], example: 'school_admin' },
            schoolId: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k1' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
            phone: { type: 'string', example: '+1234567890' },
            isActive: { type: 'boolean', example: true },
            lastLogin: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        School: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k1' },
            name: { type: 'string', example: 'Springfield High School' },
            address: {
              type: 'object',
              properties: {
                street: { type: 'string', example: '123 Main St' },
                city: { type: 'string', example: 'Springfield' },
                state: { type: 'string', example: 'IL' },
                country: { type: 'string', example: 'USA' },
                zipCode: { type: 'string', example: '62701' }
              }
            },
            phone: { type: 'string', example: '+1234567890' },
            email: { type: 'string', format: 'email', example: 'info@school.com' },
            website: { type: 'string', example: 'https://school.com' },
            principalName: { type: 'string', example: 'Dr. Sarah Johnson' },
            establishedYear: { type: 'number', example: 1950 },
            totalCapacity: { type: 'number', example: 1000 },
            description: { type: 'string', example: 'A leading educational institution' },
            isActive: { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Classroom: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k3' },
            name: { type: 'string', example: 'Mathematics Lab A' },
            schoolId: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k1' },
            grade: { type: 'string', example: '10' },
            section: { type: 'string', example: 'A' },
            capacity: { type: 'number', example: 30 },
            currentEnrollment: { type: 'number', example: 25 },
            roomNumber: { type: 'string', example: '201' },
            floor: { type: 'number', example: 2 },
            teacherName: { type: 'string', example: 'Prof. Robert Martinez' },
            teacherEmail: { type: 'string', format: 'email', example: 'robert@school.com' },
            isActive: { type: 'boolean', example: true },
            academicYear: { type: 'string', example: '2025-2026' },
            availableSeats: { type: 'number', example: 5 },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Student: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k4' },
            studentId: { type: 'string', example: 'STU172349812345' },
            firstName: { type: 'string', example: 'Alice' },
            lastName: { type: 'string', example: 'Johnson' },
            fullName: { type: 'string', example: 'Alice Johnson' },
            age: { type: 'number', example: 17 },
            email: { type: 'string', format: 'email', example: 'alice@student.com' },
            phone: { type: 'string', example: '+1234567890' },
            dateOfBirth: { type: 'string', format: 'date', example: '2008-05-15' },
            gender: { type: 'string', enum: ['male', 'female', 'other', 'prefer_not_to_say'], example: 'female' },
            schoolId: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k1' },
            classroomId: { type: 'string', example: '64a1b2c3d4e5f6g7h8i9j0k3' },
            status: { type: 'string', enum: ['active', 'transferred', 'graduated', 'withdrawn', 'suspended'], example: 'active' },
            grade: { type: 'string', example: '10' },
            enrollmentDate: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            ok: { type: 'boolean', example: false },
            code: { type: 'number', example: 400 },
            errors: { type: 'string', example: 'Validation error' },
            details: { type: 'string', example: 'Email is required' }
          }
        },
        Success: {
          type: 'object',
          properties: {
            ok: { type: 'boolean', example: true },
            data: { type: 'object' },
            message: { type: 'string', example: 'Operation successful' }
          }
        }
      },
      responses: {
        Unauthorized: {
          description: 'Authentication required',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  ok: { type: 'boolean', example: false },
                  code: { type: 'number', example: 401 },
                  errors: { type: 'string', example: 'Authentication required' }
                }
              }
            }
          }
        },
        Forbidden: {
          description: 'Access denied - insufficient permissions',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  ok: { type: 'boolean', example: false },
                  code: { type: 'number', example: 403 },
                  errors: { type: 'string', example: 'Access denied' }
                }
              }
            }
          }
        },
        NotFound: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  ok: { type: 'boolean', example: false },
                  code: { type: 'number', example: 404 },
                  errors: { type: 'string', example: 'Resource not found' }
                }
              }
            }
          }
        },
        RateLimit: {
          description: 'Too many requests',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  ok: { type: 'boolean', example: false },
                  code: { type: 'number', example: 429 },
                  errors: { type: 'string', example: 'Too many requests. Please try again later.' },
                  retryAfter: { type: 'number', example: 300 }
                }
              }
            }
          }
        }
      }
    },
    tags: [
      { name: 'Authentication', description: 'User authentication and registration' },
      { name: 'Users', description: 'User management operations' },
      { name: 'Schools', description: 'School management (Superadmin only)' },
      { name: 'Classrooms', description: 'Classroom management (School Admin)' },
      { name: 'Students', description: 'Student management and enrollment' }
    ]
  },
  apis: ['./swagger/routes/*.js', './managers/**/*.js']
};

module.exports = swaggerJsdoc(options);
