const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ['reward', 'investment', 'withdrawal', 'referral', 'withdrawal_req', 'refund', 'bonus'],
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'completed'
    },
    description: {
        type: String,
        default: ''
    },
    investment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Investment'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Transaction', transactionSchema);
