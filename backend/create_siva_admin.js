const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createNewAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = 'sivapragadheeswari2004@gmail.com';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('Admin123!', salt);

        await User.deleteOne({ email }); // Clear any existing just in case

        await User.create({
            name: 'Siva Admin',
            email: email,
            phone: '8838392189',
            password: hashedPassword,
            role: 'admin',
            referralId: 'CRISTAL-SIVA-ADMIN'
        });

        console.log(`SUCCESS: Admin account created for ${email}. Password: Admin123!`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

createNewAdmin();
