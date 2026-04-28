const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    ticketId: {
        type: String,
        unique: true
    },
    subject: {
        type: String,
        required: [true, 'Please add a subject for your ticket']
    },
    message: {
        type: String,
        required: [true, 'Please add a message describing your issue']
    },
    status: {
        type: String,
        enum: ['Open', 'Answered', 'Closed'],
        default: 'Open'
    },
    adminMessage: {
        type: String,
        default: ''
    },
    isReadByUser: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Pre-save hook to generate ticket ID
ticketSchema.pre('save', async function () {
    try {
        if (!this.ticketId) {
            const Ticket = this.constructor;
            const lastTicket = await Ticket.findOne({ ticketId: /^TCK/ }).sort({ createdAt: -1 });

            let nextNumber = 10001;
            if (lastTicket && lastTicket.ticketId) {
                const lastNumberStr = lastTicket.ticketId.replace('TCK', '');
                const parsed = parseInt(lastNumberStr, 10);
                if (!isNaN(parsed)) {
                    nextNumber = parsed + 1;
                }
            }
            this.ticketId = `TCK${nextNumber}`;
        }
    } catch (err) {
        console.error('PRE_SAVE_HOOK_ERROR:', err);
        throw err;
    }
});

module.exports = mongoose.model('Ticket', ticketSchema);
