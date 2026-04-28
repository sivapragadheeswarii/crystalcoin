const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const checkAllUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const users = await User.find({}, 'name email role userId');
        console.log('--- All Registered Users ---');
        users.forEach(u => {
            console.log(`- ${u.name} (${u.email}) [Role: ${u.role}] [ID: ${u.userId}]`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkAllUsers();
