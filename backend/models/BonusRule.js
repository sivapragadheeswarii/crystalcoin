const mongoose = require('mongoose');

const bonusRuleSchema = new mongoose.Schema({
    threshold: {
        type: Number,
        required: true,
        unique: true
    },
    bonusAmount: {
        type: Number,
        required: true
    },
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('BonusRule', bonusRuleSchema);
