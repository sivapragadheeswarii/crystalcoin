const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    requestId: {
        type: String,
        unique: true
    },
    coins: {
        type: Number,
        required: true
    },
    usdtRequested: {
        type: Number,
        required: true
    },
    taxUsdt: {
        type: Number,
        required: true
    },
    netUsdt: {
        type: Number,
        required: true
    },
    safePalId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    adminMessage: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

withdrawalSchema.pre('save', async function () {
    try {
        if (!this.requestId) {
            const Withdrawal = this.constructor;
            const lastReq = await Withdrawal.findOne({ requestId: /^WDR/ }).sort({ createdAt: -1 });

            let nextNumber = 10001;
            if (lastReq && lastReq.requestId) {
                const lastNumberStr = lastReq.requestId.replace('WDR', '');
                const parsed = parseInt(lastNumberStr, 10);
                if (!isNaN(parsed)) {
                    nextNumber = parsed + 1;
                }
            }
            this.requestId = `WDR${nextNumber}`;
        }
    } catch (err) {
        throw err;
    }
});

module.exports = mongoose.model('Withdrawal', withdrawalSchema);
