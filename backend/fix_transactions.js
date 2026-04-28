const mongoose = require('mongoose');
require('dotenv').config();
const Transaction = require('./models/Transaction');
const User = require('./models/User');

async function fixData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find transactions that are actually bonuses but tagged as rewards
        const result = await Transaction.updateMany(
            { type: 'reward', amount: 600, description: /Welcome Bonus/i },
            { $set: { type: 'bonus' } }
        );

        console.log(`Updated ${result.modifiedCount} transactions.`);

        // Also ensure they are in bonusBalance, not interestBalance if misaligned
        // (Though the controller seemed to do this right, let's check)
        
        await mongoose.disconnect();
        console.log('Disconnected');
    } catch (err) {
        console.error(err);
    }
}

fixData();
