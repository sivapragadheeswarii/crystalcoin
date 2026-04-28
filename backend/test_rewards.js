const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Investment = require('./models/Investment');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const System = require('./models/System');
const StakingPlan = require('./models/StakingPlan');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const testRewards = async () => {
    try {
        console.log('--- MANUAL REWARD TRIGGER (TESTING) ---');
        const uri = process.env.MONGO_URI;
        if (!uri) {
            console.error('ERROR: MONGO_URI is not defined in .env file!');
            process.exit(1);
        }
        await mongoose.connect(uri);
        
        const today = new Date();
        
        // Fetch all active staking plans
        const activePlans = await StakingPlan.find({ active: true });
        const planMap = {};
        activePlans.forEach(p => {
            planMap[p.duration] = p.roi;
        });

        // Find one active investment to test
        const investment = await Investment.findOne({ status: 'active' }).populate('user');
        
        if (!investment) {
            console.log('No active investments found to test.');
            process.exit(0);
        }

        const { user, coins, stakingYears, _id, planAmount } = investment;
        console.log(`Testing with User: ${user.name}, Plan: ${planAmount} USDT, Staked Coins: ${coins}`);

        let rewardPercentage = planMap[stakingYears] || 3; // fallback to 3%
        const monthlyReward = Math.floor(coins * (rewardPercentage / 100));

        console.log(`Calculated Reward (${rewardPercentage}%): ${monthlyReward} CC`);

        // Check Supply Before
        let system = await System.findOne();
        console.log(`Supply Before: ${system.totalCoins}`);

        // 1. Deduct from Supply
        const systemUpdate = await System.findOneAndUpdate(
            { totalCoins: { $gte: monthlyReward } },
            { $inc: { totalCoins: -monthlyReward } },
            { new: true }
        );

        if (!systemUpdate) {
            console.error('INSUFFICIENT SUPPLY!');
            process.exit(1);
        }

        // 2. Credit User
        await User.findByIdAndUpdate(user._id, {
            $inc: { stakingBalance: monthlyReward }
        });

        // 3. Log Transaction
        await Transaction.create({
            user: user._id,
            amount: monthlyReward,
            type: 'reward',
            status: 'completed',
            description: `[Manual Test] Monthly reward for ${planAmount} USDT node.`,
            investment: _id
        });

        console.log(`SUCCCESS: Distributed ${monthlyReward} CC to ${user.name}`);
        console.log(`Supply After: ${systemUpdate.totalCoins}`);

        console.log('\n--- VERIFICATION COMPLETE ---');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

testRewards();
