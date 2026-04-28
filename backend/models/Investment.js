const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    planAmount: {
        type: Number,
        required: true
    },
    coins: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: 'active'
    },
    stakingYears: {
        type: Number,
        required: true
    },
    lastRewardDate: {
        type: Date,
        default: Date.now // Start from the day it was created/approved
    },
    nextRewardDate: {
        type: Date,
        default: function () {
            const date = new Date();
            date.setMonth(date.getMonth() + 1);
            return date;
        }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Investment', investmentSchema);
