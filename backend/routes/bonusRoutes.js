const express = require('express');
const router = express.Router();
const { protect, adminBase } = require('../middleware/authMiddleware');
const { getBonusRules, createBonusRule, updateBonusRule, deleteBonusRule } = require('../controllers/bonusController');

router.get('/rules', protect, getBonusRules);
router.post('/rules', protect, adminBase, createBonusRule);
router.put('/rules/:id', protect, adminBase, updateBonusRule);
router.delete('/rules/:id', protect, adminBase, deleteBonusRule);

module.exports = router;
