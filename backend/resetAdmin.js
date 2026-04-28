const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

dotenv.config();

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected.');

        const email = 'sivapragadheeswari2004@gmail.com';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('Admin123!', salt);

        await User.findOneAndUpdate({ email }, { password: hashedPassword });
        console.log(`Successfully reset password for ${email} to: Admin123!`);

        process.exit();
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

resetPassword();
