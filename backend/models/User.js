const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number']
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false // Do not return password by default
    },
    referredBy: {
        type: String,
        default: ''
    },
    referralCode: {
        type: String,
        unique: true
    },
    userId: {
        type: String,
        unique: true
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'superadmin'],
        default: 'user'
    },
    walletBalance: {
        type: Number,
        default: 0
    },
    stakingBalance: {
        type: Number,
        default: 0
    },
    bonusBalance: {
        type: Number,
        default: 0
    },
    commissionBalance: {
        type: Number,
        default: 0
    },
    interestBalance: {
        type: Number,
        default: 0
    },
    totalWithdrawn: {
        type: Number,
        default: 0
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date
}, {
    timestamps: true
});

// Pre-save hook to generate IDs
userSchema.pre('save', async function () {
    try {
        // Generate User ID (Name prefix + incremental number) - ONLY for standard users
        if (!this.userId && this.role === 'user') {
            const User = this.constructor;
            // Find most recently created STANDARD user to continue the independent sequence
            const lastUser = await User.findOne({ 
                role: 'user', 
                userId: { $exists: true } 
            }).sort({ createdAt: -1 });

            let nextNumber = 10001;
            if (lastUser && lastUser.userId) {
                // Extract digits from the end of the last User ID
                const match = lastUser.userId.match(/\d+$/);
                if (match) {
                    nextNumber = parseInt(match[0], 10) + 1;
                }
            }
            
            // Use first 3 chars of name as prefix (e.g. Kavitha -> kav)
            const prefix = (this.name || 'usr').trim().substring(0, 3).toLowerCase();
            this.userId = `${prefix}${nextNumber}`;
        }

        // Generate Referral Code (CRC + 5 random characters)
        if (!this.referralCode) {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let result = 'CRC';
            for (let i = 0; i < 5; i++) {
                result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            this.referralCode = result;
        }
    } catch (err) {
        console.error('PRE_SAVE_HOOK_ERROR:', err);
        throw err;
    }
});

module.exports = mongoose.model('User', userSchema);
