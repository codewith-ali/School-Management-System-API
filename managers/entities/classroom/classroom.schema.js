module.exports = {
    createClassroom: [
        {
            model: 'label',
            path: 'name',
            required: true
        },
        {
            model: 'id',
            path: 'schoolId',
            required: true
        }
    ],
    updateClassroom: [
        {
            model: 'id',
            path: 'classroomId',
            required: true
        }
    ],
    getClassroom: [
        {
            model: 'id',
            path: 'classroomId',
            required: true
        }
    ],
    deleteClassroom: [
        {
            model: 'id',
            path: 'classroomId',
            required: true
        }
    ]
};
