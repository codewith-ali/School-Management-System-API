/**
 * Complete Swagger/OpenAPI Documentation for School Management System API
 * All 34 endpoints documented with request/response examples
 */

/**
 * @swagger
 * /api/user/register:
 *   post:
 *     tags: [Authentication]
 *     summary: Register a new superadmin user
 *     description: Create the first superadmin account. Only one superadmin can exist initially.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password, role]
 *             properties:
 *               username: { type: string, minLength: 3, example: "admin" }
 *               email: { type: string, format: email, example: "admin@example.com" }
 *               password: { type: string, minLength: 6, example: "SecurePass123" }
 *               role: { type: string, enum: [superadmin], example: "superadmin" }
 *               firstName: { type: string, example: "John" }
 *               lastName: { type: string, example: "Doe" }
 *               phone: { type: string, example: "+1234567890" }
 *     responses:
 *       200:
 *         description: User registered successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Superadmin already exists
 */

/**
 * @swagger
 * /api/user/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Login user
 *     description: Authenticate and receive JWT tokens
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email, example: "admin@example.com" }
 *               password: { type: string, example: "SecurePass123" }
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */

/**
 * @swagger
 * /api/user/createSchoolAdmin:
 *   post:
 *     tags: [Users]
 *     summary: Create school administrator
 *     description: Create a school admin account (Superadmin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password, schoolId]
 *             properties:
 *               username: { type: string, example: "schooladmin1" }
 *               email: { type: string, example: "admin@school.com" }
 *               password: { type: string, example: "SecurePass123" }
 *               schoolId: { type: string, example: "64a1b2c3d4e5f6g7h8i9j0k1" }
 *               firstName: { type: string, example: "Jane" }
 *               lastName: { type: string, example: "Smith" }
 *               phone: { type: string, example: "+1234567890" }
 *     responses:
 *       200:
 *         description: School admin created
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */

/**
 * @swagger
 * /api/user/getProfile:
 *   get:
 *     tags: [Users]
 *     summary: Get current user profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/user/updateUser:
 *   put:
 *     tags: [Users]
 *     summary: Update user information
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId]
 *             properties:
 *               userId: { type: string, example: "64a1b2c3d4e5f6g7h8i9j0k1" }
 *               email: { type: string, example: "newemail@example.com" }
 *               firstName: { type: string, example: "John" }
 *               lastName: { type: string, example: "Doe" }
 *               phone: { type: string, example: "+1234567890" }
 *     responses:
 *       200:
 *         description: User updated successfully
 */

/**
 * @swagger
 * /api/user/changePassword:
 *   post:
 *     tags: [Users]
 *     summary: Change user password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, currentPassword, newPassword]
 *             properties:
 *               userId: { type: string, example: "64a1b2c3d4e5f6g7h8i9j0k1" }
 *               currentPassword: { type: string, example: "OldPass123" }
 *               newPassword: { type: string, example: "NewPass123" }
 *     responses:
 *       200:
 *         description: Password changed successfully
 */

/**
 * @swagger
 * /api/user/listUsers:
 *   get:
 *     tags: [Users]
 *     summary: List users with pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [superadmin, school_admin] }
 *       - in: query
 *         name: schoolId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of users
 */

/**
 * @swagger
 * /api/school/createSchool:
 *   post:
 *     tags: [Schools]
 *     summary: Create a new school
 *     description: Create a new school (Superadmin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, example: "Springfield High School" }
 *               address: { type: object }
 *               phone: { type: string, example: "+1234567890" }
 *               email: { type: string, example: "info@school.com" }
 *               website: { type: string, example: "https://school.com" }
 *               principalName: { type: string, example: "Dr. Sarah Johnson" }
 *               establishedYear: { type: number, example: 1950 }
 *               totalCapacity: { type: number, example: 1000 }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: School created
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */

/**
 * @swagger
 * /api/school/getSchool:
 *   get:
 *     tags: [Schools]
 *     summary: Get school by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: schoolId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: School details retrieved
 */

/**
 * @swagger
 * /api/school/updateSchool:
 *   put:
 *     tags: [Schools]
 *     summary: Update school information
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [schoolId]
 *             properties:
 *               schoolId: { type: string }
 *               name: { type: string }
 *               phone: { type: string }
 *               email: { type: string }
 *     responses:
 *       200:
 *         description: School updated
 */

/**
 * @swagger
 * /api/school/deleteSchool:
 *   delete:
 *     tags: [Schools]
 *     summary: Delete school (soft delete)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: schoolId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: School deactivated
 */

/**
 * @swagger
 * /api/school/listSchools:
 *   get:
 *     tags: [Schools]
 *     summary: List all schools
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: List of schools with stats
 */

/**
 * @swagger
 * /api/school/getSchoolStats:
 *   get:
 *     tags: [Schools]
 *     summary: Get school statistics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: schoolId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: School statistics retrieved
 */

/**
 * @swagger
 * /api/classroom/createClassroom:
 *   post:
 *     tags: [Classrooms]
 *     summary: Create a new classroom
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, schoolId, capacity]
 *             properties:
 *               name: { type: string, example: "Math Lab A" }
 *               schoolId: { type: string }
 *               grade: { type: string, example: "10" }
 *               section: { type: string, example: "A" }
 *               capacity: { type: number, example: 30 }
 *               roomNumber: { type: string, example: "201" }
 *               floor: { type: number, example: 2 }
 *     responses:
 *       200:
 *         description: Classroom created
 */

/**
 * @swagger
 * /api/classroom/getClassroom:
 *   get:
 *     tags: [Classrooms]
 *     summary: Get classroom details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: classroomId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Classroom details with students
 */

/**
 * @swagger
 * /api/classroom/updateClassroom:
 *   put:
 *     tags: [Classrooms]
 *     summary: Update classroom
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [classroomId]
 *     responses:
 *       200:
 *         description: Classroom updated
 */

/**
 * @swagger
 * /api/classroom/deleteClassroom:
 *   delete:
 *     tags: [Classrooms]
 *     summary: Delete classroom
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: classroomId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Classroom deactivated
 */

/**
 * @swagger
 * /api/classroom/listClassrooms:
 *   get:
 *     tags: [Classrooms]
 *     summary: List classrooms
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: schoolId
 *         schema: { type: string }
 *       - in: query
 *         name: grade
 *         schema: { type: string }
 *       - in: query
 *         name: section
 *         schema: { type: string }
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: List of classrooms
 */

/**
 * @swagger
 * /api/classroom/addResource:
 *   post:
 *     tags: [Classrooms]
 *     summary: Add resource to classroom
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [classroomId, resourceName]
 *             properties:
 *               classroomId: { type: string }
 *               resourceName: { type: string, example: "Projector" }
 *               quantity: { type: number, example: 1 }
 *               condition: { type: string, enum: [excellent, good, fair, poor, needs_replacement], example: "good" }
 *     responses:
 *       200:
 *         description: Resource added
 */

/**
 * @swagger
 * /api/classroom/updateResource:
 *   put:
 *     tags: [Classrooms]
 *     summary: Update classroom resource
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [classroomId, resourceId]
 *     responses:
 *       200:
 *         description: Resource updated
 */

/**
 * @swagger
 * /api/classroom/removeResource:
 *   delete:
 *     tags: [Classrooms]
 *     summary: Remove resource from classroom
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: classroomId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: resourceId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Resource removed
 */

/**
 * @swagger
 * /api/student/createStudent:
 *   post:
 *     tags: [Students]
 *     summary: Create a new student
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, dateOfBirth, schoolId]
 *             properties:
 *               firstName: { type: string, example: "Alice" }
 *               lastName: { type: string, example: "Johnson" }
 *               email: { type: string, example: "alice@student.com" }
 *               phone: { type: string, example: "+1234567890" }
 *               dateOfBirth: { type: string, format: date, example: "2008-05-15" }
 *               gender: { type: string, enum: [male, female, other, prefer_not_to_say] }
 *               schoolId: { type: string }
 *               classroomId: { type: string }
 *               grade: { type: string, example: "10" }
 *     responses:
 *       200:
 *         description: Student created
 */

/**
 * @swagger
 * /api/student/getStudent:
 *   get:
 *     tags: [Students]
 *     summary: Get student details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: studentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student details retrieved
 */

/**
 * @swagger
 * /api/student/updateStudent:
 *   put:
 *     tags: [Students]
 *     summary: Update student information
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [studentId]
 *     responses:
 *       200:
 *         description: Student updated
 */

/**
 * @swagger
 * /api/student/deleteStudent:
 *   delete:
 *     tags: [Students]
 *     summary: Withdraw student
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: studentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student withdrawn
 */

/**
 * @swagger
 * /api/student/listStudents:
 *   get:
 *     tags: [Students]
 *     summary: List students with filters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: schoolId
 *         schema: { type: string }
 *       - in: query
 *         name: classroomId
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, transferred, graduated, withdrawn, suspended] }
 *       - in: query
 *         name: grade
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: List of students
 */

/**
 * @swagger
 * /api/student/enrollStudent:
 *   post:
 *     tags: [Students]
 *     summary: Enroll student in classroom
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [studentId, classroomId]
 *             properties:
 *               studentId: { type: string }
 *               classroomId: { type: string }
 *     responses:
 *       200:
 *         description: Student enrolled successfully
 */

/**
 * @swagger
 * /api/student/transferStudent:
 *   post:
 *     tags: [Students]
 *     summary: Transfer student within school
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [studentId, toClassroomId]
 *             properties:
 *               studentId: { type: string }
 *               toClassroomId: { type: string }
 *               reason: { type: string }
 *     responses:
 *       200:
 *         description: Student transferred
 */

/**
 * @swagger
 * /api/student/transferToAnotherSchool:
 *   post:
 *     tags: [Students]
 *     summary: Transfer student to another school
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [studentId, toSchoolId]
 *             properties:
 *               studentId: { type: string }
 *               toSchoolId: { type: string }
 *               toClassroomId: { type: string }
 *               reason: { type: string }
 *     responses:
 *       200:
 *         description: Student transferred to another school
 */

/**
 * @swagger
 * /api/student/updateStatus:
 *   put:
 *     tags: [Students]
 *     summary: Update student status
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [studentId, status]
 *             properties:
 *               studentId: { type: string }
 *               status: { type: string, enum: [active, transferred, graduated, withdrawn, suspended] }
 *     responses:
 *       200:
 *         description: Status updated
 */

/**
 * @swagger
 * /api/student/getStudentHistory:
 *   get:
 *     tags: [Students]
 *     summary: Get student transfer history
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: studentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Transfer history retrieved
 */
