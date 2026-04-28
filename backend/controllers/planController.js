const Plan = require('../models/Plan');

// @desc    Get all plans
// @route   GET /api/plans
// @access  Public (User: active only, Admin: can request all)
const getPlans = async (req, res) => {
    try {
        const query = req.query.admin === 'true' ? {} : { active: true };
        const plans = await Plan.find(query).sort({ amount: 1 });
        res.json(plans);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching plans' });
    }
};

// @desc    Add a new plan
// @route   POST /api/plans
// @access  Private/Admin
const addPlan = async (req, res) => {
    try {
        const { amount } = req.body;
        const exists = await Plan.findOne({ amount });
        if (exists) {
            return res.status(400).json({ message: 'Plan with this amount already exists' });
        }
        const plan = await Plan.create({ amount });
        res.status(201).json(plan);
    } catch (error) {
        res.status(500).json({ message: 'Server error adding plan' });
    }
};

// @desc    Update a plan
// @route   PUT /api/plans/:id
// @access  Private/Admin
const updatePlan = async (req, res) => {
    try {
        const { amount, active } = req.body;
        const plan = await Plan.findById(req.params.id);
        if (!plan) {
            return res.status(404).json({ message: 'Plan not found' });
        }
        plan.amount = amount !== undefined ? amount : plan.amount;
        plan.active = active !== undefined ? active : plan.active;
        await plan.save();
        res.json(plan);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating plan' });
    }
};

// @desc    Delete a plan
// @route   DELETE /api/plans/:id
// @access  Private/Admin
const deletePlan = async (req, res) => {
    try {
        const plan = await Plan.findById(req.params.id);
        if (!plan) {
            return res.status(404).json({ message: 'Plan not found' });
        }
        await plan.deleteOne();
        res.json({ message: 'Plan removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting plan' });
    }
};

module.exports = { getPlans, addPlan, updatePlan, deletePlan };
