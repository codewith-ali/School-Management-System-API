/**
 * School Admin authorization middleware
 * Ensures user is either a superadmin or school_admin
 * Must be used after __auth or __token middleware
 */
module.exports = ({ meta, config, managers }) => {
    return ({ req, res, next }) => {
        // Check if token exists in headers
        if (!req.headers.token && !req.headers.authorization) {
            console.log('[SchoolAdmin] Token required but not found');
            return managers.responseDispatcher.dispatch(res, { 
                ok: false, 
                code: 401, 
                errors: 'Authentication required' 
            });
        }

        // Get token from headers
        let token = req.headers.token || req.headers.authorization;
        
        // Remove 'Bearer ' prefix if present
        if (token && token.startsWith('Bearer ')) {
            token = token.substring(7);
        }

        let decoded = null;
        
        try {
            // Verify token
            decoded = managers.token.verifyShortToken({ token });
            
            if (!decoded) {
                decoded = managers.token.verifyLongToken({ token });
            }

            if (!decoded) {
                console.log('[SchoolAdmin] Failed to decode token');
                return managers.responseDispatcher.dispatch(res, { 
                    ok: false, 
                    code: 401, 
                    errors: 'Invalid or expired token' 
                });
            }

            // Check if user has superadmin or school_admin role
            const allowedRoles = ['superadmin', 'school_admin'];
            if (!allowedRoles.includes(decoded.role)) {
                console.log('[SchoolAdmin] Access denied - user is not authorized');
                return managers.responseDispatcher.dispatch(res, { 
                    ok: false, 
                    code: 403, 
                    errors: 'Access denied. School administrator privileges required.' 
                });
            }

            // School admins must have a schoolId
            if (decoded.role === 'school_admin' && !decoded.schoolId) {
                console.log('[SchoolAdmin] School admin token is missing schoolId');
                return managers.responseDispatcher.dispatch(res, { 
                    ok: false, 
                    code: 403, 
                    errors: 'Invalid school administrator token' 
                });
            }

            // Pass decoded token to next middleware/handler
            next(decoded);

        } catch (err) {
            console.log('[SchoolAdmin] Authorization error:', err.message);
            return managers.responseDispatcher.dispatch(res, { 
                ok: false, 
                code: 401, 
                errors: 'Authorization failed' 
            });
        }
    };
};
