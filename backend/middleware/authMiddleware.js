const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const adminBase = (req, res, next) => {
    console.log(`Authorization attempt by user: ${req.user ? req.user.email : 'unknown'}`);
    if (req.user && (req.user.role === 'admin' || req.user.role === 'superadmin')) {
        console.log(`Admin/SuperAdmin authorized: ${req.user.email}`);
        next();

    } else {
        res.status(403).json({ message: 'Not authorized as an admin' });
    }
};

const superAdminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'superadmin') {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as a Super Admin' });
    }
};

module.exports = { protect, adminBase, superAdminOnly };
