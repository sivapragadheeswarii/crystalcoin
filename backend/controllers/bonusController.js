const BonusRule = require('../models/BonusRule');

// @desc    Get all bonus rules
// @route   GET /api/bonus/rules
// @access  Private/Admin
exports.getBonusRules = async (req, res) => {
    try {
        const rules = await BonusRule.find().sort({ threshold: 1 });
        res.json(rules);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching bonus rules' });
    }
};

// @desc    Create a bonus rule
// @route   POST /api/bonus/rules
// @access  Private/Admin
exports.createBonusRule = async (req, res) => {
    try {
        const { threshold, bonusAmount, active } = req.body;
        
        const existingRule = await BonusRule.findOne({ threshold: Number(threshold) });
        if (existingRule) {
            return res.status(400).json({ message: `A rule for threshold ${threshold} already exists.` });
        }

        const rule = await BonusRule.create({
            threshold: Number(threshold),
            bonusAmount: Number(bonusAmount),
            active: active !== undefined ? active : true
        });

        res.status(201).json(rule);
    } catch (error) {
        res.status(500).json({ message: 'Server error creating bonus rule' });
    }
};

// @desc    Update a bonus rule
// @route   PUT /api/bonus/rules/:id
// @access  Private/Admin
exports.updateBonusRule = async (req, res) => {
    try {
        const { threshold, bonusAmount, active } = req.body;
        const rule = await BonusRule.findById(req.params.id);

        if (!rule) {
            return res.status(404).json({ message: 'Rule not found' });
        }

        if (threshold !== undefined) rule.threshold = Number(threshold);
        if (bonusAmount !== undefined) rule.bonusAmount = Number(bonusAmount);
        if (active !== undefined) rule.active = active;

        await rule.save();
        res.json(rule);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating bonus rule' });
    }
};

// @desc    Delete a bonus rule
// @route   DELETE /api/bonus/rules/:id
// @access  Private/Admin
exports.deleteBonusRule = async (req, res) => {
    try {
        const rule = await BonusRule.findById(req.params.id);
        if (!rule) {
            return res.status(404).json({ message: 'Rule not found' });
        }

        await rule.deleteOne();
        res.json({ message: 'Rule removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting bonus rule' });
    }
};
