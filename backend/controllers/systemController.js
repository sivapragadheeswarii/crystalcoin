const System = require('../models/System');
const Investment = require('../models/Investment');
const Plan = require('../models/Plan');

const Transaction = require('../models/Transaction');

// @desc    Get global total coins
// @route   GET /api/system/coins
// @access  Public or Private
const getGlobalCoins = async (req, res) => {
    try {
        let system = await System.findOne();
        if (!system) {
            system = await System.create({ totalCoins: 1000000 });
        }

        // --- CALCULATION OF DISTRIBUTION BREAKDOWN ---
        
        // 1. Referral Total
        const referralAggr = await Transaction.aggregate([
            { $match: { type: 'referral', status: 'completed' } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const referralTotal = referralAggr[0]?.total || 0;

        // 2. Staking Yield Total (Monthly Rewards)
        const yieldAggr = await Transaction.aggregate([
            { $match: { type: 'reward', status: 'completed', description: /staking/i } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const yieldsTotal = yieldAggr[0]?.total || 0;

        // 3. Welcome Bonus Total (Dynamic + Threshold)
        const bonusAggr = await Transaction.aggregate([
            { $match: { type: 'reward', status: 'completed', description: /Bonus/i } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const bonusTotal = bonusAggr[0]?.total || 0;

        // 4. Node Principal (Base 4x distribution)
        // We sum 4 * planAmount for all approved investments
        const investmentAggr = await Investment.aggregate([
            { $group: { _id: null, total: { $sum: { $multiply: ["$planAmount", 4] } } } }
        ]);
        const principalTotal = investmentAggr[0]?.total || 0;

        res.json({
            totalCoins: system.totalCoins,
            totalSupply: system.totalSupply || 1000000,
            breakdown: {
                principal: principalTotal,
                referral: referralTotal,
                yields: yieldsTotal,
                bonuses: bonusTotal
            }
        });
    } catch (error) {

        console.error(error);
        res.status(500).json({ message: 'Server error fetching global coins' });
    }
};

// @desc    Buy an investment plan
// @route   POST /api/system/invest
// @access  Private
const buyPlan = async (req, res) => {
    try {
        const { planAmount } = req.body;

        // Validating against DB plans
        const plan = await Plan.findOne({ amount: Number(planAmount), active: true });
        if (!plan) {
            return res.status(400).json({ message: 'Invalid plan selected' });
        }

        // Get system
        let system = await System.findOne();
        if (!system) {
            system = await System.create({ totalCoins: 1000000 });
        }

        if (system.totalCoins < planAmount) {
            return res.status(400).json({ message: 'Not enough global coins left for this plan' });
        }

        // Atomically decrease the totalCoins (4x plan amount)
        const coinsToDeduct = Number(planAmount) * 4;
        system = await System.findOneAndUpdate(
            { _id: system._id, totalCoins: { $gte: coinsToDeduct } },
            { $inc: { totalCoins: -coinsToDeduct } },
            { new: true }
        );

        if (!system) {
            return res.status(400).json({ message: 'Error processing investment, please try again' });
        }

        // Log the investment
        const investment = await Investment.create({
            user: req.user._id,
            planAmount: Number(planAmount)
        });

        res.status(201).json({
            message: 'Plan purchased successfully',
            totalCoins: system.totalCoins,
            investment
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error processing investment' });
    }
};

// @desc    Get user's active investments
// @route   GET /api/system/my-investments
// @access  Private
const getMyInvestments = async (req, res) => {
    try {
        const investments = await Investment.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(investments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching investments' });
    }
};

const getSystemSettings = async (req, res) => {
    try {
        let system = await System.findOne();
        if (!system) {
            system = await System.create({});
        }
        res.json({
            adminQR: system.adminQR,
            adminUPI: system.adminUPI,
            totalCoins: system.totalCoins
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching system settings' });
    }
};

// @desc    Get user's transactions
// @route   GET /api/system/my-transactions
// @access  Private
const getMyTransactions = async (req, res) => {
    try {
        const Transaction = require('../models/Transaction');
        const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching transactions' });
    }
};

module.exports = { getGlobalCoins, buyPlan, getMyInvestments, getSystemSettings, getMyTransactions };
