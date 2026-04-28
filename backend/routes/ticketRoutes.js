const express = require('express');
const router = express.Router();
const { protect, adminBase } = require('../middleware/authMiddleware');
const {
    createTicket,
    getMyTickets,
    getAllTickets,
    replyTicket,
    closeTicket,
    markAsRead
} = require('../controllers/ticketController');

// User routes
router.post('/', protect, createTicket);
router.get('/my-tickets', protect, getMyTickets);

// Admin routes
router.get('/all', protect, adminBase, getAllTickets);
router.put('/:id/reply', protect, adminBase, replyTicket);

// User or Admin can close
router.put('/:id/close', protect, closeTicket);
router.put('/:id/read', protect, markAsRead);

module.exports = router;
