const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Models
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Investment = require('./models/Investment');
const PlanRequest = require('./models/PlanRequest');
const Notification = require('./models/Notification');
const Ticket = require('./models/Ticket');
const Withdrawal = require('./models/Withdrawal');
const System = require('./models/System');

dotenv.config();

const cleanDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected. Initiating Factory Reset...');

        // 1. Delete all dummy data (Transactions, Investments, Notifications, etc.)
        await Transaction.deleteMany();
        console.log('[-] Cleared all Transactions');

        await Investment.deleteMany();
        console.log('[-] Cleared all Investments');

        await PlanRequest.deleteMany();
        console.log('[-] Cleared all Plan Requests');

        await Notification.deleteMany();
        console.log('[-] Cleared all Notifications');

        await Ticket.deleteMany();
        console.log('[-] Cleared all Support Tickets');

        await Withdrawal.deleteMany();
        console.log('[-] Cleared all Withdrawals');

        // 2. Clear out Standard Users (but KEEP Admins and SuperAdmins)
        const deletedUsers = await User.deleteMany({ role: 'user' });
        console.log(`[-] Deleted ${deletedUsers.deletedCount} standard users (Admins are safe)`);

        // 3. Reset all Admin balances to 0, just in case
        await User.updateMany(
            { role: { $in: ['admin', 'superadmin'] } },
            { 
                $set: { 
                    walletBalance: 0, 
                    stakingBalance: 0, 
                    bonusBalance: 0, 
                    commissionBalance: 0 
                } 
            }
        );
        console.log('[+] Reset Admin & SuperAdmin wallet balances to 0');

        // 4. Reset System Global Coins exactly back to 10 Lakhs (1,000,000)
        let systemData = await System.findOne();
        if (systemData) {
            systemData.totalCoins = 1000000;
            systemData.totalSupply = 1000000;
            await systemData.save();
            console.log('[+] Restored Global Coin Supply back to 1,000,000 CC');
        } else {
            await System.create({ totalCoins: 1000000, totalSupply: 1000000 });
            console.log('[+] Created new System Config with 1,000,000 CC');
        }

        console.log('\n=============================================');
        console.log('✓ FACTORY RESET COMPLETE! System is 100% Fresh');
        console.log('=============================================');
        process.exit();
    } catch (error) {
        console.error('Migration Error:', error);
        process.exit(1);
    }
};

cleanDatabase();
