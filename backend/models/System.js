const mongoose = require('mongoose');

const systemSchema = new mongoose.Schema({
    totalCoins: {
        type: Number,
        default: 1000000
    },
    totalSupply: {
        type: Number,
        default: 1000000
    },
    adminQR: {
        type: String,
        default: 'placeholder-qr.png'
    },
    adminUPI: {
        type: String,
        default: 'cristaladmin@upi'
    },
    stakingRewardsEnabled: {
        type: Boolean,
        default: true
    },
    highTierBonusThreshold: {
        type: Number,
        default: 500
    },
    highTierBonusPercentage: {
        type: Number,
        default: 30
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('System', systemSchema);
