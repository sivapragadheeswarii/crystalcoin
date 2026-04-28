const StakingPlan = require('../models/StakingPlan');

// @desc    Get all staking plans
// @route   GET /api/staking-plans
// @access  Public (Active only) / Admin (All)
exports.getStakingPlans = async (req, res) => {
    try {
        const isAdmin = req.query.admin === 'true';
        const query = isAdmin ? {} : { active: true };
        const plans = await StakingPlan.find(query).sort({ duration: 1 });
        res.json(plans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a new staking plan
// @route   POST /api/staking-plans
// @access  Private/Admin
exports.addStakingPlan = async (req, res) => {
    try {
        const { duration, roi } = req.body;
        const plan = await StakingPlan.create({ duration, roi });
        res.status(201).json(plan);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update a staking plan
// @route   PUT /api/staking-plans/:id
// @access  Private/Admin
exports.updateStakingPlan = async (req, res) => {
    try {
        const plan = await StakingPlan.findById(req.params.id);
        if (plan) {
            plan.duration = req.body.duration || plan.duration;
            plan.roi = req.body.roi || plan.roi;
            if (req.body.active !== undefined) plan.active = req.body.active;
            
            const updatedPlan = await plan.save();
            res.json(updatedPlan);
        } else {
            res.status(404).json({ message: 'Staking plan not found' });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a staking plan
// @route   DELETE /api/staking-plans/:id
// @access  Private/Admin
exports.deleteStakingPlan = async (req, res) => {
    try {
        const plan = await StakingPlan.findById(req.params.id);
        if (plan) {
            await plan.deleteOne();
            res.json({ message: 'Staking plan removed' });
        } else {
            res.status(404).json({ message: 'Staking plan not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
