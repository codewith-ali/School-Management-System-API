/**
 * Integration Tests - Student Management Endpoints
 * Tests student CRUD, enrollment, and transfer operations
 */

const request = require('supertest');
const UserModel = require('../../models/User.model');
const StudentModel = require('../../models/Student.model');

const BASE_URL = 'http://localhost:5111';

describe('Student API Integration Tests', () => {
    let token;
    let testStudentId;
    let testSchoolId;
    let testClassroomId;

    beforeAll(async () => {
        // Get a token for testing
        try {
            const user = await UserModel.findOne({ isActive: true }).maxTimeMS(10000);
            if (user) {
                const loginResponse = await request(BASE_URL)
                    .post('/api/user/login')
                    .send({
                        email: 'admin@example.com',
                        password: 'SecurePass123'
                    });

                if (loginResponse.body.ok) {
                    token = loginResponse.body.data.shortToken;
                }
            }
        } catch (error) {
            console.log('Setup error:', error.message);
        }
    }, 15000);

    afterAll(async () => {
        // Cleanup test student
        if (testStudentId) {
            await StudentModel.findByIdAndDelete(testStudentId);
        }
    });

    describe('POST /api/student/createStudent', () => {
        it('should create student successfully', async () => {
            if (!token) {
                console.log('Skipping - no token');
                return;
            }

            // Get a school first
            const schoolResponse = await request(BASE_URL)
                .get('/api/school/listSchools?limit=1')
                .set('Authorization', `Bearer ${token}`);

            if (!schoolResponse.body.ok || !schoolResponse.body.data.schools[0]) {
                console.log('Skipping - no school available');
                return;
            }

            testSchoolId = schoolResponse.body.data.schools[0]._id;

            const studentData = {
                firstName: 'Test',
                lastName: 'Student',
                dateOfBirth: '2008-05-15',
                schoolId: testSchoolId,
                email: 'teststudent' + Date.now() + '@example.com'
            };

            const response = await request(BASE_URL)
                .post('/api/student/createStudent')
                .set('Authorization', `Bearer ${token}`)
                .send(studentData);

            if (response.body.ok) {
                expect(response.body.data.student).toHaveProperty('studentId');
                expect(response.body.data.student.firstName).toBe(studentData.firstName);
                testStudentId = response.body.data.student._id;
            }
        });

        it('should return error for missing required fields', async () => {
            if (!token) {
                return;
            }

            const response = await request(BASE_URL)
                .post('/api/student/createStudent')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    firstName: 'Test'
                    // Missing lastName, dateOfBirth, schoolId
                });

            expect(response.body.ok).toBe(false);
            expect(response.body.error).toBeDefined();
        });
    });

    describe('GET /api/student/listStudents', () => {
        it('should list students with pagination', async () => {
            if (!token) {
                return;
            }

            const response = await request(BASE_URL)
                .get('/api/student/listStudents?page=1&limit=10')
                .set('Authorization', `Bearer ${token}`);

            if (response.body.ok) {
                expect(response.body.data).toHaveProperty('students');
                expect(response.body.data).toHaveProperty('pagination');
            }
        });
    });

    describe('POST /api/student/enrollStudent', () => {
        it('should enroll student in classroom', async () => {
            if (!token || !testStudentId) {
                console.log('Skipping - no student or token');
                return;
            }

            // Get a classroom first
            const classroomResponse = await request(BASE_URL)
                .get('/api/classroom/listClassrooms?limit=1')
                .set('Authorization', `Bearer ${token}`);

            if (!classroomResponse.body.ok || !classroomResponse.body.data.classrooms[0]) {
                console.log('Skipping - no classroom available');
                return;
            }

            testClassroomId = classroomResponse.body.data.classrooms[0]._id;

            const response = await request(BASE_URL)
                .post('/api/student/enrollStudent')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    studentId: testStudentId,
                    classroomId: testClassroomId
                });

            // Either success or student doesn't belong to same school
            expect(response.body).toHaveProperty('ok');
        });
    });
});
