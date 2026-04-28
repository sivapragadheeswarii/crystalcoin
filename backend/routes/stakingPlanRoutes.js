const express = require('express');
const router = express.Router();
const { getStakingPlans, addStakingPlan, updateStakingPlan, deleteStakingPlan } = require('../controllers/stakingPlanController');
const { protect, adminBase } = require('../middleware/authMiddleware');

router.route('/')
    .get(getStakingPlans)
    .post(protect, adminBase, addStakingPlan);

router.route('/:id')
    .put(protect, adminBase, updateStakingPlan)
    .delete(protect, adminBase, deleteStakingPlan);

module.exports = router;
