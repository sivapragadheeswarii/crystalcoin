const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const resetAdminIds = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        // 1. Delete all standard users (test users)
        const deleted = await User.deleteMany({ role: 'user' });
        console.log(`[-] Deleted ${deleted.deletedCount} standard users.`);

        // 2. Reset Siva Admin
        const siva = await User.findOneAndUpdate(
            { email: 'sivapragadheeswari2004@gmail.com' },
            { $set: { userId: 'adm10001' } },
            { new: true }
        );
        if (siva) console.log(`[+] Reset Siva Admin ID to: ${siva.userId}`);

        // 3. Reset Super Admin
        const superAdmin = await User.findOneAndUpdate(
            { email: 'superadmin@cristalcoin.com' },
            { $set: { userId: 'sup10002' } },
            { new: true }
        );
        if (superAdmin) console.log(`[+] Reset Super Admin ID to: ${superAdmin.userId}`);

        console.log('Sequence reset complete. Next user will be 10003.');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

resetAdminIds();
