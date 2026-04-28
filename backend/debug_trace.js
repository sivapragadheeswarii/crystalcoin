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
        let out = '--- Full Approval Log ---\n';

        const requests = await PlanRequest.find({ status: 'approved' }).sort({ updatedAt: 1 });
        let runningSupply = 1000000;

        requests.forEach((r, i) => {
            const coins = r.planAmount * 4;
            out += `[${i + 1}] ID: ${r._id}, USDT: ${r.planAmount}, Coins: ${coins}, Date: ${r.updatedAt}\n`;
        });

        const system = await System.findOne();
        out += `\nFinal DB Reserve: ${system.totalCoins}\n`;

        const investments = await Investment.find().sort({ createdAt: 1 });
        out += '\n--- Investment Records ---\n';
        investments.forEach((inv, i) => {
            out += `[${i + 1}] USDT: ${inv.planAmount}, Coins: ${inv.coins}, Date: ${inv.createdAt}\n`;
        });

        fs.writeFileSync('full_supply_trace.txt', out);
        console.log('Trace written to full_supply_trace.txt');
        process.exit(0);
    } catch (err) {
        fs.writeFileSync('full_supply_trace.txt', 'ERROR: ' + err.stack);
        process.exit(1);
    }
};

check();
