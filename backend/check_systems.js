const mongoose = require('mongoose');
const dotenv = require('dotenv');
const System = require('./models/System');

dotenv.config();

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const systems = await System.find();
        console.log('Total System documents:', systems.length);
        systems.forEach((s, i) => {
            console.log(`System ${i}: ID=${s._id}, totalCoins=${s.totalCoins}, UPI=${s.adminUPI}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

check();
