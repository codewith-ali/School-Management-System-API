/**
 * Unit Tests - Database Models
 * Tests Mongoose models and schemas
 */

const UserModel = require('../../models/User.model');
const SchoolModel = require('../../models/School.model');
const ClassroomModel = require('../../models/Classroom.model');
const StudentModel = require('../../models/Student.model');

describe('Database Models Unit Tests', () => {
    describe('User Model', () => {
        it('should have required fields defined', () => {
            const schema = UserModel.schema.obj;
            expect(schema).toHaveProperty('username');
            expect(schema).toHaveProperty('email');
            expect(schema).toHaveProperty('password');
            expect(schema).toHaveProperty('role');
        });

        it('should have role enum values', () => {
            const roleEnum = UserModel.schema.path('role').enumValues;
            expect(roleEnum).toContain('superadmin');
            expect(roleEnum).toContain('school_admin');
        });

        it('should require schoolId for school_admin role', () => {
            const schoolIdField = UserModel.schema.path('schoolId');
            expect(schoolIdField.options.required).toBeDefined();
        });
    });

    describe('School Model', () => {
        it('should have required fields', () => {
            const schema = SchoolModel.schema.obj;
            expect(schema).toHaveProperty('name');
            expect(schema).toHaveProperty('address');
            expect(schema).toHaveProperty('isActive');
        });

        it('should have default isActive value', () => {
            const isActiveField = SchoolModel.schema.path('isActive');
            expect(isActiveField.defaultValue).toBe(true);
        });

        it('should validate establishedYear range', () => {
            const yearField = SchoolModel.schema.path('establishedYear');
            expect(yearField.options.min).toBe(1800);
        });
    });

    describe('Classroom Model', () => {
        it('should have virtual field for availableSeats', () => {
            const virtuals = ClassroomModel.schema.virtuals;
            expect(virtuals).toHaveProperty('availableSeats');
        });

        it('should have required capacity field', () => {
            const capacityField = ClassroomModel.schema.path('capacity');
            expect(capacityField.isRequired).toBe(true);
        });

        it('should have resources array', () => {
            const resourcesField = ClassroomModel.schema.path('resources');
            expect(resourcesField.instance).toBe('Array');
        });
    });

    describe('Student Model', () => {
        it('should have virtual field for fullName', () => {
            const virtuals = StudentModel.schema.virtuals;
            expect(virtuals).toHaveProperty('fullName');
        });

        it('should have virtual field for age', () => {
            const virtuals = StudentModel.schema.virtuals;
            expect(virtuals).toHaveProperty('age');
        });

        it('should have status enum', () => {
            const statusEnum = StudentModel.schema.path('status').enumValues;
            expect(statusEnum).toContain('active');
            expect(statusEnum).toContain('transferred');
            expect(statusEnum).toContain('graduated');
            expect(statusEnum).toContain('withdrawn');
            expect(statusEnum).toContain('suspended');
        });

        it('should have transfer history array', () => {
            const historyField = StudentModel.schema.path('transferHistory');
            expect(historyField.instance).toBe('Array');
        });
    });
});
