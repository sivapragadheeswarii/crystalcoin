const User = require('../models/User');
const Investment = require('../models/Investment');
const Transaction = require('../models/Transaction');

// @desc    Get direct referrals
// @route   GET /api/system/my-direct-referrals
// @access  Private
const getDirectReferrals = async (req, res) => {
    try {
        const user = req.user;
        if (!user.referralCode) {
            return res.json({
                summary: { totalCount: 0, activeCount: 0, inactiveCount: 0, totalEarnings: 0, referralRewards: 0 },
                referrals: [],
                chartData: []
            });
        }

        const directReferrals = await User.find({ referredBy: user.referralCode })
            .select('name email userId phone createdAt referralCode')
            .sort({ createdAt: -1 });

        const referralIds = directReferrals.map(r => r._id);
        
        // Fetch active status
        const activeInvestments = await Investment.find({ 
            user: { $in: referralIds },
            status: 'active'
        });
        const activeUserIds = new Set(activeInvestments.map(inv => inv.user.toString()));

        // Fetch earnings from transactions
        const referralTransactions = await Transaction.find({
            user: user._id,
            type: 'referral',
            status: 'completed'
        }).sort({ createdAt: 1 });

        const totalEarnings = referralTransactions.reduce((sum, tx) => sum + tx.amount, 0);

        // Group chart data for last 30 days
        const last30Days = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const earningsOnDay = referralTransactions
                .filter(tx => tx.createdAt.toISOString().split('T')[0] === dateStr)
                .reduce((sum, tx) => sum + tx.amount, 0);

            last30Days.push({
                date: date.toLocaleDateString('en-US', { day: '2-digit', month: 'short' }),
                earnings: earningsOnDay
            });
        }

        const formattedReferrals = directReferrals.map(r => ({
            _id: r._id,
            name: r.name,
            email: r.email,
            userId: r.userId,
            phone: r.phone,
            joinDate: r.createdAt,
            status: activeUserIds.has(r._id.toString()) ? 'Active' : 'Inactive',
            // In a production app, we would sum earnings specifically FROM this referral
            earnings: 0 
        }));

        res.json({
            summary: {
                totalCount: directReferrals.length,
                activeCount: activeUserIds.size,
                inactiveCount: directReferrals.length - activeUserIds.size,
                totalEarnings,
                referralRewards: totalEarnings // For now they are the same
            },
            referrals: formattedReferrals,
            chartData: last30Days
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching direct referrals' });
    }
};

// Helper function to get level users
const getReferralsByCodes = async (codes) => {
    if (!codes || codes.length === 0) return [];
    return await User.find({ referredBy: { $in: codes } })
        .select('name email userId referralCode referredBy createdAt');
};

// @desc    Get team network (e.g. up to 10 levels)
// @route   GET /api/system/my-team-network
// @access  Private
const getTeamNetwork = async (req, res) => {
    try {
        const user = req.user;
        const stats = {
            totalReferrals: 0,
            activeReferrals: 0,
            totalTeam: 0,
            totalLevels: 6,
            teamEarnings: user.commissionBalance || 0
        };

        if (!user.referralCode) {
            return res.json({ stats, network: [], levelStats: [], recentReferrals: [], topMembers: [] });
        }

        // Get upline
        let upline = null;
        if (user.referredBy) {
            upline = await User.findOne({ referralCode: user.referredBy }).select('name email userId referralCode');
        }

        const levels = [];
        let currentLevelCodes = [user.referralCode];
        const allNetworkUsers = [];
        const levelStats = [];

        // Fetch 6 levels
        for (let i = 1; i <= 6; i++) {
            if (currentLevelCodes.length === 0) {
                levelStats.push({ level: i, total: 0, active: 0, earnings: 0 });
                continue;
            }

            const levelUsers = await User.find({ referredBy: { $in: currentLevelCodes } })
                .select('name email userId referralCode referredBy createdAt walletBalance stakingBalance commissionBalance');
            
            if (levelUsers.length === 0) {
                levelStats.push({ level: i, total: 0, active: 0, earnings: 0 });
                currentLevelCodes = [];
                continue;
            }

            // Check activity (has investment)
            const userIds = levelUsers.map(u => u._id);
            const activeUserInvestments = await Investment.find({ user: { $in: userIds } });
            const activeUserIds = new Set(activeUserInvestments.map(inv => inv.user.toString()));

            const formattedUsers = levelUsers.map(u => ({
                ...u.toObject(),
                level: i,
                isActive: activeUserIds.has(u._id.toString())
            }));

            allNetworkUsers.push(...formattedUsers);
            
            const activeCount = formattedUsers.filter(u => u.isActive).length;
            
            levelStats.push({
                level: i,
                total: levelUsers.length,
                active: activeCount,
                earnings: 0 // In a production app, we would sum commissions from this level
            });

            if (i === 1) {
                stats.totalReferrals = levelUsers.length;
                stats.activeReferrals = activeCount;
            }

            currentLevelCodes = levelUsers.map(u => u.referralCode).filter(c => c);
            if (currentLevelCodes.length === 0) break;
        }

        stats.totalTeam = allNetworkUsers.length;

        // Recent direct referrals (Level 1 only)
        const recentReferrals = allNetworkUsers
            .filter(u => u.level === 1)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        // Top members (Level 1 users with largest downlines - simplified for now)
        // For a true "top members", we'd need to count sub-trees, but let's just use L1 for now
        const topMembers = allNetworkUsers
            .filter(u => u.level === 1)
            .map(u => ({
                name: u.name,
                userId: u.userId,
                level: u.level,
                joinedOn: u.createdAt,
                teamSize: allNetworkUsers.filter(nu => nu.referredBy === u.referralCode).length,
                isActive: u.isActive
            }))
            .sort((a, b) => b.teamSize - a.teamSize)
            .slice(0, 5);

        console.log(`[TEAM_NETWORK] Fetching for User: ${user.email}, ReferralCode: ${user.referralCode}`);
        
        res.json({
            upline,
            userCode: user.referralCode || '',
            userId: user.userId,
            stats,
            network: allNetworkUsers,
            levelStats,
            recentReferrals,
            topMembers
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching team network' });
    }
};

module.exports = { getDirectReferrals, getTeamNetwork };
