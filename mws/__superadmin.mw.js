/**
 * Superadmin authorization middleware
 * Ensures only users with superadmin role can access the endpoint
 * Must be used after __auth or __token middleware
 */
module.exports = ({ meta, config, managers }) => {
    return ({ req, res, next }) => {
        // Check if token exists in headers
        if (!req.headers.token && !req.headers.authorization) {
            console.log('[Superadmin] Token required but not found');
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
                console.log('[Superadmin] Failed to decode token');
                return managers.responseDispatcher.dispatch(res, { 
                    ok: false, 
                    code: 401, 
                    errors: 'Invalid or expired token' 
                });
            }

            // Check if user has superadmin role
            if (decoded.role !== 'superadmin') {
                console.log('[Superadmin] Access denied - user is not a superadmin');
                return managers.responseDispatcher.dispatch(res, { 
                    ok: false, 
                    code: 403, 
                    errors: 'Access denied. Superadmin privileges required.' 
                });
            }

            // Pass decoded token to next middleware/handler
            next(decoded);

        } catch (err) {
            console.log('[Superadmin] Authorization error:', err.message);
            return managers.responseDispatcher.dispatch(res, { 
                ok: false, 
                code: 401, 
                errors: 'Authorization failed' 
            });
        }
    };
};
