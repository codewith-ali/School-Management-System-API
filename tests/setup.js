/**
 * Jest Test Setup
 * Runs before all tests to configure the test environment
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://localhost:27017/school-management-test';
process.env.REDIS_URI = 'redis://localhost:6379';
process.env.USER_PORT = 5112; // Different port for tests
process.env.LONG_TOKEN_SECRET = 'test_long_secret_32_characters_min';
process.env.SHORT_TOKEN_SECRET = 'test_short_secret_32_characters_min';
process.env.NACL_SECRET = 'test_nacl_secret_32_characters_min';
process.env.BCRYPT_SALT_ROUNDS = '4'; // Faster for tests
process.env.SERVICE_NAME = 'test-school-system';
process.env.CORTEX_REDIS = 'redis://localhost:6379';
process.env.CORTEX_PREFIX = 'test';
process.env.CORTEX_TYPE = 'test';
process.env.OYSTER_REDIS = 'redis://localhost:6379';
process.env.OYSTER_PREFIX = 'test';
process.env.CACHE_REDIS = 'redis://localhost:6379';
process.env.CACHE_PREFIX = 'test:cache';

// Increase timeout for async operations
jest.setTimeout(30000);
