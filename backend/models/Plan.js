const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true,
        unique: true
    },
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Plan', planSchema);
