const mongoose = require('mongoose');
const User = require('./models/User'); // Fixed path
const Investment = require('./models/Investment'); // Fixed path
const Transaction = require('./models/Transaction'); // Fixed path
const System = require('./models/System'); // Fixed path
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') }); // Fixed path

const testContinuity = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Testing 6-Level Continuity Logic...');

        // 1. Find or create a test user
        let user = await User.findOne({ email: 'test_continuity@example.com' });
        if (!user) {
            user = await User.create({
                name: 'Test Continuity User',
                email: 'test_continuity@example.com',
                password: 'password123',
                phone: '1234567890',
                role: 'user',
                stakingBalance: 2000,
                bonusBalance: 600
            });
        }
        
        console.log(`Current Balance for ${user.name}: Staking=${user.stakingBalance}, Bonus=${user.bonusBalance}`);

        // 2. Mock 6 levels of referrals
        let parentCode = user.referralCode;
        for (let i = 1; i <= 6; i++) {
            let email = `level${i}@example.com`;
            let levelUser = await User.findOne({ email });
            if (!levelUser) {
                levelUser = await User.create({
                    name: `Level ${i} User`,
                    email: email,
                    password: 'password123',
                    phone: `000000000${i}`,
                    role: 'user',
                    referredBy: parentCode
                });
            }
            
            // Ensure at least one active investment in each level
            let levelInv = await Investment.findOne({ user: levelUser._id });
            if (!levelInv) {
                levelInv = await Investment.create({
                    user: levelUser._id,
                    planAmount: 100,
                    coins: 400,
                    stakingYears: 1,
                    status: 'active'
                });
            }
            parentCode = levelUser.referralCode;
            console.log(`- Level ${i} setup complete (User: ${levelUser.email})`);
        }

        // 3. Run the specific logic from stakingCron.js (simulated)
        const currentUser = await User.findById(user._id);
        let levelStatus = { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false };
        let currentLevelCodes = [currentUser.referralCode];

        for (let i = 1; i <= 6; i++) {
            if (currentLevelCodes.length === 0) break;
            const levelUsers = await User.find({ referredBy: { $in: currentLevelCodes } });
            if (levelUsers.length === 0) break;
            const levelUserIds = levelUsers.map(u => u._id);
            const activeInLevel = await Investment.findOne({ user: { $in: levelUserIds }, status: 'active' });
            if (activeInLevel) levelStatus[i] = true;
            else break;
            currentLevelCodes = levelUsers.map(u => u.referralCode).filter(c => c);
        }

        const isQualified = Object.values(levelStatus).every(status => status === true);
        console.log(`\nQualification Status: ${isQualified ? 'PASSED' : 'FAILED'}`);

        if (isQualified) {
            const userBaseBalance = 
                (currentUser.stakingBalance || 0) + 
                (currentUser.bonusBalance || 0) + 
                (currentUser.commissionBalance || 0) + 
                (currentUser.interestBalance || 0) + 
                (currentUser.walletBalance || 0);

            const dailyReward = Math.floor(userBaseBalance * 0.001);
            console.log(`Calculated Reward (Total Balance: ${userBaseBalance}): ${dailyReward} CC`);
            
            if (dailyReward > 0) {
                console.log('Logic check: Success. Reward would be sent.');
            }
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

testContinuity();
