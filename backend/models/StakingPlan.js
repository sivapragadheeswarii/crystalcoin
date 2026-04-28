const mongoose = require('mongoose');

const stakingPlanSchema = new mongoose.Schema({
    duration: {
        type: Number,
        required: true, // in years
    },
    roi: {
        type: Number,
        required: true, // percentage per month
    },
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('StakingPlan', stakingPlanSchema);
