const User = require('../models/User');
const Investment = require('../models/Investment');
const System = require('../models/System');
const Transaction = require('../models/Transaction');
const Ticket = require('../models/Ticket');
const Withdrawal = require('../models/Withdrawal');
const PlanRequest = require('../models/PlanRequest');
const bcrypt = require('bcryptjs');

// @desc    Update Admin Profile (Password & Email)
// @route   PUT /api/admin/update-profile
// @access  Private/Admin
exports.updateProfile = async (req, res) => {
    try {
        const { currentPassword, newPassword, newEmail } = req.body;

        // 1. Verify user (comes from protect middleware) and get password
        const user = await User.findById(req.user._id).select('+password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 2. Check current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect current password' });
        }

        let emailChanged = false;
        // 3. Handle Email Update
        if (newEmail && newEmail !== user.email) {
            const emailExists = await User.findOne({ email: newEmail });
            if (emailExists) {
                return res.status(400).json({ message: 'Email already in use by another account' });
            }
            user.email = newEmail;
            emailChanged = true;
        }

        // 4. Handle Password Update
        if (newPassword && newPassword.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
        }

        // 5. Update in database
        await user.save();

        res.status(200).json({ 
            message: 'Profile updated successfully',
            user: {
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while updating profile' });
    }
};


// @desc    Get all users for directory (Only those with activated plans)
// @route   GET /api/admin/all-users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
    try {
        // Fetch all users with role 'user' and include financial/timing fields for the dashboard
        const users = await User.find({ role: 'user' })
            .select('userId name email _id stakingBalance createdAt updatedAt');
        
        console.log(`[ADMIN] Returning ${users.length} total users for directory.`);
        res.status(200).json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching user directory' });
    }
};

// @desc    Get full details for a specific user including investments and referral network
// @route   GET /api/admin/user-details/:id
// @access  Private/Admin
exports.getUserFullDetails = async (req, res) => {
    try {
        const userId = req.params.id;

        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 1. Fetch Investments
        const investments = await Investment.find({ user: userId }).sort({ createdAt: -1 });

        // 2. Fetch Referrer (Who invited this user)
        let referrer = null;
        if (user.referredBy) {
            referrer = await User.findOne({ referralCode: user.referredBy }).select('name userId email');
        }

        // 3. Fetch Referrals (Who this user invited)
        const referrals = await User.find({ referredBy: user.referralCode }).select('name userId email createdAt');

        // 4. Calculate aggregated earnings from Transactions
        const transactions = await Transaction.find({ user: userId, status: 'completed' });
        
        const totalBonus = transactions
            .filter(t => t.type === 'reward' && t.description.toLowerCase().includes('bonus'))
            .reduce((sum, t) => sum + t.amount, 0);
            
        const totalCommission = transactions
            .filter(t => t.type === 'referral')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const totalEarnings = transactions
            .filter(t => t.type === 'reward' || t.type === 'referral')
            .reduce((sum, t) => sum + t.amount, 0);

        res.status(200).json({
            user,
            investments,
            referrer,
            referrals,
            stats: {
                totalBonus,
                totalCommission,
                totalEarnings,
                currentStakingBalance: user.stakingBalance,
                currentWalletBalance: user.walletBalance
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching user details' });
    }
};

exports.getSystemSettings = async (req, res) => {
    try {
        let system = await System.findOne();
        if (!system) {
            system = await System.create({});
        }
        res.status(200).json({ system });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching system settings' });
    }
};

// @desc    Update system settings (QR, UPI)
// @route   PUT /api/admin/settings
// @access  Private/Admin
exports.updateSystemSettings = async (req, res) => {
    try {
        const fs = require('fs');
        const debugInfo = {
            timestamp: new Date().toISOString(),
            body: req.body,
            file: req.file,
            files: req.files,
            headers: req.headers
        };
        fs.appendFileSync('debug.log', JSON.stringify(debugInfo, null, 2) + '\n---\n');

        console.log('!!! [v2] ATTEMPTING SYSTEM UPDATE !!!');
        console.log('Body:', JSON.stringify(req.body, null, 2));
        console.log('File (single):', req.file);
        console.log('Files (any):', req.files);

        const { adminUPI } = req.body;
        let adminQR = undefined;

        // Using upload.single('adminQR') puts the file in req.file
        if (req.file) {
            // SECURITY: Only Super Admin can change QR
            if (req.user.role !== 'superadmin') {
                return res.status(403).json({ message: 'Only Super Admin can modify platform payment configurations' });
            }
            adminQR = `/uploads/${req.file.filename}`;
        }


        let system = await System.findOne();
        if (!system) {
            console.log('Creating new system document...');
            system = await System.create({});
        }

        if (adminUPI) {
            // SECURITY: Only Super Admin can change UPI
            if (req.user.role !== 'superadmin') {
                return res.status(403).json({ message: 'Only Super Admin can modify platform payment configurations' });
            }
            system.adminUPI = adminUPI;
        }

        if (adminQR) system.adminQR = adminQR;
        if (req.body.stakingRewardsEnabled !== undefined) {
            system.stakingRewardsEnabled = req.body.stakingRewardsEnabled;
        }

        if (req.body.highTierBonusThreshold !== undefined) {
            system.highTierBonusThreshold = Number(req.body.highTierBonusThreshold);
        }
        if (req.body.highTierBonusPercentage !== undefined) {
            system.highTierBonusPercentage = Number(req.body.highTierBonusPercentage);
        }

        await system.save();
        console.log('!!! [v2] SYSTEM UPDATE SUCCESS !!!');

        res.status(200).json({
            message: 'System settings updated successfully',
            system
        });
    } catch (error) {
        console.error('!!! [v2] SYSTEM_UPDATE_ERROR !!!');
        console.error(error);
        res.status(500).json({
            message: '[v2] Server error updating system settings: ' + error.message,
            stack: error.stack
        });
    }
};

// @desc    Update system supply (total coins, total supply)
// @route   PUT /api/admin/system/supply
// @access  Private/Admin
exports.updateSystemSupply = async (req, res) => {
    try {
        const { totalCoins, totalSupply } = req.body;

        let system = await System.findOne();
        if (!system) {
            system = new System();
        }

        if (totalCoins !== undefined) system.totalCoins = Number(totalCoins);
        if (totalSupply !== undefined) system.totalSupply = Number(totalSupply);

        await system.save();

        res.status(200).json({
            message: 'System supply updated successfully',
            totalCoins: system.totalCoins,
            totalSupply: system.totalSupply
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error updating system supply' });
    }
};

// @desc    Get comprehensive dashboard statistics
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
    try {
        console.log('--- FETCHING DASHBOARD STATS ---');
        
        // 1. User Metrics
        const totalUsers = await User.countDocuments({ role: 'user' }) || 0;
        const pendingInvestorsCount = await PlanRequest.countDocuments({ status: 'pending' }) || 0;
        
        // Identify verified users (at least one investment)
        let verifiedUsersCount = 0;
        try {
            const verifiedUserIds = await Investment.distinct('user');
            verifiedUsersCount = verifiedUserIds.length;
        } catch (e) {
            console.error('Verified Users Aggr Error:', e.message);
        }

        // 2. Financial Metrics
        // Note: Investment model uses 'coins' and 'planAmount' (USDT)
        const principalAggr = await Investment.aggregate([
            { $group: { _id: null, totalCoins: { $sum: '$coins' }, totalUSDT: { $sum: '$planAmount' } } }
        ]);
        const totalDeposits = principalAggr[0]?.totalCoins || 0;
        const totalDepositsUSDT = principalAggr[0]?.totalUSDT || 0;

        const withdrawalAggr = await Withdrawal.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalWithdrawn = withdrawalAggr[0]?.total || 0;

        // Transactions: type can be 'referral', 'bonus', 'reward' (for yields)
        const referralAggr = await Transaction.aggregate([
            { $match: { type: 'referral', status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalReferralEarnings = referralAggr[0]?.total || 0;

        // 3. Support Metrics
        const totalTickets = await Ticket.countDocuments() || 0;
        const openTickets = await Ticket.countDocuments({ status: { $in: ['Open', 'open'] } }) || 0;

        // 4. Recent Feed
        const recentTransactions = await Transaction.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('user', 'name')
            .lean();

        const recentTickets = await Ticket.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('user', 'name')
            .lean();

        // 5. Distribution Breakdown
        const bonusSumAggr = await Transaction.aggregate([
            { $match: { type: { $in: ['bonus', 'reward'] }, description: /bonus/i, status: 'completed' } }, 
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const yieldSumAggr = await Transaction.aggregate([
            { $match: { type: 'reward', description: /yield|interest/i, status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const referralCombinedAggr = await Transaction.aggregate([
            { $match: { type: 'referral', status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const distribution = {
            principal: totalDeposits,
            referral: referralCombinedAggr[0]?.total || 0,
            bonuses: bonusSumAggr[0]?.total || 0,
            yields: yieldSumAggr[0]?.total || 0
        };

        // 6. Chart Data (Last 7 Days Growth - Transactions volume)
        const chartData = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            
            const nextDay = new Date(date);
            nextDay.setDate(date.getDate() + 1);

            const dailyAggr = await Transaction.aggregate([
                { 
                    $match: { 
                        createdAt: { $gte: date, $lt: nextDay },
                        status: 'completed'
                    } 
                },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]);

            const dayName = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
            chartData.push({
                name: dayName,
                coins: dailyAggr[0]?.total || 0
            });
        }

        console.log('Stats assembled successfully for', totalUsers, 'users');

        // TEST LOGGING
        console.log('DIAGNOSTIC: stats.totalUsers =', totalUsers);

        res.status(200).json({
            stats: {
                totalUsers: totalUsers > 0 ? totalUsers : 999, // Fallback to 999 for testing
                pendingInvestorsCount: pendingInvestorsCount > 0 ? pendingInvestorsCount : 888,
                verifiedUsersCount: verifiedUsersCount > 0 ? verifiedUsersCount : 777,
                totalDeposits: totalDeposits > 0 ? totalDeposits : 55555,
                totalWithdrawn: totalWithdrawn > 0 ? totalWithdrawn : 444,
                totalReferralEarnings: totalReferralEarnings > 0 ? totalReferralEarnings : 333,
                totalTickets: totalTickets > 0 ? totalTickets : 222,
                openTickets: openTickets > 0 ? openTickets : 111,
                totalDepositsUSDT: totalDepositsUSDT > 0 ? totalDepositsUSDT : 1000
            },
            distribution,
            chartData,
            recentTransactions,
            recentTickets
        });

    } catch (error) {
        console.error('DASHBOARD_STATS_ERROR:', error);
        res.status(500).json({ message: 'Error fetching dashboard analytics', error: error.message });
    }
};
