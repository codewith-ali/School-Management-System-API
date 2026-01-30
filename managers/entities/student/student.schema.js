module.exports = {
    createStudent: [
        {
            model: 'text',
            path: 'firstName',
            required: true
        },
        {
            model: 'text',
            path: 'lastName',
            required: true
        },
        {
            model: 'id',
            path: 'schoolId',
            required: true
        }
    ],
    updateStudent: [
        {
            model: 'id',
            path: 'studentId',
            required: true
        }
    ],
    getStudent: [
        {
            model: 'id',
            path: 'studentId',
            required: true
        }
    ],
    deleteStudent: [
        {
            model: 'id',
            path: 'studentId',
            required: true
        }
    ],
    enrollStudent: [
        {
            model: 'id',
            path: 'studentId',
            required: true
        },
        {
            model: 'id',
            path: 'classroomId',
            required: true
        }
    ],
    transferStudent: [
        {
            model: 'id',
            path: 'studentId',
            required: true
        }
    ]
};
