module.exports = ({ meta, config, managers }) => {
    return ({req, res, next}) => {
        if (!req.headers.token && !req.headers.authorization) {
            // Only log in development mode
            if (process.env.ENV === 'development') {
                console.log('[Auth] Token required but not found');
            }
            return managers.responseDispatcher.dispatch(res, {ok: false, code: 401, errors: 'unauthorized'});
        }
        
        let token = req.headers.token || req.headers.authorization;
        
        // Remove 'Bearer ' prefix if present
        if (token && token.startsWith('Bearer ')) {
            token = token.substring(7);
        }
        
        let decoded = null;
        try {
            decoded = managers.token.verifyShortToken({token});
            if (!decoded) {
                decoded = managers.token.verifyLongToken({token});
            }
            if (!decoded) {
                return managers.responseDispatcher.dispatch(res, {ok: false, code: 401, errors: 'unauthorized'});
            }
        } catch(err) {
            return managers.responseDispatcher.dispatch(res, {ok: false, code: 401, errors: 'unauthorized'});
        }
    
        next(decoded);
    };
};