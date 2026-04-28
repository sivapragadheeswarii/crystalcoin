const express = require('express');
const router = express.Router();
const { protect, adminBase } = require('../middleware/authMiddleware');
const {
    submitWithdrawal,
    getMyWithdrawals,
    getAllWithdrawals,
    approveWithdrawal,
    rejectWithdrawal
} = require('../controllers/withdrawController');

// User routes
router.post('/request', protect, submitWithdrawal);
router.get('/my', protect, getMyWithdrawals);

// Admin routes
router.get('/all', protect, adminBase, getAllWithdrawals);
router.put('/:id/approve', protect, adminBase, approveWithdrawal);
router.put('/:id/reject', protect, adminBase, rejectWithdrawal);

module.exports = router;
