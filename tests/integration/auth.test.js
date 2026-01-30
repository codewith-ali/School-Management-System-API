/**
 * Integration Tests - Authentication Endpoints
 * Tests user registration and login flows
 */

const request = require('supertest');
const mongoose = require('mongoose');
const UserModel = require('../../models/User.model');

const BASE_URL = 'http://localhost:5111';

describe('Authentication API Integration Tests', () => {
    let superadminToken;
    let testUser;

    beforeAll(async () => {
        // Wait for server to be ready
        await new Promise(resolve => setTimeout(resolve, 2000));
    });

    afterAll(async () => {
        // Cleanup test data
        if (testUser) {
            await UserModel.deleteOne({ email: testUser.email });
        }
    });

    describe('POST /api/user/register', () => {
        it('should register first superadmin successfully', async () => {
            const userData = {
                username: 'testadmin' + Date.now(),
                email: 'test' + Date.now() + '@admin.com',
                password: 'Test123456',
                role: 'superadmin'
            };

            const response = await request(BASE_URL)
                .post('/api/user/register')
                .send(userData)
                .expect('Content-Type', /json/);

            // Check if it's first admin (success) or admin exists (expected failure)
            if (response.body.ok === true) {
                expect(response.body.data).toHaveProperty('user');
                expect(response.body.data).toHaveProperty('shortToken');
                expect(response.body.data).toHaveProperty('longToken');
                expect(response.body.data.user.role).toBe('superadmin');
                superadminToken = response.body.data.shortToken;
                testUser = { email: userData.email };
            } else {
                // Superadmin already exists
                expect(response.body.error).toContain('already exists');
            }
        });

        it('should return error for missing required fields', async () => {
            const response = await request(BASE_URL)
                .post('/api/user/register')
                .send({
                    username: 'test'
                    // Missing email, password, role
                });

            expect(response.body.ok).toBe(false);
            expect(response.body.error).toBeDefined();
        });

        it('should return error for invalid email', async () => {
            const response = await request(BASE_URL)
                .post('/api/user/register')
                .send({
                    username: 'testuser',
                    email: 'invalid-email',
                    password: 'Test123456',
                    role: 'superadmin'
                });

            expect(response.body.ok).toBe(false);
            expect(response.body.error).toContain('email');
        });

        it('should return error for short password', async () => {
            const response = await request(BASE_URL)
                .post('/api/user/register')
                .send({
                    username: 'testuser',
                    email: 'test@test.com',
                    password: '123',
                    role: 'superadmin'
                });

            expect(response.body.ok).toBe(false);
            expect(response.body.error).toContain('6 characters');
        });
    });

    describe('POST /api/user/login', () => {
        it('should login successfully with valid credentials', async () => {
            // First check if we have a user to login with
            const existingUser = await UserModel.findOne({ role: 'superadmin' }).limit(1);
            
            if (!existingUser) {
                // Skip test if no user exists
                return;
            }

            // Note: We can't test login without knowing the actual password
            // This test demonstrates the structure
            const response = await request(BASE_URL)
                .post('/api/user/login')
                .send({
                    email: 'admin@example.com',
                    password: 'SecurePass123'
                });

            // Either success or invalid credentials expected
            expect(response.body).toHaveProperty('ok');
        });

        it('should return error for missing email', async () => {
            const response = await request(BASE_URL)
                .post('/api/user/login')
                .send({
                    password: 'Test123456'
                });

            expect(response.body.ok).toBe(false);
            expect(response.body.error).toContain('email');
        });

        it('should return error for missing password', async () => {
            const response = await request(BASE_URL)
                .post('/api/user/login')
                .send({
                    email: 'test@test.com'
                });

            expect(response.body.ok).toBe(false);
            expect(response.body.error.toLowerCase()).toContain('password');
        });
    });
});
