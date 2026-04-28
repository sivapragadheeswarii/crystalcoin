const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const checkStatus = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const admins = await User.find({ role: 'admin' });
        console.log('--- Registered Admins ---');
        admins.forEach(a => {
            console.log(`Name: ${a.name}, Email: ${a.email}, Role: ${a.role}`);
        });
        if (admins.length === 0) {
            console.log('No admins found in database!');
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkStatus();
