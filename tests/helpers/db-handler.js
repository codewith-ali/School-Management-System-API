/**
 * Database handler for tests
 * Manages test database connection and cleanup
 */

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

/**
 * Connect to mock database
 */
const connect = async () => {
    // Use actual MongoDB for now (can switch to MongoMemoryServer later)
    await mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
};

/**
 * Clear all collections
 */
const clearDatabase = async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany();
    }
};

/**
 * Close database connection
 */
const closeDatabase = async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    if (mongoServer) {
        await mongoServer.stop();
    }
};

module.exports = {
    connect,
    clearDatabase,
    closeDatabase
};
