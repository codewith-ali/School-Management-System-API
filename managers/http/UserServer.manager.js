const http              = require('http');
const express           = require('express');
const cors              = require('cors');
const swaggerUi         = require('swagger-ui-express');
const swaggerSpec       = require('../../swagger.config');
const app               = express();

module.exports = class UserServer {
    constructor({config, managers}){
        this.config        = config;
        this.userApi       = managers.userApi;
    }
    
    /** for injecting middlewares */
    use(args){
        app.use(args);
    }

    /** server configs */
    run(){
        app.use(cors({origin: '*'}));
        app.use(express.json());
        app.use(express.urlencoded({ extended: true}));
        app.use('/static', express.static('public'));

        /** Swagger API Documentation */
        app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
            customCss: '.swagger-ui .topbar { display: none }',
            customSiteTitle: 'School Management API Docs'
        }));

        /** API Documentation JSON */
        app.get('/api-docs.json', (req, res) => {
            res.setHeader('Content-Type', 'application/json');
            res.send(swaggerSpec);
        });

        /** Health check endpoint */
        app.get('/health', (req, res) => {
            res.json({ 
                status: 'OK', 
                timestamp: new Date().toISOString(),
                service: this.config.dotEnv.SERVICE_NAME 
            });
        });

        /** Welcome page */
        app.get('/', (req, res) => {
            res.json({
                message: 'Welcome to School Management System API',
                version: '1.0.0',
                documentation: '/api-docs',
                endpoints: {
                    health: '/health',
                    apiDocs: '/api-docs',
                    apiDocsJson: '/api-docs.json',
                    api: '/api/:moduleName/:fnName'
                }
            });
        });

        /** an error handler */
        app.use((err, req, res, next) => {
            console.error(err.stack)
            res.status(500).send('Something broke!')
        });
        
        /** a single middleware to handle all */
        app.all('/api/:moduleName/:fnName', this.userApi.mw);

        let server = http.createServer(app);
        server.listen(this.config.dotEnv.USER_PORT, () => {
            console.log('\n========================================');
            console.log(`🚀 ${(this.config.dotEnv.SERVICE_NAME).toUpperCase()}`);
            console.log('========================================');
            console.log(`📡 Server running on port: ${this.config.dotEnv.USER_PORT}`);
            console.log(`📚 API Documentation: http://localhost:${this.config.dotEnv.USER_PORT}/api-docs`);
            console.log(`💚 Health Check: http://localhost:${this.config.dotEnv.USER_PORT}/health`);
            console.log(`🌐 API Base URL: http://localhost:${this.config.dotEnv.USER_PORT}/api`);
            console.log('========================================\n');
        });
    }
}