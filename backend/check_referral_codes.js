const mongoose = require('mongoose');
const User = require('./models/User'); // Fixed path
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') }); // Fixed path

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const users = await User.find({ referralCode: { $in: [null, ''] } });
        console.log(`Found ${users.length} users with missing/empty referralCode`);
        
        if (users.length > 0) {
            console.log('Sample users missing codes:');
            users.slice(0, 5).forEach(u => console.log(`- ${u.email} (${u.role})`));
            
            // Fix them if needed
            for (const user of users) {
                const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
                let result = 'CRC';
                for (let i = 0; i < 5; i++) {
                    result += chars.charAt(Math.floor(Math.random() * chars.length));
                }
                user.referralCode = result;
                await user.save();
                console.log(`Generated code ${result} for ${user.email}`);
            }
        }
        
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkUsers();
