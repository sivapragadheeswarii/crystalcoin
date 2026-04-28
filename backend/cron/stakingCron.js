const cron = require('node-cron');
const Investment = require('../models/Investment');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const StakingPlan = require('../models/StakingPlan');

const initStakingCron = () => {
    console.log('--- STAKING REWARD ENGINE INITIALIZED ---');

    // Run every day at midnight (00:00)
    cron.schedule('0 0 * * *', async () => {
        console.log(`[CRON] ${new Date().toISOString()} - Initializing daily staking reward distribution...`);

        try {
            const System = require('../models/System');
            let system = await System.findOne();
            
            if (system && system.stakingRewardsEnabled === false) {
                console.log(`[CRON_HALTED] Global staking rewards are currently DISABLED. Skipping distribution cycle.`);
                return;
            }

            const today = new Date();

            // Fetch all active staking plans once to create a lookup map
            const activePlans = await StakingPlan.find({ active: true });
            const planMap = {};
            activePlans.forEach(p => {
                planMap[p.duration] = p.roi;
            });

            // Find all active investments where nextRewardDate is today or past
            const dueInvestments = await Investment.find({
                status: 'active',
                nextRewardDate: { $lte: today }
            }).populate('user');

            console.log(`[CRON] Found ${dueInvestments.length} investments due for rewards.`);

            for (const investment of dueInvestments) {
                try {
                    const { user, coins, stakingYears, _id } = investment;

                    if (!user) {
                        console.error(`[CRON_ERROR] User not found for investment ${_id}`);
                        continue;
                    }

                    // Calculate reward percentage based on dynamic staking plans
                    // Fallback to old defaults if plan not found in database
                    let rewardPercentage = planMap[stakingYears];
                    
                    if (rewardPercentage === undefined) {
                        console.warn(`[CRON_WARN] No active staking plan found for ${stakingYears} years. Using legacy fallbacks.`);
                        rewardPercentage = 3;
                        if (stakingYears === 2) rewardPercentage = 4;
                        if (stakingYears === 3) rewardPercentage = 5;
                    }

                    const monthlyReward = Math.floor(coins * (rewardPercentage / 100));

                    // --- MATURITY CHECK ---
                    const maturityDate = new Date(investment.createdAt);
                    maturityDate.setMonth(maturityDate.getMonth() + (stakingYears * 12));
                    
                    if (today >= maturityDate) {
                        console.log(`[MATURITY] Node Matured for ${user.name}. Term: ${stakingYears}y. Date: ${maturityDate.toISOString()}`);
                        
                        // 1. Mark as completed
                        investment.status = 'completed';
                        await investment.save();

                        // 2. Notify User
                        try {
                            const { createNotification } = require('../controllers/notificationController');
                            await createNotification(
                                user._id,
                                '🏁 Node Term Completed',
                                `Your ${investment.planAmount} USDT node has successfully completed its ${stakingYears}-year term. Monthly yield distributions have finished.`,
                                'success'
                            );
                        } catch (notifyError) {
                            console.error(`[NOTIFY_ERROR] Failed for maturity:`, notifyError.message);
                        }

                        continue; // Skip reward distribution for matured node
                    }

                    console.log(`[REWARD] User: ${user.name}, Plan: ${investment.planAmount} USDT, Coins: ${coins}, Rate: ${rewardPercentage}%, Reward: ${monthlyReward}`);


                    // 1. Atomically deduct reward from global supply
                    const systemUpdate = await System.findOneAndUpdate(
                        { totalCoins: { $gte: monthlyReward } },
                        { $inc: { totalCoins: -monthlyReward } },
                        { new: true }
                    );

                    if (!systemUpdate) {
                        console.error(`[CRON_SUPPLY_ERROR] Insufficient global coins to pay reward of ${monthlyReward} to ${user.name}`);
                        continue; // Skip this user if supply is empty
                    }

                    // 2. Update User Balance (Credit to Interest/Income pool)
                    await User.findByIdAndUpdate(user._id, {
                        $inc: { interestBalance: monthlyReward }
                    });

                    // 2. Log Transaction
                    await Transaction.create({
                        user: user._id,
                        amount: monthlyReward,
                        type: 'reward',
                        status: 'completed',
                        description: `Monthly staking reward (${rewardPercentage}%) for ${investment.planAmount} USDT node.`,
                        investment: _id
                    });

                    // 3. Trigger Notification
                    try {
                        const { createNotification } = require('../controllers/notificationController');
                        await createNotification(
                            user._id,
                            '💰 Network Yield Distributed',
                            `Your monthly staking reward of ${monthlyReward} CC (${rewardPercentage}%) has been credited to your terminal.`,
                            'reward'
                        );
                    } catch (notifyError) {
                        console.error(`[NOTIFY_ERROR] Failed for cron reward:`, notifyError.message);
                    }

                    // 4. Update Investment Reward Tracking
                    investment.lastRewardDate = today;
                    const nextMonth = new Date(today);
                    nextMonth.setMonth(nextMonth.getMonth() + 1);
                    investment.nextRewardDate = nextMonth;
                    await investment.save();

                    console.log(`[REWARD_SUCCESS] Distributed ${monthlyReward} CC to ${user.name}`);

                } catch (invError) {
                    console.error(`[CRON_ITEM_ERROR] Failed for investment ${investment._id}:`, invError.message);
                }
            }

            // --- 6-LEVEL CONTINUITY REWARD (OPTION A) ---
            console.log('[CRON] Checking 6-Level Continuity Qualifications...');
            const allUsers = await User.find({ role: 'user' });

            for (const currentUser of allUsers) {
                try {
                    if (!currentUser.referralCode) continue;

                    let levelStatus = { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false };
                    let currentLevelCodes = [currentUser.referralCode];

                    // Verify if all 6 generations have at least one active member
                    for (let i = 1; i <= 6; i++) {
                        if (currentLevelCodes.length === 0) break;

                        const levelUsers = await User.find({ referredBy: { $in: currentLevelCodes } });
                        if (levelUsers.length === 0) break;

                        const levelUserIds = levelUsers.map(u => u._id);
                        
                        // Check for at least one active investment in this specific level
                        const activeInLevel = await Investment.findOne({ 
                            user: { $in: levelUserIds },
                            status: 'active'
                        });

                        if (activeInLevel) {
                            levelStatus[i] = true;
                        } else {
                            // If any level has no active members, the chain is broken
                            break;
                        }

                        currentLevelCodes = levelUsers.map(u => u.referralCode).filter(c => c);
                    }

                    const isQualified = Object.values(levelStatus).every(status => status === true);

                    if (isQualified) {
                        const userBaseBalance = 
                            (currentUser.stakingBalance || 0) + 
                            (currentUser.bonusBalance || 0) + 
                            (currentUser.commissionBalance || 0) + 
                            (currentUser.interestBalance || 0) + 
                            (currentUser.walletBalance || 0);
                        
                        if (userBaseBalance > 0) {
                            const dailyReward = Math.floor(userBaseBalance * 0.001); // 0.1% of total balance

                            if (dailyReward > 0) {
                                console.log(`[QUALIFIED] ${currentUser.name} earned Continuity Reward: ${dailyReward} CC (Base: ${userBaseBalance})`);

                                const systemUpdate = await System.findOneAndUpdate(
                                    { totalCoins: { $gte: dailyReward } },
                                    { $inc: { totalCoins: -dailyReward } },
                                    { new: true }
                                );

                                if (systemUpdate) {
                                    await User.findByIdAndUpdate(currentUser._id, {
                                        $inc: { commissionBalance: dailyReward }
                                    });

                                    await Transaction.create({
                                        user: currentUser._id,
                                        amount: dailyReward,
                                        type: 'referral',
                                        status: 'completed',
                                        description: `Daily 0.1% Continuity Commission (6-Level Active Network Verified).`,
                                        investment: null
                                    });

                                    try {
                                        const { createNotification } = require('../controllers/notificationController');
                                        await createNotification(
                                            currentUser._id,
                                            '🏆 6-Level Active Bonus',
                                            `Your network chain is fully active! You've received ${dailyReward} CC as your daily 0.1% continuity commission.`,
                                            'reward'
                                        );
                                    } catch (err) {
                                        console.error(`[NOTIFY_ERROR] ${err.message}`);
                                    }
                                }
                            }
                        }
                    }
                } catch (userError) {
                    console.error(`[CONTINUITY_ERROR] Failed for ${currentUser.name}:`, userError.message);
                }
            }

            console.log(`[CRON] Total distribution cycle completed.`);

        } catch (error) {
            console.error('[CRON_FATAL_ERROR] Cron distribution failed:', error);
        }
    });
};

module.exports = initStakingCron;
