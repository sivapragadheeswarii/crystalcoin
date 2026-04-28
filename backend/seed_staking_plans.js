const mongoose = require('mongoose');
const dotenv = require('dotenv');
const StakingPlan = require('./models/StakingPlan');
const connectDB = require('./config/db');

dotenv.config();

const plans = [
    { duration: 1, roi: 3, active: true },
    { duration: 2, roi: 4, active: true },
    { duration: 3, roi: 5, active: true }
];

const seedPlans = async () => {
    try {
        await connectDB();
        await StakingPlan.deleteMany();
        await StakingPlan.insertMany(plans);
        console.log('Staking Plans Seeded successfully');
        process.exit();
    } catch (error) {
        console.error('Error seeding plans:', error);
        process.exit(1);
    }
};

seedPlans();
