const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const crypto = require('crypto');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

const seedAdmin = async () => {
    try {
        await connectDB();

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: 'admin@cristalcoin.com' });
        
        if (existingAdmin) {
            console.log('Admin already exists! Skipping deletion to prevent data loss. If you want to reset, delete the document manually first.');
            process.exit(0);
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('Admin123!', salt);

        // Create random referralId just in case
        const referralId = crypto.randomBytes(4).toString('hex').toUpperCase();

        await User.create({
            name: 'Master Admin',
            email: 'admin@cristalcoin.com',
            phone: '0000000000',
            password: hashedPassword,
            role: 'admin',
            referralId: `CRISTAL-ADMIN-${referralId}`
        });

        console.log('SUCCESS: Admin account created successfully! You can now login with: admin@cristalcoin.com / Admin123!');
        process.exit(0);

    } catch (error) {
        console.error('Error seeding admin: ', error.message);
        process.exit(1);
    }
};

seedAdmin();
