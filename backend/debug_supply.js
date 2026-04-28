const mongoose = require('mongoose');
const dotenv = require('dotenv');
const System = require('./models/System');
const Investment = require('./models/Investment');
const PlanRequest = require('./models/PlanRequest');
const fs = require('fs');

dotenv.config();

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        let out = '--- DB Context ---\n';
        out += `URI: ${process.env.MONGO_URI.split('@')[1] || 'LocalDB'}\n`;

        const system = await System.findOne();
        out += '--- System Supply ---\n';
        out += `Current Total Coins (Reserve): ${system?.totalCoins}\n`;

        const investments = await Investment.find();
        const totalInvestedUSDT = investments.reduce((sum, inv) => sum + inv.planAmount, 0);
        const totalInvestedCoins = investments.reduce((sum, inv) => sum + inv.coins, 0);
        out += '--- Investment Totals ---\n';
        out += `Total USDT invested: ${totalInvestedUSDT}\n`;
        out += `Total Coins distributed: ${totalInvestedCoins}\n`;

        const approvedRequests = await PlanRequest.find({ status: 'approved' });
        out += '--- Approved Requests ---\n';
        out += `Count: ${approvedRequests.length}\n`;

        const recent = approvedRequests.slice(-10);
        recent.forEach(r => {
            out += `ID: ${r._id}, Amount: ${r.planAmount}, Date: ${r.updatedAt}, Status: ${r.status}\n`;
        });

        fs.writeFileSync('supply_report.txt', out);
        console.log('Report written to supply_report.txt');
        process.exit(0);
    } catch (err) {
        fs.writeFileSync('supply_report.txt', 'ERROR: ' + err.stack);
        process.exit(1);
    }
};

check();
