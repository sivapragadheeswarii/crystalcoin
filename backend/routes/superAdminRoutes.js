const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/authMiddleware');
const {
    getAllAdmins,
    promoteToAdmin,
    demoteAdmin,
    getAllUsers
} = require('../controllers/superAdminController');
const { updateSystemSettings } = require('../controllers/adminController');
const upload = require('../utils/upload');

// All routes here are protected and super-admin only
router.use(protect);
router.use(superAdminOnly);

router.get('/admins', getAllAdmins);
router.get('/all-users', getAllUsers);
router.post('/promote', promoteToAdmin);
router.post('/demote', demoteAdmin);
router.post('/settings', upload.single('adminQR'), updateSystemSettings);
router.put('/settings', upload.single('adminQR'), updateSystemSettings);


module.exports = router;
