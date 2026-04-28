const User = require('../models/User');

// @desc    Get all admins
// @route   GET /api/super/admins
// @access  SuperAdmin
exports.getAllAdmins = async (req, res) => {
    try {
        const admins = await User.find({ role: { $in: ['admin', 'superadmin'] } }).select('-password');
        res.json(admins);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching admins' });
    }
};

// @desc    Create/Promote an admin
// @route   POST /api/super/promote
// @access  SuperAdmin
exports.promoteToAdmin = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.role = 'admin';
        await user.save();

        res.json({ message: `${user.email} promoted to Admin successfully` });
    } catch (error) {
        res.status(500).json({ message: 'Error promoting user' });
    }
};

// @desc    Demote an admin to user
// @route   POST /api/super/demote
// @access  SuperAdmin
exports.demoteAdmin = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({ message: 'Admin not found' });
        }

        if (user.role === 'superadmin') {
            return res.status(400).json({ message: 'Cannot demote a Super Admin' });
        }

        user.role = 'user';
        await user.save();

        res.json({ message: `${user.email} demoted to User successfully` });
    } catch (error) {
        res.status(500).json({ message: 'Error demoting admin' });
    }
};

// @desc    Get all users (for management)
// @route   GET /api/super/all-users
// @access  SuperAdmin
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'user' }).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all users' });
    }
};
