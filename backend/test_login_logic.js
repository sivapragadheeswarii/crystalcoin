const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const testLogin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = 'sivapragadheeswari2004@gmail.com';
        const password = 'Admin123!';

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            console.log('TEST FAIL: User not found in DB');
            process.exit(1);
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            console.log('TEST SUCCESS: Password matches in DB logic');
        } else {
            console.log('TEST FAIL: Password mismatch in DB logic');
            console.log('Hashed Password in DB:', user.password);
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

testLogin();
