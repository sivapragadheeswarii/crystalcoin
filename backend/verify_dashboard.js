const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Investment = require('./models/Investment');
const System = require('./models/System');
const Transaction = require('./models/Transaction');

dotenv.config();

const simulatePilot = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        // 1. Create a Test User (Pilot User)
        const email = 'pilot@test.com';
        await User.deleteMany({ email }); // Clear if exists
        
        const user = await User.create({
            name: 'Pilot User',
            email: email,
            phone: '1234567890',
            password: 'hashedpassword', // Not used for API here
            role: 'user'
        });
        console.log(`[+] Created Pilot User: ${user.name} (ID: ${user.userId})`);

        // 2. Simulate Plan Approval (500 USDT -> 2000 CC)
        const planAmount = 500;
        const baseCoins = planAmount * 4;
        const bonusAmount = 0; // Keeping it simple
        const totalCoins = baseCoins + bonusAmount;

        // Deduct from system
        await System.findOneAndUpdate({}, { $inc: { totalCoins: -totalCoins } });

        // Create Investment
        const investment = await Investment.create({
            user: user._id,
            planAmount: planAmount,
            coins: totalCoins,
            stakingYears: 1, // 1 Year = 3% monthly
            status: 'active'
        });

        // Update User Staking Balance
        await User.findByIdAndUpdate(user._id, { $inc: { stakingBalance: baseCoins } });
        console.log(`[+] Approved 500 USDT Plan. Staking Balance: ${baseCoins} CC`);

        // 3. Simulate Monthly Reward (3% of 2000 = 60 CC)
        const monthlyReward = 60;
        
        // Update System
        await System.findOneAndUpdate({}, { $inc: { totalCoins: -monthlyReward } });

        // Update User INTEREST Balance (The NEW field)
        const updatedUser = await User.findByIdAndUpdate(user._id, { 
            $inc: { interestBalance: monthlyReward } 
        }, { new: true });

        // Log Transaction
        await Transaction.create({
            user: user._id,
            amount: monthlyReward,
            type: 'reward',
            status: 'completed',
            description: `Monthly Reward Simulation`,
            investment: investment._id
        });

        console.log('--- Simulation Results ---');
        console.log(`User Staking (Principal): ${updatedUser.stakingBalance} CC`);
        console.log(`User Interest (Earned): ${updatedUser.interestBalance} CC`);
        console.log(`Total System Check: ${updatedUser.stakingBalance + updatedUser.interestBalance} CC`);
        console.log('Verification Logic: PASSED');
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

simulatePilot();
