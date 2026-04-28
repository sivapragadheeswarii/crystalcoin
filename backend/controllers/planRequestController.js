const PlanRequest = require('../models/PlanRequest');
const System = require('../models/System');
const Investment = require('../models/Investment');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const BonusRule = require('../models/BonusRule');
const { createNotification } = require('./notificationController');

// @desc    Submit a plan purchase request
// @route   POST /api/system/plan-request
// @access  Private
const submitPlanRequest = async (req, res) => {
    try {
        const { planAmount, paypalId, kycDetails, stakingYears } = req.body;
        console.log(`[SUBMIT] Attempting plan request: User=${req.user._id} (${req.user.name}), Amount=${planAmount}, PayPal=${paypalId}, Years=${stakingYears}`);

        // Check if user already has a pending request
        const existingPending = await PlanRequest.findOne({ user: req.user._id, status: 'pending' });
        if (existingPending) {
            return res.status(400).json({ message: 'You already have a pending plan request. Please wait for admin approval.' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a payment screenshot' });
        }

        const planRequest = await PlanRequest.create({
            user: req.user._id,
            planAmount: Number(planAmount),
            paypalId,
            kycDetails: kycDetails || '',
            screenshot: req.file.path,
            status: 'pending',
            stakingYears: Number(stakingYears)
        });

        console.log(`[SUBMIT_SUCCESS] Plan request created: ID=${planRequest._id}, Status=${planRequest.status}`);
        res.status(201).json({
            message: 'Plan request submitted successfully. Waiting for admin approval.',
            planRequest
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error submitting plan request' });
    }
};

// @desc    Get all plan requests (Admin only)
// @route   GET /api/admin/plan-requests
// @access  Private/Admin
const getPlanRequests = async (req, res) => {
    try {
        console.log("Fetching all plan requests for admin...");
        const requests = await PlanRequest.find().populate('user', 'name email userId').sort({ createdAt: -1 });
        console.log(`[ADMIN_FETCH] Found ${requests.length} requests in database.`);
        if (requests.length > 0) {
            console.log(`[ADMIN_FETCH] First request sample: User=${requests[0].user?.name}, ID=${requests[0].user?.userId}, Role=${requests[0].user?.role}`);
            console.log(`[ADMIN_FETCH] All Request IDs found:`, requests.map(r => r._id));
        }
        console.log(`[ADMIN_FETCH] Success. Returning ${requests.length} requests.`);
        res.json(requests);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching plan requests' });
    }
};

// @desc    Update plan request status (Approve/Reject)
// @route   PUT /api/admin/plan-requests/:id
// @access  Private/Admin
const updatePlanRequestStatus = async (req, res) => {
    try {
        const { status, adminMessage } = req.body;
        const planRequestId = req.params.id;

        const planRequest = await PlanRequest.findById(planRequestId).populate('user');
        if (!planRequest) {
            return res.status(404).json({ message: 'Plan request not found' });
        }

        if (planRequest.status === 'approved') {
            return res.status(400).json({ message: 'Request already approved and finalized' });
        }

        if (status === 'approved') {
            // --- WELCOME BONUS LOGIC ---
            try {
                // Calculate initial coins (Base)
                const baseCoins = Number(planRequest.planAmount) * 4;

                const activeRules = await BonusRule.find({ active: true }).sort({ threshold: -1 });
                const systemSettings = await System.findOne() || { highTierBonusThreshold: 500, highTierBonusPercentage: 30 };
                const matchingRule = activeRules.find(r => planRequest.planAmount >= r.threshold);

                let bonusAmount = 0;
                let bonusDescription = "";

                if (planRequest.planAmount >= systemSettings.highTierBonusThreshold) {
                    const bonusPercent = systemSettings.highTierBonusPercentage / 100;
                    bonusAmount = Math.floor(baseCoins * bonusPercent);
                    bonusDescription = `${systemSettings.highTierBonusPercentage}% Dynamic Welcome Bonus for high-tier ${planRequest.planAmount} USDT network engagement.`;
                } else if (matchingRule) {
                    bonusAmount = matchingRule.bonusAmount;
                    bonusDescription = `One-time Welcome Bonus for ${planRequest.planAmount} USDT network engagement.`;
                }

                const totalCoinsToDeduct = baseCoins + bonusAmount;
                console.log(`[APPROVE] User: ${planRequest.user?.name}, USDT: ${planRequest.planAmount}, Base: ${baseCoins}, Bonus: ${bonusAmount}, Total Staked: ${totalCoinsToDeduct}`);

                // Atomically check and deduct global supply (Base + Bonus)
                let system = await System.findOneAndUpdate(
                    { totalCoins: { $gte: totalCoinsToDeduct } },
                    { $inc: { totalCoins: -totalCoinsToDeduct } },
                    { new: true }
                );

                if (!system) {
                    console.error(`[APPROVE_ERROR] Not enough global coins for principal + bonus. Reserve too low.`);
                    return res.status(400).json({ message: 'Not enough global coins to approve this plan and bonus' });
                }

                console.log(`[APPROVE_SUCCESS] Reserve updated. New Balance: ${system.totalCoins}`);

                // Log Principal Transaction (Base coins distributed to staking)
                await Transaction.create({
                    user: planRequest.user._id,
                    amount: baseCoins,
                    type: 'investment',
                    status: 'completed',
                    description: `Node Activation Principal (${planRequest.planAmount} USDT initialization).`,
                    investment: null
                });

                // Create actual investment with TOTAL coins (Base + Bonus)
                await Investment.create({
                    user: planRequest.user._id,
                    planAmount: planRequest.planAmount,
                    coins: totalCoinsToDeduct,
                    stakingYears: planRequest.stakingYears
                });

                // Update User's Staking Balance (Base coins)
                await User.findByIdAndUpdate(planRequest.user._id, {
                    $inc: { stakingBalance: baseCoins }
                });

                // Log Bonus Transaction and Update User Balance if bonus exists
                if (bonusAmount > 0) {
                    try {
                        await Transaction.create({
                            user: planRequest.user._id,
                            amount: bonusAmount,
                            type: 'bonus',
                            status: 'completed',
                            description: bonusDescription,
                            investment: null
                        });

                        await User.findByIdAndUpdate(planRequest.user._id, {
                            $inc: { bonusBalance: bonusAmount }
                        });

                        await createNotification(
                            planRequest.user._id,
                            '🎁 Bonus Unlocked!',
                            `Congratulations! You've received a welcome bonus of ${bonusAmount} CC for your ${planRequest.planAmount} USDT initialization. It has been added to your staking principal for maximum yield.`,
                            'bonus'
                        );

                        console.log(`[BONUS_SUCCESS] Credited ${bonusAmount} CC to ${planRequest.user?.name}`);
                    } catch (bonusSubError) {
                        console.error(`[BONUS_LOG_ERROR] Failed to log bonus:`, bonusSubError.message);
                    }
                }

                // --- 6-LEVEL REFERRAL COMMISSION LOGIC ---
                const referralRates = [0.05, 0.02, 0.01, 0.005, 0.005, 0.01]; // Levels 1-6
                let currentReferrerCode = planRequest.user.referredBy ? planRequest.user.referredBy.trim() : null;

                console.log(`[REFERRAL_START] Initiating 6-level commission chain for User: ${planRequest.user.userId} (${req.user.name})`);
                console.log(`[REFERRAL_START] Primary Referrer Code: ${currentReferrerCode || 'NONE'}`);

                for (let i = 0; i < referralRates.length; i++) {
                    if (!currentReferrerCode) {
                        console.log(`[REFERRAL_STOP] No more referrers found at level ${i + 1}. Breaking chain.`);
                        break;
                    }

                    console.log(`[REFERRAL_LEVEL_${i + 1}] Searching for Referrer with code: [${currentReferrerCode}]`);
                    const referrer = await User.findOne({ referralCode: currentReferrerCode });

                    if (!referrer) {
                        console.log(`[REFERRAL_LEVEL_${i + 1}] FAILED: No user found with Referral Code: [${currentReferrerCode}]. Breaking chain.`);
                        break;
                    }

                    console.log(`[REFERRAL_LEVEL_${i + 1}] HIT: Found Referrer: ${referrer.userId} (${referrer.name})`);

                    const commissionAmount = Math.floor(baseCoins * referralRates[i]);
                    console.log(`[REFERRAL_LEVEL_${i + 1}] Calculation: ${baseCoins} CC * ${referralRates[i]} = ${commissionAmount} CC`);

                    if (commissionAmount > 0) {
                        // Deduct from System supply first
                        const commissionSystem = await System.findOneAndUpdate(
                            { totalCoins: { $gte: commissionAmount } },
                            { $inc: { totalCoins: -commissionAmount } },
                            { new: true }
                        );

                        if (commissionSystem) {
                            console.log(`[REFERRAL_LEVEL_${i + 1}] SUCCESS: System supply deducted. Remaining: ${commissionSystem.totalCoins}`);
                            
                            // Credit the referrer
                            const updatedReferrer = await User.findByIdAndUpdate(referrer._id, { 
                                $inc: { commissionBalance: commissionAmount } 
                            }, { new: true });

                            console.log(`[REFERRAL_LEVEL_${i + 1}] SUCCESS: Updated Referrer ${referrer.userId} balance. New commissionBalance: ${updatedReferrer.commissionBalance}`);

                            // Create Transaction record for the referrer
                            await Transaction.create({
                                user: referrer._id,
                                amount: commissionAmount,
                                type: 'referral',
                                status: 'completed',
                                description: `Level ${i + 1} Referral Commission from ${planRequest.user.name}'s node active (${planRequest.planAmount} USDT).`,
                                investment: null
                            });

                            // Create Notification for the referrer
                            await createNotification(
                                referrer._id,
                                `📈 Level ${i + 1} Commission`,
                                `You've received ${commissionAmount} CC as Level ${i + 1} commission from ${planRequest.user.name}.`,
                                'reward'
                            );
                        } else {
                            console.error(`[REFERRAL_LEVEL_${i + 1}] CRITICAL: Insufficient System totalCoins for commission of ${commissionAmount} CC. Skipped.`);
                        }
                    } else {
                        console.log(`[REFERRAL_LEVEL_${i + 1}] SKIPPED: Calculated commission amount is 0.`);
                    }

                    // Move to the next parent in the hierarchy
                    currentReferrerCode = referrer.referredBy ? referrer.referredBy.trim() : null;
                    if (currentReferrerCode) {
                        console.log(`[REFERRAL_LEVEL_${i + 1}] NEXT: Climbing to Parent Referrer Code: [${currentReferrerCode}]`);
                    }
                }
                console.log(`[REFERRAL_END] Commission chain processing complete for Request: ${planRequestId}`);

                await createNotification(
                    planRequest.user._id,
                    '✅ Node Portal Activated',
                    `Your request for ${planRequest.planAmount} USDT node has been approved and is now generating yields.`,
                    'success'
                );

            } catch (bonusError) {
                console.error(`[CRITICAL_APPROVAL_ERROR] Failed to process bonus or referral logic for Request ${planRequestId}:`, bonusError);
            }

            planRequest.status = 'approved';
        } else if (status === 'rejected') {
            planRequest.status = 'rejected';
            
            // [NOTIFICATION] Plan Rejected
            try {
                await createNotification(
                    planRequest.user._id,
                    '❌ Node Initialization Failed',
                    `Your plan request for ${planRequest.planAmount} USDT was rejected. Reason: ${adminMessage || 'No reason provided.'}`,
                    'alert'
                );
            } catch (notifyError) {
                console.error(`[NOTIFY_ERROR] Failed for rejection:`, notifyError.message);
            }
        }

        planRequest.adminMessage = adminMessage || '';
        await planRequest.save();

        res.json({ message: `Plan request ${status} successfully`, planRequest });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error updating plan request' });
    }
};

// @desc    Get user's own plan requests
// @route   GET /api/system/my-plan-requests
// @access  Private
const getMyPlanRequests = async (req, res) => {
    try {
        const requests = await PlanRequest.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching your requests' });
    }
};

module.exports = {
    submitPlanRequest,
    getPlanRequests,
    updatePlanRequestStatus,
    getMyPlanRequests
};
