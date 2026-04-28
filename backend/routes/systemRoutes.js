const express = require('express');
const router = express.Router();
const { getGlobalCoins, buyPlan, getMyInvestments, getSystemSettings, getMyTransactions } = require('../controllers/systemController');
const { submitPlanRequest, getMyPlanRequests } = require('../controllers/planRequestController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../utils/upload');


const { getDirectReferrals, getTeamNetwork } = require('../controllers/referralController');

router.get('/coins', getGlobalCoins);
router.get('/settings', getSystemSettings);
router.post('/invest', protect, buyPlan);
router.post('/plan-request', protect, upload.single('screenshot'), submitPlanRequest);
router.get('/my-plan-requests', protect, getMyPlanRequests);
router.get('/my-investments', protect, getMyInvestments);
router.get('/my-transactions', protect, getMyTransactions);
router.get('/my-direct-referrals', protect, getDirectReferrals);
router.get('/my-team-network', protect, getTeamNetwork);


module.exports = router;
