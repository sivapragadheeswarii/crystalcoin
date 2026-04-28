const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Transaction = require('../models/Transaction');

// @desc    Submit a withdrawal request
// @route   POST /api/withdrawals/request
// @access  Private
const submitWithdrawal = async (req, res) => {
    try {
        const { coins, safePalId } = req.body;

        if (!coins || coins < 1000) {
            return res.status(400).json({ message: 'Minimum withdrawal limit is 1000 Coins.' });
        }
        if (!safePalId) {
            return res.status(400).json({ message: 'SafePal UPI ID is required.' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const totalAvailableCoins = (user.commissionBalance || 0) + (user.bonusBalance || 0) + (user.stakingBalance || 0);
        
        if (totalAvailableCoins < coins) {
            return res.status(400).json({ message: 'Insufficient coin balance.' });
        }

        // Sequential Deduction
        let remainingToDeduct = coins;

        // 1. Deduct from commissionBalance
        if (remainingToDeduct > 0 && user.commissionBalance > 0) {
            const deduction = Math.min(user.commissionBalance, remainingToDeduct);
            user.commissionBalance -= deduction;
            remainingToDeduct -= deduction;
        }

        // 2. Deduct from bonusBalance
        if (remainingToDeduct > 0 && user.bonusBalance > 0) {
            const deduction = Math.min(user.bonusBalance, remainingToDeduct);
            user.bonusBalance -= deduction;
            remainingToDeduct -= deduction;
        }

        // 3. Deduct from stakingBalance
        if (remainingToDeduct > 0 && user.stakingBalance > 0) {
            const deduction = Math.min(user.stakingBalance, remainingToDeduct);
            user.stakingBalance -= deduction;
            remainingToDeduct -= deduction;
        }

        await user.save();

        // Calculate Values (1 Coin = 0.25 USDT)
        const usdtRequested = coins / 4;
        const taxUsdt = usdtRequested * 0.05; // 5% Flat Tax
        const netUsdt = usdtRequested - taxUsdt;

        const withdrawal = await Withdrawal.create({
            user: user._id,
            coins,
            usdtRequested,
            taxUsdt,
            netUsdt,
            safePalId
        });

        // Record a transaction for the deduction
        await Transaction.create({
            user: user._id,
            type: 'withdrawal_req',
            amount: -coins,
            description: 'Withdrawal processing locked'
        });

        res.status(201).json(withdrawal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error creating withdrawal.' });
    }
};

// @desc    Get user's withdrawals
// @route   GET /api/withdrawals/my
// @access  Private
const getMyWithdrawals = async (req, res) => {
    try {
        const withdrawals = await Withdrawal.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(withdrawals);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching withdrawals' });
    }
};

// @desc    Get all withdrawals (Admin)
// @route   GET /api/withdrawals/all
// @access  Private/Admin
const getAllWithdrawals = async (req, res) => {
    try {
        const withdrawals = await Withdrawal.find().populate('user', 'name email userId').sort({ createdAt: -1 });
        res.json(withdrawals);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching all withdrawals' });
    }
};

// @desc    Approve Withdrawal
// @route   PUT /api/withdrawals/:id/approve
// @access  Private/Admin
const approveWithdrawal = async (req, res) => {
    try {
        const withdrawal = await Withdrawal.findById(req.params.id);
        if (!withdrawal) {
            return res.status(404).json({ message: 'Withdrawal request not found' });
        }

        if (withdrawal.status !== 'Pending') {
            return res.status(400).json({ message: `Cannot approve a ${withdrawal.status} request` });
        }

        withdrawal.status = 'Approved';
        await withdrawal.save();

        const user = await User.findById(withdrawal.user);
        if (user) {
            user.totalWithdrawn = (user.totalWithdrawn || 0) + withdrawal.netUsdt;
            await user.save();
        }

        // Create notification
        await Notification.create({
            user: withdrawal.user,
            title: 'Withdrawal Approved',
            message: `Your withdrawal of ${withdrawal.coins} Coins (${withdrawal.netUsdt} USDT Net) has been approved and sent to your SafePal account.`,
            type: 'system'
        });

        res.json(withdrawal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error approving withdrawal' });
    }
};

// @desc    Reject Withdrawal
// @route   PUT /api/withdrawals/:id/reject
// @access  Private/Admin
const rejectWithdrawal = async (req, res) => {
    try {
        const { adminMessage } = req.body;
        const withdrawal = await Withdrawal.findById(req.params.id);
        
        if (!withdrawal) {
            return res.status(404).json({ message: 'Withdrawal request not found' });
        }

        if (withdrawal.status !== 'Pending') {
            return res.status(400).json({ message: `Cannot reject a ${withdrawal.status} request` });
        }

        withdrawal.status = 'Rejected';
        withdrawal.adminMessage = adminMessage || 'Rejected by administration';
        await withdrawal.save();

        // Refund coins back to Commission Balance to be safe and simple
        const user = await User.findById(withdrawal.user);
        if (user) {
            user.commissionBalance = (user.commissionBalance || 0) + withdrawal.coins;
            await user.save();

            // Record refund transaction
            await Transaction.create({
                user: user._id,
                type: 'refund',
                amount: withdrawal.coins,
                description: `Withdrawal ${withdrawal.requestId} rejected refund`
            });

            // Create notification
            await Notification.create({
                user: user._id,
                title: 'Withdrawal Rejected',
                message: `Your withdrawal of ${withdrawal.coins} Coins was rejected. Reason: ${withdrawal.adminMessage}. Coins have been refunded.`,
                type: 'alert'
            });
        }

        res.json(withdrawal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error rejecting withdrawal' });
    }
};

module.exports = {
    submitWithdrawal,
    getMyWithdrawals,
    getAllWithdrawals,
    approveWithdrawal,
    rejectWithdrawal
};
