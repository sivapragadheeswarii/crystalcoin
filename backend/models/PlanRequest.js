const mongoose = require('mongoose');

const planRequestSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    planAmount: {
        type: Number,
        required: true
    },
    paypalId: {
        type: String,
        required: true
    },
    screenshot: {
        type: String, 
        required: true
    },
    kycDetails: {
        type: String, 
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    adminMessage: {
        type: String,
        default: ''
    },
    stakingYears: {
        type: Number,
        required: true,
        enum: [1, 2, 3]
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('PlanRequest', planRequestSchema);
