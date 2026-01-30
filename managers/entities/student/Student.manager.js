const StudentModel = require('../../../models/Student.model');
const ClassroomModel = require('../../../models/Classroom.model');
const SchoolModel = require('../../../models/School.model');

module.exports = class Student {

    constructor({ utils, cache, config, cortex, managers, validators } = {}) {
        this.config = config;
        this.cortex = cortex;
        this.validators = validators;
        this.cache = cache;
        this.utils = utils;
        
        // Expose these methods via HTTP API
        this.httpExposed = [
            'post=createStudent',
            'get=getStudent',
            'put=updateStudent',
            'delete=deleteStudent',
            'get=listStudents',
            'post=enrollStudent',
            'post=transferStudent',
            'post=transferToAnotherSchool',
            'put=updateStatus',
            'get=getStudentHistory'
        ];
    }

    /**
     * Create a new student
     */
    async createStudent({ 
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth,
        gender,
        schoolId,
        classroomId,
        grade,
        guardianInfo,
        medicalInfo,
        address,
        previousSchool,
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

            // School admins can only create students for their school
            if (__token.role === 'school_admin' && __token.schoolId.toString() !== schoolId) {
                return { 
                    error: 'Not authorized to create student for this school',
                    code: 403
                };
            }

            // Manual validation
            if (!firstName || firstName.trim().length === 0) {
                return { 
                    error: 'First name is required',
                    code: 400
                };
            }

            if (!lastName || lastName.trim().length === 0) {
                return { 
                    error: 'Last name is required',
                    code: 400
                };
            }

            if (!dateOfBirth) {
                return { 
                    error: 'Date of birth is required',
                    code: 400
                };
            }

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

            // Verify school exists and is active
            const school = await SchoolModel.findById(schoolId);
            if (!school || !school.isActive) {
                return { 
                    error: 'School not found or inactive',
                    code: 404
                };
            }

            // If classroom is provided, verify it exists and has capacity
            if (classroomId) {
                const classroom = await ClassroomModel.findById(classroomId);
                if (!classroom) {
                    return { 
                        error: 'Classroom not found',
                        code: 404
                    };
                }

                if (classroom.schoolId.toString() !== schoolId) {
                    return { 
                        error: 'Classroom does not belong to the specified school',
                        code: 409
                    };
                }

                if (!classroom.isActive) {
                    return { 
                        error: 'Cannot enroll student in inactive classroom',
                        code: 409
                    };
                }

                if (classroom.currentEnrollment >= classroom.capacity) {
                    return { 
                        error: 'Classroom has reached maximum capacity',
                        code: 409
                    };
                }
            }

            // Check for duplicate email if provided
            if (email) {
                const existingStudent = await StudentModel.findOne({ email, status: 'active' });
                if (existingStudent) {
                    return { 
                        error: 'Student with this email already exists',
                        code: 409
                    };
                }
            }

            // Create student
            const newStudent = new StudentModel({
                firstName,
                lastName,
                email,
                phone,
                dateOfBirth: new Date(dateOfBirth),
                gender,
                schoolId,
                classroomId,
                grade,
                guardianInfo,
                medicalInfo,
                address,
                previousSchool,
                notes,
                createdBy: __token.userId
            });

            await newStudent.save();

            // Update classroom enrollment count if classroom is assigned
            if (classroomId) {
                await ClassroomModel.findByIdAndUpdate(
                    classroomId,
                    { $inc: { currentEnrollment: 1 } }
                );
            }

            return {
                student: newStudent,
                message: 'Student created successfully'
            };

        } catch (error) {
            console.error('Create student error:', error);
            return { 
                error: 'Failed to create student',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Get student by ID with full details
     */
    async getStudent({ studentId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Manual validation
            if (!studentId) {
                return { 
                    error: 'Student ID is required',
                    code: 400
                };
            }

            const student = await StudentModel.findById(studentId)
                .populate('schoolId', 'name address phone email')
                .populate('classroomId', 'name grade section capacity teacherName')
                .populate('createdBy', 'username email')
                .populate('updatedBy', 'username email');

            if (!student) {
                return { 
                    error: 'Student not found',
                    code: 404
                };
            }

            // School admins can only view students from their school
            if (__token.role === 'school_admin' && 
                student.schoolId._id.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to view this student',
                    code: 403
                };
            }

            return {
                student: student.toObject()
            };

        } catch (error) {
            console.error('Get student error:', error);
            return { 
                error: 'Failed to get student',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Update student information
     */
    async updateStudent({ 
        studentId,
        firstName,
        lastName,
        email,
        phone,
        gender,
        grade,
        guardianInfo,
        medicalInfo,
        address,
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

            // Manual validation
            if (!studentId) {
                return { 
                    error: 'Student ID is required',
                    code: 400
                };
            }

            if (email && !email.includes('@')) {
                return { 
                    error: 'Invalid email format',
                    code: 400
                };
            }

            const student = await StudentModel.findById(studentId);

            if (!student) {
                return { 
                    error: 'Student not found',
                    code: 404
                };
            }

            // School admins can only update students from their school
            if (__token.role === 'school_admin' && 
                student.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to update this student',
                    code: 403
                };
            }

            // Check for duplicate email if changing email
            if (email && email !== student.email) {
                const existingStudent = await StudentModel.findOne({ 
                    email, 
                    _id: { $ne: studentId },
                    status: 'active'
                });
                if (existingStudent) {
                    return { 
                        error: 'Another student with this email already exists',
                        code: 409
                    };
                }
            }

            // Update fields
            if (firstName) student.firstName = firstName;
            if (lastName) student.lastName = lastName;
            if (email) student.email = email;
            if (phone) student.phone = phone;
            if (gender) student.gender = gender;
            if (grade) student.grade = grade;
            if (guardianInfo) student.guardianInfo = { ...student.guardianInfo, ...guardianInfo };
            if (medicalInfo) student.medicalInfo = { ...student.medicalInfo, ...medicalInfo };
            if (address) student.address = { ...student.address, ...address };
            if (notes) student.notes = notes;
            student.updatedBy = __token.userId;

            await student.save();

            return {
                student,
                message: 'Student updated successfully'
            };

        } catch (error) {
            console.error('Update student error:', error);
            return { 
                error: 'Failed to update student',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Delete student (change status to withdrawn)
     */
    async deleteStudent({ studentId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Manual validation
            if (!studentId) {
                return { 
                    error: 'Student ID is required',
                    code: 400
                };
            }

            const student = await StudentModel.findById(studentId);

            if (!student) {
                return { 
                    error: 'Student not found',
                    code: 404
                };
            }

            // School admins can only delete students from their school
            if (__token.role === 'school_admin' && 
                student.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to delete this student',
                    code: 403
                };
            }

            const oldClassroomId = student.classroomId;

            // Update status to withdrawn
            student.status = 'withdrawn';
            student.classroomId = null;
            student.updatedBy = __token.userId;
            await student.save();

            // Decrease classroom enrollment if student was enrolled
            if (oldClassroomId) {
                await ClassroomModel.findByIdAndUpdate(
                    oldClassroomId,
                    { $inc: { currentEnrollment: -1 } }
                );
            }

            return {
                message: 'Student withdrawn successfully',
                student
            };

        } catch (error) {
            console.error('Delete student error:', error);
            return { 
                error: 'Failed to delete student',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * List students with pagination and filtering
     */
    async listStudents({ 
        schoolId,
        classroomId,
        status,
        grade,
        page = 1,
        limit = 20,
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

            // School admins can only see students from their school
            if (__token.role === 'school_admin') {
                query.schoolId = __token.schoolId;
            } else if (schoolId) {
                query.schoolId = schoolId;
            }

            // Apply filters
            if (classroomId) query.classroomId = classroomId;
            if (status) query.status = status;
            if (grade) query.grade = grade;

            if (search) {
                query.$or = [
                    { firstName: { $regex: search, $options: 'i' } },
                    { lastName: { $regex: search, $options: 'i' } },
                    { studentId: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ];
            }

            const skip = (page - 1) * limit;

            const [students, total] = await Promise.all([
                StudentModel.find(query)
                    .populate('schoolId', 'name')
                    .populate('classroomId', 'name grade section')
                    .sort({ lastName: 1, firstName: 1 })
                    .skip(skip)
                    .limit(limit),
                StudentModel.countDocuments(query)
            ]);

            return {
                students,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            };

        } catch (error) {
            console.error('List students error:', error);
            return { 
                error: 'Failed to list students',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Enroll student in a classroom
     */
    async enrollStudent({ studentId, classroomId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Manual validation
            if (!studentId) {
                return { 
                    error: 'Student ID is required',
                    code: 400
                };
            }

            if (!classroomId) {
                return { 
                    error: 'Classroom ID is required',
                    code: 400
                };
            }

            const student = await StudentModel.findById(studentId);
            if (!student) {
                return { 
                    error: 'Student not found',
                    code: 404
                };
            }

            // School admins can only enroll students from their school
            if (__token.role === 'school_admin' && 
                student.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to enroll this student',
                    code: 403
                };
            }

            if (student.status !== 'active') {
                return { 
                    error: 'Cannot enroll inactive student',
                    code: 409
                };
            }

            const classroom = await ClassroomModel.findById(classroomId);
            if (!classroom || !classroom.isActive) {
                return { 
                    error: 'Classroom not found or inactive',
                    code: 404
                };
            }

            // Verify classroom belongs to same school
            if (classroom.schoolId.toString() !== student.schoolId.toString()) {
                return { 
                    error: 'Classroom does not belong to student\'s school',
                    code: 409
                };
            }

            // Check if classroom has capacity
            if (classroom.currentEnrollment >= classroom.capacity) {
                return { 
                    error: 'Classroom has reached maximum capacity',
                    code: 409
                };
            }

            const oldClassroomId = student.classroomId;

            // If student is already in a classroom, decrease that classroom's count
            if (oldClassroomId) {
                await ClassroomModel.findByIdAndUpdate(
                    oldClassroomId,
                    { $inc: { currentEnrollment: -1 } }
                );
            }

            // Enroll student in new classroom
            student.classroomId = classroomId;
            student.grade = classroom.grade;
            student.updatedBy = __token.userId;

            // Add to transfer history if changing classrooms
            if (oldClassroomId && oldClassroomId.toString() !== classroomId) {
                student.transferHistory.push({
                    fromClassroomId: oldClassroomId,
                    toClassroomId: classroomId,
                    transferDate: new Date(),
                    reason: 'Classroom transfer',
                    processedBy: __token.userId
                });
            }

            await student.save();

            // Increase new classroom enrollment
            await ClassroomModel.findByIdAndUpdate(
                classroomId,
                { $inc: { currentEnrollment: 1 } }
            );

            return {
                student,
                message: 'Student enrolled successfully'
            };

        } catch (error) {
            console.error('Enroll student error:', error);
            return { 
                error: 'Failed to enroll student',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Transfer student within the same school (classroom to classroom)
     */
    async transferStudent({ studentId, toClassroomId, reason, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Manual validation
            if (!studentId) {
                return { 
                    error: 'Student ID is required',
                    code: 400
                };
            }

            if (!toClassroomId) {
                return { 
                    error: 'Destination classroom is required',
                    code: 400
                };
            }

            // Use enrollStudent for classroom transfers
            return await this.enrollStudent({ studentId, classroomId: toClassroomId, __token });

        } catch (error) {
            console.error('Transfer student error:', error);
            return { 
                error: 'Failed to transfer student',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Transfer student to another school
     */
    async transferToAnotherSchool({ studentId, toSchoolId, toClassroomId, reason, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const student = await StudentModel.findById(studentId);
            if (!student) {
                return { 
                    error: 'Student not found',
                    code: 404
                };
            }

            // School admins can only transfer students from their school
            if (__token.role === 'school_admin' && 
                student.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to transfer this student',
                    code: 403
                };
            }

            // Verify destination school exists
            const toSchool = await SchoolModel.findById(toSchoolId);
            if (!toSchool || !toSchool.isActive) {
                return { 
                    error: 'Destination school not found or inactive',
                    code: 404
                };
            }

            // If classroom is provided, verify it exists and belongs to destination school
            if (toClassroomId) {
                const toClassroom = await ClassroomModel.findById(toClassroomId);
                if (!toClassroom || !toClassroom.isActive) {
                    return { 
                        error: 'Destination classroom not found or inactive',
                        code: 404
                    };
                }

                if (toClassroom.schoolId.toString() !== toSchoolId) {
                    return { 
                        error: 'Classroom does not belong to destination school',
                        code: 409
                    };
                }

                if (toClassroom.currentEnrollment >= toClassroom.capacity) {
                    return { 
                        error: 'Destination classroom has reached maximum capacity',
                        code: 409
                    };
                }
            }

            const oldSchoolId = student.schoolId;
            const oldClassroomId = student.classroomId;

            // Decrease old classroom enrollment if student was enrolled
            if (oldClassroomId) {
                await ClassroomModel.findByIdAndUpdate(
                    oldClassroomId,
                    { $inc: { currentEnrollment: -1 } }
                );
            }

            // Update student
            student.schoolId = toSchoolId;
            student.classroomId = toClassroomId;
            student.status = 'transferred';
            student.updatedBy = __token.userId;

            // Add to transfer history
            student.transferHistory.push({
                fromSchoolId: oldSchoolId,
                toSchoolId: toSchoolId,
                fromClassroomId: oldClassroomId,
                toClassroomId: toClassroomId,
                transferDate: new Date(),
                reason: reason || 'School transfer',
                processedBy: __token.userId
            });

            await student.save();

            // Increase new classroom enrollment if classroom is assigned
            if (toClassroomId) {
                await ClassroomModel.findByIdAndUpdate(
                    toClassroomId,
                    { $inc: { currentEnrollment: 1 } }
                );
            }

            return {
                student,
                message: 'Student transferred to another school successfully'
            };

        } catch (error) {
            console.error('Transfer to another school error:', error);
            return { 
                error: 'Failed to transfer student to another school',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Update student status
     */
    async updateStatus({ studentId, status, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const validStatuses = ['active', 'transferred', 'graduated', 'withdrawn', 'suspended'];
            if (!validStatuses.includes(status)) {
                return { 
                    error: 'Invalid status',
                    code: 400
                };
            }

            const student = await StudentModel.findById(studentId);
            if (!student) {
                return { 
                    error: 'Student not found',
                    code: 404
                };
            }

            // School admins can only update students from their school
            if (__token.role === 'school_admin' && 
                student.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to update this student',
                    code: 403
                };
            }

            student.status = status;
            student.updatedBy = __token.userId;
            await student.save();

            return {
                student,
                message: `Student status updated to ${status}`
            };

        } catch (error) {
            console.error('Update status error:', error);
            return { 
                error: 'Failed to update student status',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Get student transfer history
     */
    async getStudentHistory({ studentId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const student = await StudentModel.findById(studentId)
                .populate('transferHistory.fromSchoolId', 'name')
                .populate('transferHistory.toSchoolId', 'name')
                .populate('transferHistory.fromClassroomId', 'name grade section')
                .populate('transferHistory.toClassroomId', 'name grade section')
                .populate('transferHistory.processedBy', 'username email');

            if (!student) {
                return { 
                    error: 'Student not found',
                    code: 404
                };
            }

            // School admins can only view history for students from their school
            if (__token.role === 'school_admin' && 
                student.schoolId.toString() !== __token.schoolId.toString()) {
                return { 
                    error: 'Not authorized to view this student\'s history',
                    code: 403
                };
            }

            return {
                student: {
                    id: student._id,
                    fullName: student.fullName,
                    studentId: student.studentId
                },
                transferHistory: student.transferHistory
            };

        } catch (error) {
            console.error('Get student history error:', error);
            return { 
                error: 'Failed to get student history',
                details: error.message,
                code: 500
            };
        }
    }
};
