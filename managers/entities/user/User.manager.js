const UserModel = require('../../../models/User.model');

module.exports = class User {

    constructor({ utils, cache, config, cortex, managers, validators } = {}) {
        this.config = config;
        this.cortex = cortex;
        this.validators = validators;
        this.tokenManager = managers.token;
        this.cache = cache;
        this.utils = utils;
        
        // Expose these methods via HTTP API
        this.httpExposed = [
            'post=register',
            'post=login',
            'post=createSchoolAdmin',
            'get=getProfile',
            'put=updateUser',
            'post=changePassword',
            'get=listUsers'
        ];
    }

    /**
     * Register a new user
     * First superadmin can self-register, subsequent require existing superadmin token
     */
    async register({ username, email, password, role, firstName, lastName, phone }) {
        try {
            // Basic validation (skip the validator, do it manually)
            if (!username || username.length < 3) {
                return { 
                    error: 'Username is required and must be at least 3 characters',
                    code: 400
                };
            }

            if (!email || !email.includes('@')) {
                return { 
                    error: 'Valid email is required',
                    code: 400
                };
            }

            if (!password || password.length < 6) {
                return { 
                    error: 'Password is required and must be at least 6 characters',
                    code: 400
                };
            }

            if (!role || !['superadmin', 'school_admin'].includes(role)) {
                return { 
                    error: 'Role is required and must be either "superadmin" or "school_admin"',
                    code: 400
                };
            }

            // Check if user already exists
            const existingUser = await UserModel.findOne({ 
                $or: [{ email }, { username }] 
            });
            
            if (existingUser) {
                return { 
                    error: 'User with this email or username already exists',
                    code: 409
                };
            }

            // Superadmin can only be created if no superadmin exists yet
            if (role === 'superadmin') {
                const superadminCount = await UserModel.countDocuments({ role: 'superadmin' });
                if (superadminCount > 0) {
                    return { 
                        error: 'Superadmin already exists. Only existing superadmins can create additional superadmins.',
                        code: 403
                    };
                }
            }

            // For school_admin, schoolId is required
            if (role === 'school_admin') {
                return { 
                    error: 'Use createSchoolAdmin endpoint to create school administrators',
                    code: 400
                };
            }

            // Create user
            const newUser = new UserModel({
                username,
                email,
                password, // Will be hashed by pre-save hook
                role,
                firstName,
                lastName,
                phone
            });

            await newUser.save();

            // Generate tokens
            const longToken = this.tokenManager.genLongToken({ 
                userId: newUser._id, 
                role: newUser.role,
                schoolId: newUser.schoolId 
            });

            const shortToken = this.tokenManager.genShortToken({ 
                userId: newUser._id, 
                role: newUser.role,
                schoolId: newUser.schoolId 
            });

            return {
                user: newUser.toSafeObject(),
                longToken,
                shortToken
            };

        } catch (error) {
            console.error('Register error:', error);
            console.error('Error stack:', error.stack);
            return { 
                error: 'Failed to register user',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Login with email and password
     */
    async login({ email, password }) {
        try {
            // Manual validation
            if (!email || !email.includes('@')) {
                return { 
                    error: 'Valid email is required',
                    code: 400
                };
            }

            if (!password) {
                return { 
                    error: 'Password is required',
                    code: 400
                };
            }

            // Find user by email
            const user = await UserModel.findOne({ email, isActive: true });
            
            if (!user) {
                return { 
                    error: 'Invalid email or password',
                    code: 401
                };
            }

            // Compare password
            const isPasswordValid = await user.comparePassword(password);
            
            if (!isPasswordValid) {
                return { 
                    error: 'Invalid email or password',
                    code: 401
                };
            }

            // Update last login
            user.lastLogin = new Date();
            await user.save();

            // Generate tokens
            const longToken = this.tokenManager.genLongToken({ 
                userId: user._id,
                role: user.role,
                schoolId: user.schoolId 
            });

            const shortToken = this.tokenManager.genShortToken({ 
                userId: user._id,
                role: user.role,
                schoolId: user.schoolId 
            });

            return {
                user: user.toSafeObject(),
                longToken,
                shortToken
            };

        } catch (error) {
            console.error('Login error:', error);
            return { 
                error: 'Failed to login',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Create a school administrator (superadmin only)
     */
    async createSchoolAdmin({ username, email, password, schoolId, firstName, lastName, phone, __token }) {
        try {
            // Only superadmin can create school admins
            if (!__token || __token.role !== 'superadmin') {
                return { 
                    error: 'Only superadmins can create school administrators',
                    code: 403
                };
            }

            // Manual validation
            if (!username || username.length < 3) {
                return { 
                    error: 'Username is required and must be at least 3 characters',
                    code: 400
                };
            }

            if (!email || !email.includes('@')) {
                return { 
                    error: 'Valid email is required',
                    code: 400
                };
            }

            if (!password || password.length < 6) {
                return { 
                    error: 'Password is required and must be at least 6 characters',
                    code: 400
                };
            }

            if (!schoolId) {
                return { 
                    error: 'School ID is required',
                    code: 400
                };
            }

            // Check if user already exists
            const existingUser = await UserModel.findOne({ 
                $or: [{ email }, { username }] 
            });
            
            if (existingUser) {
                return { 
                    error: 'User with this email or username already exists',
                    code: 409
                };
            }

            // Verify school exists
            const SchoolModel = require('../../../models/School.model');
            const school = await SchoolModel.findById(schoolId);
            
            if (!school) {
                return { 
                    error: 'School not found',
                    code: 404
                };
            }

            // Create school admin
            const newUser = new UserModel({
                username,
                email,
                password,
                role: 'school_admin',
                schoolId,
                firstName,
                lastName,
                phone,
                createdBy: __token.userId
            });

            await newUser.save();

            // Generate tokens
            const longToken = this.tokenManager.genLongToken({ 
                userId: newUser._id,
                role: newUser.role,
                schoolId: newUser.schoolId 
            });

            const shortToken = this.tokenManager.genShortToken({ 
                userId: newUser._id,
                role: newUser.role,
                schoolId: newUser.schoolId 
            });

            return {
                user: newUser.toSafeObject(),
                longToken,
                shortToken
            };

        } catch (error) {
            console.error('Create school admin error:', error);
            return { 
                error: 'Failed to create school administrator',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Get user profile
     */
    async getProfile({ __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const user = await UserModel.findById(__token.userId)
                .populate('schoolId', 'name email phone')
                .select('-password');

            if (!user) {
                return { 
                    error: 'User not found',
                    code: 404
                };
            }

            return { user };

        } catch (error) {
            console.error('Get profile error:', error);
            return { 
                error: 'Failed to get profile',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Update user information
     */
    async updateUser({ userId, email, firstName, lastName, phone, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Users can update their own profile or superadmin can update anyone
            if (__token.userId !== userId && __token.role !== 'superadmin') {
                return { 
                    error: 'Not authorized to update this user',
                    code: 403
                };
            }

            // Manual validation
            if (!userId) {
                return { 
                    error: 'User ID is required',
                    code: 400
                };
            }

            if (email && !email.includes('@')) {
                return { 
                    error: 'Invalid email format',
                    code: 400
                };
            }

            const user = await UserModel.findById(userId);
            
            if (!user) {
                return { 
                    error: 'User not found',
                    code: 404
                };
            }

            // Update fields
            if (email) user.email = email;
            if (firstName) user.firstName = firstName;
            if (lastName) user.lastName = lastName;
            if (phone) user.phone = phone;
            user.updatedBy = __token.userId;

            await user.save();

            return { 
                user: user.toSafeObject(),
                message: 'User updated successfully'
            };

        } catch (error) {
            console.error('Update user error:', error);
            return { 
                error: 'Failed to update user',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * Change user password
     */
    async changePassword({ userId, currentPassword, newPassword, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            // Users can only change their own password
            if (__token.userId !== userId) {
                return { 
                    error: 'Not authorized to change this password',
                    code: 403
                };
            }

            // Manual validation
            if (!userId) {
                return { 
                    error: 'User ID is required',
                    code: 400
                };
            }

            if (!currentPassword) {
                return { 
                    error: 'Current password is required',
                    code: 400
                };
            }

            if (!newPassword || newPassword.length < 6) {
                return { 
                    error: 'New password is required and must be at least 6 characters',
                    code: 400
                };
            }

            const user = await UserModel.findById(userId);
            
            if (!user) {
                return { 
                    error: 'User not found',
                    code: 404
                };
            }

            // Verify current password
            const isPasswordValid = await user.comparePassword(currentPassword);
            
            if (!isPasswordValid) {
                return { 
                    error: 'Current password is incorrect',
                    code: 401
                };
            }

            // Update password
            user.password = newPassword; // Will be hashed by pre-save hook
            user.updatedBy = __token.userId;
            await user.save();

            return { 
                message: 'Password changed successfully'
            };

        } catch (error) {
            console.error('Change password error:', error);
            return { 
                error: 'Failed to change password',
                details: error.message,
                code: 500
            };
        }
    }

    /**
     * List users (with role-based filtering)
     */
    async listUsers({ page = 1, limit = 20, role, schoolId, __token }) {
        try {
            if (!__token) {
                return { 
                    error: 'Authentication required',
                    code: 401
                };
            }

            const query = { isActive: true };

            // School admins can only see users from their school
            if (__token.role === 'school_admin') {
                query.schoolId = __token.schoolId;
            }

            // Apply filters
            if (role) query.role = role;
            if (schoolId && __token.role === 'superadmin') {
                query.schoolId = schoolId;
            }

            const skip = (page - 1) * limit;
            
            const [users, total] = await Promise.all([
                UserModel.find(query)
                    .populate('schoolId', 'name')
                    .select('-password')
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limit),
                UserModel.countDocuments(query)
            ]);

            return {
                users,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            };

        } catch (error) {
            console.error('List users error:', error);
            return { 
                error: 'Failed to list users',
                details: error.message,
                code: 500
            };
        }
    }
};
