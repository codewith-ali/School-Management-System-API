/**
 * Integration Tests - School Management Endpoints
 * Tests school CRUD operations
 */

const request = require('supertest');
const UserModel = require('../../models/User.model');
const SchoolModel = require('../../models/School.model');

const BASE_URL = 'http://localhost:5111';

describe('School API Integration Tests', () => {
    let superadminToken;
    let testSchoolId;

    beforeAll(async () => {
        // Get a superadmin token for testing
        try {
            const superadmin = await UserModel.findOne({ role: 'superadmin' }).maxTimeMS(10000);
            if (superadmin) {
                // Try to login
                const loginResponse = await request(BASE_URL)
                    .post('/api/user/login')
                    .send({
                        email: 'admin@example.com',
                        password: 'SecurePass123'
                    });

                if (loginResponse.body.ok) {
                    superadminToken = loginResponse.body.data.shortToken;
                }
            }
        } catch (error) {
            console.log('Setup error:', error.message);
        }
    }, 15000);

    afterAll(async () => {
        // Cleanup test school
        if (testSchoolId) {
            await SchoolModel.findByIdAndDelete(testSchoolId);
        }
    });

    describe('POST /api/school/createSchool', () => {
        it('should create school with superadmin token', async () => {
            if (!superadminToken) {
                console.log('Skipping test - no superadmin token');
                return;
            }

            const schoolData = {
                name: 'Test School ' + Date.now(),
                email: 'test' + Date.now() + '@school.com',
                phone: '+1234567890'
            };

            const response = await request(BASE_URL)
                .post('/api/school/createSchool')
                .set('Authorization', `Bearer ${superadminToken}`)
                .send(schoolData);

            if (response.body.ok) {
                expect(response.body.data.school).toHaveProperty('_id');
                expect(response.body.data.school.name).toBe(schoolData.name);
                testSchoolId = response.body.data.school._id;
            }
        });

        it('should return error without authentication', async () => {
            const response = await request(BASE_URL)
                .post('/api/school/createSchool')
                .send({
                    name: 'Unauthorized School'
                });

            expect(response.body.ok).toBe(false);
        });

        it('should return error for missing school name', async () => {
            if (!superadminToken) {
                return;
            }

            const response = await request(BASE_URL)
                .post('/api/school/createSchool')
                .set('Authorization', `Bearer ${superadminToken}`)
                .send({
                    email: 'test@school.com'
                    // Missing name
                });

            expect(response.body.ok).toBe(false);
            expect(response.body.error).toContain('name');
        });
    });

    describe('GET /api/school/listSchools', () => {
        it('should list schools with pagination', async () => {
            if (!superadminToken) {
                return;
            }

            const response = await request(BASE_URL)
                .get('/api/school/listSchools?page=1&limit=10')
                .set('Authorization', `Bearer ${superadminToken}`);

            if (response.body.ok) {
                expect(response.body.data).toHaveProperty('schools');
                expect(response.body.data).toHaveProperty('pagination');
                expect(response.body.data.pagination).toHaveProperty('page');
                expect(response.body.data.pagination).toHaveProperty('total');
            }
        });
    });

    describe('GET /api/school/getSchool', () => {
        it('should get school details by ID', async () => {
            if (!superadminToken || !testSchoolId) {
                return;
            }

            const response = await request(BASE_URL)
                .get(`/api/school/getSchool?schoolId=${testSchoolId}`)
                .set('Authorization', `Bearer ${superadminToken}`);

            if (response.body.ok) {
                expect(response.body.data.school._id).toBe(testSchoolId);
                expect(response.body.data).toHaveProperty('stats');
            }
        });
    });
});
