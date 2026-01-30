module.exports = {
    createSchool: [
        {
            model: 'title',
            path: 'name',
            required: true
        }
    ],
    updateSchool: [
        {
            model: 'id',
            path: 'schoolId',
            required: true
        }
    ],
    getSchool: [
        {
            model: 'id',
            path: 'schoolId',
            required: true
        }
    ],
    deleteSchool: [
        {
            model: 'id',
            path: 'schoolId',
            required: true
        }
    ]
};
