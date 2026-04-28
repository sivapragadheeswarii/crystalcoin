const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Plan = require('./models/Plan');

dotenv.config();

const plans = [
    { amount: 100 },
    { amount: 200 },
    { amount: 500 },
    { amount: 1000 },
    { amount: 2000 },
    { amount: 5000 },
    { amount: 10000 },
    { amount: 20000 },
    { amount: 50000 },
    { amount: 100000 }
];

const seedPlans = async () => {
    try {
        await connectDB();

        // Clear existing plans if you want a fresh start, or just insert if not exists
        // For safety, we'll only insert if they don't exist
        for (const planData of plans) {
            const exists = await Plan.findOne({ amount: planData.amount });
            if (!exists) {
                await Plan.create(planData);
                console.log(`Inserted plan: ${planData.amount}`);
            } else {
                console.log(`Plan ${planData.amount} already exists`);
            }
        }

        console.log('Seeding complete!');
        process.exit();
    } catch (error) {
        console.error('Error seeding plans:', error);
        process.exit(1);
    }
};

seedPlans();
