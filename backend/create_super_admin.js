const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

dotenv.config();

const createNewSuperAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to Database...');

        const email = 'superadmin@cristalcoin.com';
        const password = 'SuperPassword@123';
        
        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            console.log('Super Admin already exists. Updating role...');
            user.role = 'superadmin';
        } else {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            user = new User({
                name: 'Main Super Admin',
                email: email,
                phone: '0000000000',
                password: hashedPassword,
                role: 'superadmin'
            });
        }

        await user.save();

        console.log('\n=======================================');
        console.log('SUPER ADMIN CREATED SUCCESSFULLY!');
        console.log('Email: ' + email);
        console.log('Password: ' + password);
        console.log('=======================================\n');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

createNewSuperAdmin();
