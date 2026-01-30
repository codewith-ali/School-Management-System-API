/**
 * Database Seed Script
 * Creates initial superadmin for testing
 * Run this once: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const UserModel = require('./models/User.model');

const MONGO_URI = process.env.MONGO_URI;

// Known test superadmin credentials
const SUPERADMIN = {
    username: 'admin',
    email: 'admin@school-system.com',
    password: 'Admin123456',
    role: 'superadmin',
    firstName: 'Super',
    lastName: 'Admin'
};

async function seed() {
    try {
        console.log('🌱 Starting database seed...');
        
        // Connect to MongoDB
        await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ Connected to MongoDB');

        // Check if superadmin exists
        const existingSuperadmin = await UserModel.findOne({ role: 'superadmin' });

        if (existingSuperadmin) {
            console.log('⚠️  Superadmin already exists!');
            console.log('📧 Email:', existingSuperadmin.email);
            console.log('👤 Username:', existingSuperadmin.username);
            console.log('');
            console.log('To reset, delete the existing superadmin from MongoDB first.');
            console.log('Or use the existing credentials.');
        } else {
            // Create superadmin
            const newSuperadmin = new UserModel(SUPERADMIN);
            await newSuperadmin.save();
            
            console.log('✅ Superadmin created successfully!');
            console.log('');
            console.log('📧 Email:', SUPERADMIN.email);
            console.log('🔑 Password:', SUPERADMIN.password);
            console.log('👤 Username:', SUPERADMIN.username);
            console.log('');
            console.log('Use these credentials to login!');
        }

        console.log('');
        console.log('🧪 Test Login with:');
        console.log('curl -X POST http://localhost:5111/api/user/login \\');
        console.log('  -H "Content-Type: application/json" \\');
        console.log(`  -d '{"email":"${SUPERADMIN.email}","password":"${SUPERADMIN.password}"}'`);
        console.log('');

    } catch (error) {
        console.error('❌ Seed error:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('👋 Database connection closed');
        process.exit(0);
    }
}

seed();
