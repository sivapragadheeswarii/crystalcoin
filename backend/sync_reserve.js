const mongoose = require('mongoose');
const dotenv = require('dotenv');
const System = require('./models/System');
const Investment = require('./models/Investment');

dotenv.config();

const sync = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const investments = await Investment.find();

        let totalCoinsDistributed = 0;
        investments.forEach(inv => {
            // Use inv.coins if available, otherwise fallback to planAmount * 4
            totalCoinsDistributed += (inv.coins || (inv.planAmount * 4));
        });

        const TOTAL_CAP = 1000000;
        const correctReserve = TOTAL_CAP - totalCoinsDistributed;

        console.log('--- Reserve Correction ---');
        console.log('Total Coins Distributed:', totalCoinsDistributed);
        console.log('Calculated Reserve:', correctReserve);

        const system = await System.findOneAndUpdate({}, { totalCoins: correctReserve }, { new: true });
        console.log('Updated System Reserve in DB:', system.totalCoins);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

sync();
