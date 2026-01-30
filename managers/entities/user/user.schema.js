module.exports = {
    register: [
        {
            model: 'username',
            required: true
        },
        {
            model: 'email',
            required: true
        },
        {
            model: 'password',
            required: true
        }
    ],
    login: [
        {
            model: 'email',
            required: true
        },
        {
            model: 'password',
            required: true
        }
    ],
    createSchoolAdmin: [
        {
            model: 'username',
            required: true
        },
        {
            model: 'email',
            required: true
        },
        {
            model: 'password',
            required: true
        },
        {
            model: 'id',
            path: 'schoolId',
            required: true
        }
    ],
    updateUser: [
        {
            model: 'id',
            path: 'userId',
            required: true
        }
    ],
    changePassword: [
        {
            model: 'id',
            path: 'userId',
            required: true
        },
        {
            model: 'password',
            path: 'currentPassword',
            required: true
        },
        {
            model: 'password',
            path: 'newPassword',
            required: true
        }
    ]
};
