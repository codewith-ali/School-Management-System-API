module.exports = class ResponseDispatcher {
    constructor(){
        this.key = "responseDispatcher";
    }
    dispatch(res, {ok, data, code, errors, message, msg}){
        // Determine status code
        let statusCode = code || (ok ? 200 : 400);
        
        // Build response object
        const response = {
            ok: ok !== undefined ? ok : false
        };

        // Add data only for successful responses
        if (ok && data) {
            response.data = data;
        }

        // Add errors for failed responses
        if (!ok) {
            if (message || msg) {
                response.error = msg || message;
            }
            if (errors && errors.length > 0) {
                response.errors = errors;
            }
        }

        // Add message for successful responses if provided
        if (ok && (message || msg)) {
            response.message = msg || message;
        }

        return res.status(statusCode).json(response);
    }
}