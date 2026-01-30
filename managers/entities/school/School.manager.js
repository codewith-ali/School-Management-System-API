const SchoolModel = require('../../../models/School.model');
const ClassroomModel = require('../../../models/Classroom.model');
const StudentModel = require('../../../models/Student.model');
const UserModel = require('../../../models/User.model');

module.exports = class School {

    constructor({ utils, cache, config, cortex, managers, validators } = {}) {
        this.config = config;
        this.cortex = cortex;
        this.validators = validators;
        this.cache = cache;
        this.utils = utils;
        
        // Expose these methods via HTTP API
        this.httpExposed = [
            'post=createSchool',
            'get=getSchool',
            'put=updateSchool',
            'delete=deleteSchool',
            'get=listSchools',
            'get=getSchoolStats'
        ];
    }

    /**
     * Create a new school (superadmin only)
     */
    async createSchool({ 
        name, 
        address, 
        phone, 
        email, 
        website, 
        principalName, 
        establishedYear,
        totalCapacity,
        description,
        __token 
    }) {
        try {
            // Only superadmin can create schools
            if (!__token || __token.role !== 'superadmin') {
                return { 
                    error: 'Only superadmins can create schools',
                    code: 403
                };
            }

            // Manual validation
            if (!name || name.length < 2) {
                return { 
                    error: 'School name is required and must be at least 2 characters',
                    code: 400
                };
            }

            if (email && !email.includes('@')) {
                return { 
                    error: 'Invalid email format',
                    code: 400
                };
            }

            // Check if school with same name already exists
            const existingSchool = await SchoolModel.findOne({ name });
            if (existingSchool) {
                return { 
                    error: 'School with this name already exists',
                    code: 409
                };
            }

            // Create school
            const newSchool = new SchoolModel({
                name,
                address,
                phone,
                email,
                website,
                principalName,
                establishedYear,
                totalCapacity,
                description,
                createdBy: __token.userId
            });

            await newSchool.save();

            return {
                school: newSchool,
                message: 'School created successfully'
            };

        } catch (error) {
            console.error('Create school error:', error);
            return { 
                error: 'Failed to create school',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Get school by ID
     */
    async getSchool({ schoolId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // School admins can only view their own school
            if (__token.role === 'school_admin' && __token.schoolId.toString() !== schoolId) {
                return { 
                    error: 'Not authorized to view this school',
                    code: 403
                };
            }

            // Manual validation
            if (!schoolId) {
                return { 
                    error: 'School ID is required',
                    code: 400
                };
            }

            const school = await SchoolModel.findById(schoolId)
                .populate('createdBy', 'username email')
                .populate('updatedBy', 'username email');

            if (!school) {
                return { 
                    error: 'School not found',
                    code: 404
                };
            }

            // Get additional stats
            const [classroomsCount, studentsCount, adminsCount] = await Promise.all([
                ClassroomModel.countDocuments({ schoolId, isActive: true }),
                StudentModel.countDocuments({ schoolId, status: 'active' }),
                UserModel.countDocuments({ schoolId, role: 'school_admin', isActive: true })
            ]);

            return {
                school: school.toObject(),
                stats: {
                    totalClassrooms: classroomsCount,
                    totalStudents: studentsCount,
                    totalAdmins: adminsCount
                }
            };

        } catch (error) {
            console.error('Get school error:', error);
            return { 
                error: 'Failed to get school',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Update school information
     */
    async updateSchool({ 
        schoolId, 
        name, 
        address, 
        phone, 
        email, 
        website, 
        principalName, 
        establishedYear,
        totalCapacity,
        description,
        isActive,
        __token 
    }) {
        try {
            // Only superadmin can update schools
            if (!__token || __token.role !== 'superadmin') {
                return { 
                    error: 'Only superadmins can update schools',
                    code: 403
                };
            }

            // Manual validation
            if (!schoolId) {
                return { 
                    error: 'School ID is required',
                    code: 400
                };
            }

            if (email && !email.includes('@')) {
                return { 
                    error: 'Invalid email format',
                    code: 400
                };
            }

            const school = await SchoolModel.findById(schoolId);

            if (!school) {
                return { 
                    error: 'School not found',
                    code: 404
                };
            }

            // Check if new name conflicts with existing school
            if (name && name !== school.name) {
                const existingSchool = await SchoolModel.findOne({ 
                    name, 
                    _id: { $ne: schoolId } 
                });
                if (existingSchool) {
                    return { 
                        error: 'School with this name already exists',
                        code: 409
                    };
                }
            }

            // Update fields
            if (name) school.name = name;
            if (address) school.address = address;
            if (phone) school.phone = phone;
            if (email) school.email = email;
            if (website) school.website = website;
            if (principalName) school.principalName = principalName;
            if (establishedYear) school.establishedYear = establishedYear;
            if (totalCapacity !== undefined) school.totalCapacity = totalCapacity;
            if (description) school.description = description;
            if (isActive !== undefined) school.isActive = isActive;
            school.updatedBy = __token.userId;

            await school.save();

            return {
                school,
                message: 'School updated successfully'
            };

        } catch (error) {
            console.error('Update school error:', error);
            return { 
                error: 'Failed to update school',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Delete school (soft delete by deactivating)
     */
    async deleteSchool({ schoolId, __token }) {
        try {
            // Only superadmin can delete schools
            if (!__token || __token.role !== 'superadmin') {
                return { 
                    error: 'Only superadmins can delete schools',
                    code: 403
                };
            }

            // Manual validation
            if (!schoolId) {
                return { 
                    error: 'School ID is required',
                    code: 400
                };
            }

            const school = await SchoolModel.findById(schoolId);

            if (!school) {
                return { 
                    error: 'School not found',
                    code: 404
                };
            }

            // Check if school has active students
            const activeStudentsCount = await StudentModel.countDocuments({ 
                schoolId, 
                status: 'active' 
            });

            if (activeStudentsCount > 0) {
                return { 
                    error: `Cannot delete school with ${activeStudentsCount} active students. Please transfer or graduate students first.`,
                    code: 409
                };
            }

            // Soft delete - deactivate instead of removing
            school.isActive = false;
            school.updatedBy = __token.userId;
            await school.save();

            // Also deactivate associated classrooms
            await ClassroomModel.updateMany(
                { schoolId },
                { isActive: false }
            );

            return {
                message: 'School deactivated successfully',
                school
            };

        } catch (error) {
            console.error('Delete school error:', error);
            return { 
                error: 'Failed to delete school',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * List all schools with pagination and filtering
     */
    async listSchools({ page = 1, limit = 20, search, isActive, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const query = {};

            // School admins can only see their own school
            if (__token.role === 'school_admin') {
                query._id = __token.schoolId;
            }

            // Apply filters
            if (isActive !== undefined) {
                query.isActive = isActive === 'true' || isActive === true;
            }

            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { principalName: { $regex: search, $options: 'i' } }
                ];
            }

            const skip = (page - 1) * limit;

            const [schools, total] = await Promise.all([
                SchoolModel.find(query)
                    .populate('createdBy', 'username email')
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limit),
                SchoolModel.countDocuments(query)
            ]);

            // Get stats for each school
            const schoolsWithStats = await Promise.all(
                schools.map(async (school) => {
                    const [classrooms, students, admins] = await Promise.all([
                        ClassroomModel.countDocuments({ schoolId: school._id, isActive: true }),
                        StudentModel.countDocuments({ schoolId: school._id, status: 'active' }),
                        UserModel.countDocuments({ schoolId: school._id, role: 'school_admin', isActive: true })
                    ]);

                    return {
                        ...school.toObject(),
                        stats: {
                            totalClassrooms: classrooms,
                            totalStudents: students,
                            totalAdmins: admins
                        }
                    };
                })
            );

            return {
                schools: schoolsWithStats,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            };

        } catch (error) {
            console.error('List schools error:', error);
            return { 
                error: 'Failed to list schools',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Get detailed statistics for a school
     */
    async getSchoolStats({ schoolId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // School admins can only view stats for their own school
            if (__token.role === 'school_admin' && __token.schoolId.toString() !== schoolId) {
                return { 
                    error: 'Not authorized to view these statistics',
                    code: 403
                };
            }

            const school = await SchoolModel.findById(schoolId);
            if (!school) {
                return { 
                    error: 'School not found',
                    code: 404
                };
            }

            // Get comprehensive stats
            const [
                totalClassrooms,
                activeClassrooms,
                totalStudents,
                activeStudents,
                transferredStudents,
                totalAdmins,
                classroomCapacity
            ] = await Promise.all([
                ClassroomModel.countDocuments({ schoolId }),
                ClassroomModel.countDocuments({ schoolId, isActive: true }),
                StudentModel.countDocuments({ schoolId }),
                StudentModel.countDocuments({ schoolId, status: 'active' }),
                StudentModel.countDocuments({ schoolId, status: 'transferred' }),
                UserModel.countDocuments({ schoolId, role: 'school_admin', isActive: true }),
                ClassroomModel.aggregate([
                    { $match: { schoolId: school._id, isActive: true } },
                    { $group: { 
                        _id: null, 
                        totalCapacity: { $sum: '$capacity' },
                        currentEnrollment: { $sum: '$currentEnrollment' }
                    }}
                ])
            ]);

            const capacityData = classroomCapacity[0] || { totalCapacity: 0, currentEnrollment: 0 };

            return {
                school: school.toObject(),
                statistics: {
                    classrooms: {
                        total: totalClassrooms,
                        active: activeClassrooms,
                        inactive: totalClassrooms - activeClassrooms
                    },
                    students: {
                        total: totalStudents,
                        active: activeStudents,
                        transferred: transferredStudents,
                        others: totalStudents - activeStudents - transferredStudents
                    },
                    administrators: totalAdmins,
                    capacity: {
                        total: capacityData.totalCapacity,
                        enrolled: capacityData.currentEnrollment,
                        available: capacityData.totalCapacity - capacityData.currentEnrollment,
                        utilizationRate: capacityData.totalCapacity > 0 
                            ? ((capacityData.currentEnrollment / capacityData.totalCapacity) * 100).toFixed(2) + '%'
                            : '0%'
                    }
                }
            };

        } catch (error) {
            console.error('Get school stats error:', error);
            return { 
                error: 'Failed to get school statistics',
                details: error.message,
                code: 500
            };
        }
    }
};
