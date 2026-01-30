const ClassroomModel = require('../../../models/Classroom.model');
const SchoolModel = require('../../../models/School.model');
const StudentModel = require('../../../models/Student.model');

module.exports = class Classroom {

    constructor({ utils, cache, config, cortex, managers, validators } = {}) {
        this.config = config;
        this.cortex = cortex;
        this.validators = validators;
        this.cache = cache;
        this.utils = utils;
        
        // Expose these methods via HTTP API
        this.httpExposed = [
            'post=createClassroom',
            'get=getClassroom',
            'put=updateClassroom',
            'delete=deleteClassroom',
            'get=listClassrooms',
            'post=addResource',
            'put=updateResource',
            'delete=removeResource'
        ];
    }

    /**
     * Create a new classroom
     */
    async createClassroom({ 
        name,
        schoolId,
        grade,
        section,
        capacity,
        roomNumber,
        floor,
        resources,
        facilities,
        schedule,
        teacherName,
        teacherEmail,
        academicYear,
        notes,
        __token 
    }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Validate authorization - school admins can only create for their school
            if (__token.role === 'school_admin' && __token.schoolId.toString() !== schoolId) {
                return { 
                    error: 'Not authorized to create classroom for this school',
                    code: 403
                };
            }

            // Manual validation
            if (!name || name.trim().length === 0) {
                return { 
                    error: 'Classroom name is required',
                    code: 400
                };
            }

            if (!schoolId) {
                return { 
                    error: 'School ID is required',
                    code: 400
                };
            }

            if (!capacity || capacity < 1 || capacity > 200) {
                return { 
                    error: 'Capacity is required and must be between 1 and 200',
                    code: 400
                };
            }

            // Verify school exists
            const school = await SchoolModel.findById(schoolId);
            if (!school) {
                return { 
                    error: 'School not found',
                    code: 404
                };
            }

            if (!school.isActive) {
                return { 
                    error: 'Cannot create classroom for inactive school',
                    code: 409
                };
            }

            // Check for duplicate classroom name in the same school
            const existingClassroom = await ClassroomModel.findOne({ 
                schoolId, 
                name, 
                grade, 
                section 
            });

            if (existingClassroom) {
                return { 
                    error: 'Classroom with this name, grade, and section already exists in this school',
                    code: 409
                };
            }

            // Create classroom
            const newClassroom = new ClassroomModel({
                name,
                schoolId,
                grade,
                section,
                capacity,
                roomNumber,
                floor,
                resources: resources || [],
                facilities: facilities || [],
                schedule,
                teacherName,
                teacherEmail,
                academicYear,
                notes,
                createdBy: __token.userId
            });

            await newClassroom.save();

            return {
                classroom: newClassroom,
                message: 'Classroom created successfully'
            };

        } catch (error) {
            console.error('Create classroom error:', error);
            return { 
                error: 'Failed to create classroom',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Get classroom by ID with student details
     */
    async getClassroom({ classroomId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Manual validation
            if (!classroomId) {
                return { 
                    error: 'Classroom ID is required',
                    code: 400
                };
            }

            const classroom = await ClassroomModel.findById(classroomId)
                .populate('schoolId', 'name address phone email')
                .populate('createdBy', 'username email')
                .populate('updatedBy', 'username email');

            if (!classroom) {
                return { 
                    error: 'Classroom not found',
                    code: 404
                };
            }

            // School admins can only view classrooms from their school
            if (__token.role === 'school_admin' && 
                classroom.schoolId._id.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to view this classroom',
                    code: 403
                };
            }

            // Get students in this classroom
            const students = await StudentModel.find({ 
                classroomId, 
                status: 'active' 
            }).select('firstName lastName studentId email grade');

            return {
                classroom: classroom.toObject(),
                students,
                enrollment: {
                    current: classroom.currentEnrollment,
                    capacity: classroom.capacity,
                    available: classroom.availableSeats,
                    utilizationRate: ((classroom.currentEnrollment / classroom.capacity) * 100).toFixed(2) + '%'
                }
            };

        } catch (error) {
            console.error('Get classroom error:', error);
            return { 
                error: 'Failed to get classroom',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Update classroom information
     */
    async updateClassroom({ 
        classroomId,
        name,
        grade,
        section,
        capacity,
        roomNumber,
        floor,
        facilities,
        schedule,
        teacherName,
        teacherEmail,
        academicYear,
        notes,
        isActive,
        __token 
    }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Manual validation
            if (!classroomId) {
                return { 
                    error: 'Classroom ID is required',
                    code: 400
                };
            }

            if (capacity && (capacity < 1 || capacity > 200)) {
                return { 
                    error: 'Capacity must be between 1 and 200',
                    code: 400
                };
            }

            const classroom = await ClassroomModel.findById(classroomId);

            if (!classroom) {
                return { 
                    error: 'Classroom not found',
                    code: 404
                };
            }

            // School admins can only update classrooms from their school
            if (__token.role === 'school_admin' && 
                classroom.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to update this classroom',
                    code: 403
                };
            }

            // If reducing capacity, ensure it doesn't go below current enrollment
            if (capacity && capacity < classroom.currentEnrollment) {
                return { 
                    error: `Cannot reduce capacity below current enrollment (${classroom.currentEnrollment})`,
                    code: 409
                };
            }

            // Update fields
            if (name) classroom.name = name;
            if (grade) classroom.grade = grade;
            if (section) classroom.section = section;
            if (capacity) classroom.capacity = capacity;
            if (roomNumber) classroom.roomNumber = roomNumber;
            if (floor !== undefined) classroom.floor = floor;
            if (facilities) classroom.facilities = facilities;
            if (schedule) classroom.schedule = schedule;
            if (teacherName) classroom.teacherName = teacherName;
            if (teacherEmail) classroom.teacherEmail = teacherEmail;
            if (academicYear) classroom.academicYear = academicYear;
            if (notes) classroom.notes = notes;
            if (isActive !== undefined) classroom.isActive = isActive;
            classroom.updatedBy = __token.userId;

            await classroom.save();

            return {
                classroom,
                message: 'Classroom updated successfully'
            };

        } catch (error) {
            console.error('Update classroom error:', error);
            return { 
                error: 'Failed to update classroom',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Delete classroom (soft delete)
     */
    async deleteClassroom({ classroomId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Manual validation
            if (!classroomId) {
                return { 
                    error: 'Classroom ID is required',
                    code: 400
                };
            }

            const classroom = await ClassroomModel.findById(classroomId);

            if (!classroom) {
                return { 
                    error: 'Classroom not found',
                    code: 404
                };
            }

            // School admins can only delete classrooms from their school
            if (__token.role === 'school_admin' && 
                classroom.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to delete this classroom',
                    code: 403
                };
            }

            // Check if classroom has active students
            const activeStudentsCount = await StudentModel.countDocuments({ 
                classroomId, 
                status: 'active' 
            });

            if (activeStudentsCount > 0) {
                return { 
                    error: `Cannot delete classroom with ${activeStudentsCount} active students. Please transfer students first.`,
                    code: 409
                };
            }

            // Soft delete - deactivate instead of removing
            classroom.isActive = false;
            classroom.updatedBy = __token.userId;
            await classroom.save();

            return {
                message: 'Classroom deactivated successfully',
                classroom
            };

        } catch (error) {
            console.error('Delete classroom error:', error);
            return { 
                error: 'Failed to delete classroom',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * List classrooms with pagination and filtering
     */
    async listClassrooms({ 
        schoolId, 
        page = 1, 
        limit = 20, 
        grade, 
        section, 
        isActive, 
        search,
        __token 
    }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const query = {};

            // School admins can only see classrooms from their school
            if (__token.role === 'school_admin') {
                query.schoolId = __token.schoolId;
            } else if (schoolId) {
                query.schoolId = schoolId;
            }

            // Apply filters
            if (grade) query.grade = grade;
            if (section) query.section = section;
            if (isActive !== undefined) {
                query.isActive = isActive === 'true' || isActive === true;
            }

            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { teacherName: { $regex: search, $options: 'i' } },
                    { roomNumber: { $regex: search, $options: 'i' } }
                ];
            }

            const skip = (page - 1) * limit;

            const [classrooms, total] = await Promise.all([
                ClassroomModel.find(query)
                    .populate('schoolId', 'name')
                    .sort({ grade: 1, section: 1, name: 1 })
                    .skip(skip)
                    .limit(limit),
                ClassroomModel.countDocuments(query)
            ]);

            return {
                classrooms,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            };

        } catch (error) {
            console.error('List classrooms error:', error);
            return { 
                error: 'Failed to list classrooms',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Add resource to classroom
     */
    async addResource({ classroomId, resourceName, quantity, condition, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const classroom = await ClassroomModel.findById(classroomId);

            if (!classroom) {
                return { 
                    error: 'Classroom not found',
                    code: 404
                };
            }

            // School admins can only modify classrooms from their school
            if (__token.role === 'school_admin' && 
                classroom.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to modify this classroom',
                    code: 403
                };
            }

            // Add resource
            classroom.resources.push({
                name: resourceName,
                quantity: quantity || 1,
                condition: condition || 'good'
            });

            classroom.updatedBy = __token.userId;
            await classroom.save();

            return {
                classroom,
                message: 'Resource added successfully'
            };

        } catch (error) {
            console.error('Add resource error:', error);
            return { 
                error: 'Failed to add resource',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Update resource in classroom
     */
    async updateResource({ classroomId, resourceId, resourceName, quantity, condition, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const classroom = await ClassroomModel.findById(classroomId);

            if (!classroom) {
                return { 
                    error: 'Classroom not found',
                    code: 404
                };
            }

            // School admins can only modify classrooms from their school
            if (__token.role === 'school_admin' && 
                classroom.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to modify this classroom',
                    code: 403
                };
            }

            // Find and update resource
            const resource = classroom.resources.id(resourceId);
            if (!resource) {
                return { 
                    error: 'Resource not found',
                    code: 404
                };
            }

            if (resourceName) resource.name = resourceName;
            if (quantity !== undefined) resource.quantity = quantity;
            if (condition) resource.condition = condition;

            classroom.updatedBy = __token.userId;
            await classroom.save();

            return {
                classroom,
                message: 'Resource updated successfully'
            };

        } catch (error) {
            console.error('Update resource error:', error);
            return { 
                error: 'Failed to update resource',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Remove resource from classroom
     */
    async removeResource({ classroomId, resourceId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const classroom = await ClassroomModel.findById(classroomId);

            if (!classroom) {
                return { 
                    error: 'Classroom not found',
                    code: 404
                };
            }

            // School admins can only modify classrooms from their school
            if (__token.role === 'school_admin' && 
                classroom.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to modify this classroom',
                    code: 403
                };
            }

            // Remove resource
            classroom.resources.pull(resourceId);
            classroom.updatedBy = __token.userId;
            await classroom.save();

            return {
                classroom,
                message: 'Resource removed successfully'
            };

        } catch (error) {
            console.error('Remove resource error:', error);
            return { 
                error: 'Failed to remove resource',
                details: error.message,
                code: 500
            };
        }
    }
};
