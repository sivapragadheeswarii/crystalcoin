const express = require('express');
const router = express.Router();
const { protect, adminBase } = require('../middleware/authMiddleware');
const { updateProfile, getAllUsers, getUserFullDetails, getSystemSettings, updateSystemSettings, updateSystemSupply, getDashboardStats } = require('../controllers/adminController');

const upload = require('../utils/upload');
const { getPlanRequests, updatePlanRequestStatus } = require('../controllers/planRequestController');


// Admin Controllers
router.get('/dashboard-stats', protect, adminBase, getDashboardStats);
router.get('/all-users', protect, adminBase, getAllUsers);
router.get('/user-details/:id', protect, adminBase, getUserFullDetails);

// System Supply Management
router.put('/system/supply', protect, adminBase, updateSystemSupply);

router.get('/withdraw', protect, adminBase, (req, res) => {
    res.json({ message: 'Admin: Fetched all withdrawals' });
});

router.get('/reports', protect, adminBase, (req, res) => {
    res.json({ message: 'Admin: Fetched reports' });
});

router.get('/plan-requests', protect, adminBase, getPlanRequests);
router.put('/plan-requests/:id', protect, adminBase, updatePlanRequestStatus);


router.put('/update-profile', protect, adminBase, updateProfile);
router.put('/change-password', protect, adminBase, updateProfile); // Alias for compatibility

router.get('/settings', protect, adminBase, getSystemSettings);
router.put('/settings', protect, adminBase, upload.single('adminQR'), updateSystemSettings);



module.exports = router;
