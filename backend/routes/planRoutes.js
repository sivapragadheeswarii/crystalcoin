const express = require('express');
const router = express.Router();
const { getPlans, addPlan, updatePlan, deletePlan } = require('../controllers/planController');
const { protect, adminBase } = require('../middleware/authMiddleware');

// Public route to get active plans
router.get('/', getPlans);

// Protected admin routes
router.post('/', protect, adminBase, addPlan);
router.put('/:id', protect, adminBase, updatePlan);
router.delete('/:id', protect, adminBase, deletePlan);

module.exports = router;
