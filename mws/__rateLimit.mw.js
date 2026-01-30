/**
 * Rate limiting middleware
 * Prevents abuse by limiting the number of requests from a single IP/user
 */

// In-memory store for rate limiting (in production, use Redis)
const requestCounts = new Map();

module.exports = ({ meta, config, managers }) => {
    return ({ req, res, next }) => {
        // Get identifier (IP address or user ID if authenticated)
        let identifier = req.ip || req.connection.remoteAddress;
        
        // Try to get user ID from token if available
        if (req.headers.token || req.headers.authorization) {
            let token = req.headers.token || req.headers.authorization;
            if (token && token.startsWith('Bearer ')) {
                token = token.substring(7);
            }
            
            try {
                let decoded = managers.token.verifyShortToken({ token }) || 
                             managers.token.verifyLongToken({ token });
                if (decoded && decoded.userId) {
                    identifier = decoded.userId;
                }
            } catch (err) {
                // Continue with IP-based rate limiting
            }
        }

        // Get rate limit configuration from environment or use defaults
        const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000; // 15 minutes
        const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100;

        const now = Date.now();
        const windowStart = now - windowMs;

        // Get or initialize request data for this identifier
        let requestData = requestCounts.get(identifier);
        
        if (!requestData) {
            requestData = {
                count: 0,
                resetTime: now + windowMs,
                requests: []
            };
        }

        // Remove old requests outside the window
        requestData.requests = requestData.requests.filter(time => time > windowStart);
        requestData.count = requestData.requests.length;

        // Check if limit is exceeded
        if (requestData.count >= maxRequests) {
            const retryAfter = Math.ceil((requestData.resetTime - now) / 1000);
            
            res.setHeader('X-RateLimit-Limit', maxRequests);
            res.setHeader('X-RateLimit-Remaining', 0);
            res.setHeader('X-RateLimit-Reset', requestData.resetTime);
            res.setHeader('Retry-After', retryAfter);

            console.log(`[RateLimit] Rate limit exceeded for ${identifier}`);
            
            return managers.responseDispatcher.dispatch(res, { 
                ok: false, 
                code: 429, 
                errors: 'Too many requests. Please try again later.',
                retryAfter: retryAfter
            });
        }

        // Add current request
        requestData.requests.push(now);
        requestData.count++;
        
        // Update reset time if needed
        if (now > requestData.resetTime) {
            requestData.resetTime = now + windowMs;
        }

        // Store updated data
        requestCounts.set(identifier, requestData);

        // Clean up old entries periodically (every 1000 requests)
        if (Math.random() < 0.001) {
            for (const [key, data] of requestCounts.entries()) {
                if (now > data.resetTime && data.requests.length === 0) {
                    requestCounts.delete(key);
                }
            }
        }

        // Set rate limit headers
        res.setHeader('X-RateLimit-Limit', maxRequests);
        res.setHeader('X-RateLimit-Remaining', maxRequests - requestData.count);
        res.setHeader('X-RateLimit-Reset', requestData.resetTime);

        next();
    };
};
