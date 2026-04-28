const express = require('express');
const path = require('path');

const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const systemRoutes = require('./routes/systemRoutes');
const planRoutes = require('./routes/planRoutes');
const stakingPlanRoutes = require('./routes/stakingPlanRoutes');
const bonusRoutes = require('./routes/bonusRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const withdrawRoutes = require('./routes/withdrawRoutes');
const initStakingCron = require('./cron/stakingCron');

dotenv.config();

// Connect to MongoDB
connectDB().then(() => {
    // Start Staking Reward Cron Job
    initStakingCron();
});

const app = express();

// Middleware
app.use(cors({
    origin: '*', // In production, replace with your frontend URL
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));



// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/staking-plans', stakingPlanRoutes);
app.use('/api/bonus', bonusRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/super', superAdminRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/withdrawals', withdrawRoutes);

// Basic Route for health check
app.get('/', (req, res) => {
    res.send('Cristal Coin API is running...');
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    const fs = require('fs');

    // Special handling for Multer errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File too large. Max limit is 5MB.' });
    }

    const errInfo = {
        timestamp: new Date().toISOString(),
        error: err.message || err,
        code: err.code || 'UNKNOWN',
        stack: err.stack || 'No stack available',
        url: req.url,
        method: req.method
    };

    try {
        fs.appendFileSync('debug.log', 'GLOBAL ERROR: ' + JSON.stringify(errInfo, null, 2) + '\n---\n');
    } catch (fsErr) {
        console.error('Failed to write to debug.log:', fsErr);
    }

    console.error('ERROR_HANDLER:', err.stack || err);
    res.status(err.status || 500).json({
        message: err.message || err || 'Server Error',
        stack: process.env.NODE_ENV === 'production' ? null : (err.stack || null)
    });
});


const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
