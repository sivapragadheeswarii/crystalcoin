const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Investment = require('./models/Investment');

dotenv.config();

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');
        
        const userCount = await User.countDocuments({ role: 'user' });
        const adminCount = await User.countDocuments({ role: 'admin' });
        const totalUsers = await User.countDocuments({});
        const invCount = await Investment.countDocuments({});
        
        console.log('User count (role:user):', userCount);
        console.log('Admin count (role:admin):', adminCount);
        console.log('Total users:', totalUsers);
        console.log('Total investments:', invCount);
        
        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
};

check();
