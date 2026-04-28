const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const promoteUser = async (email) => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to Database...');

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            console.error('Error: User not found with email:', email);
            process.exit(1);
        }

        user.role = 'superadmin';
        await user.save();

        console.log(`\n================================`);
        console.log(`SUCCESS: ${user.email} is now a Super Admin!`);
        console.log(`================================\n`);
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

const email = process.argv[2];
if (!email) {
    console.log('Usage: node promote_super_admin.js <email>');
    process.exit(1);
}

promoteUser(email);
