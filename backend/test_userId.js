const mongoose = require('mongoose');
const User = require('./models/User');

async function testUserIdGeneration() {
    try {
        await mongoose.connect('mongodb+srv://sivapragadheeswari2004:sivapragadheeswari@siva.ccriw9e.mongodb.net/cristal-coin?appName=siva');
        console.log('Connected to DB');

        // Create a dummy user
        const testUser = new User({
            name: 'Kavitha Devi',
            email: `test_kavi_${Date.now()}@example.com`,
            phone: '1234567890',
            password: 'password123'
        });

        await testUser.save();
        console.log('User created:', testUser.name);
        console.log('Generated User ID:', testUser.userId);

        const testUser2 = new User({
            name: 'Rajesh Kumar',
            email: `test_raj_${Date.now()}@example.com`,
            phone: '1234567890',
            password: 'password123'
        });

        await testUser2.save();
        console.log('User created:', testUser2.name);
        console.log('Generated User ID:', testUser2.userId);

        // Clean up
        await User.deleteOne({ _id: testUser._id });
        await User.deleteOne({ _id: testUser2._id });
        console.log('Cleanup complete');

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

testUserIdGeneration();
