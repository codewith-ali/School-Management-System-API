/**
 * Authentication middleware - Verifies JWT token and extracts user data
 * This middleware checks for a valid token and decodes user information
 */
module.exports = ({ meta, config, managers }) => {
    return ({ req, res, next }) => {
        // Check if token exists in headers
        if (!req.headers.token && !req.headers.authorization) {
            console.log('[Auth] Token required but not found');
            return managers.responseDispatcher.dispatch(res, { 
                ok: false, 
                code: 401, 
                errors: 'Authentication required. Please provide a valid token.' 
            });
        }

        // Get token from headers (support both 'token' and 'authorization' headers)
        let token = req.headers.token || req.headers.authorization;
        
        // Remove 'Bearer ' prefix if present
        if (token && token.startsWith('Bearer ')) {
            token = token.substring(7);
        }

        let decoded = null;
        
        try {
            // Try to verify as short token first
            decoded = managers.token.verifyShortToken({ token });
            
            if (!decoded) {
                // If short token fails, try long token
                decoded = managers.token.verifyLongToken({ token });
            }

            if (!decoded) {
                console.log('[Auth] Failed to decode token - invalid token');
                return managers.responseDispatcher.dispatch(res, { 
                    ok: false, 
                    code: 401, 
                    errors: 'Invalid or expired token' 
                });
            }

            // Check if user data exists in decoded token
            if (!decoded.userId) {
                console.log('[Auth] Token is missing required user data');
                return managers.responseDispatcher.dispatch(res, { 
                    ok: false, 
                    code: 401, 
                    errors: 'Invalid token format' 
                });
            }

            // Pass decoded token data to next middleware/handler
            next(decoded);

        } catch (err) {
            console.log('[Auth] Token verification error:', err.message);
            return managers.responseDispatcher.dispatch(res, { 
                ok: false, 
                code: 401, 
                errors: 'Authentication failed. Invalid token.' 
            });
        }
    };
};
