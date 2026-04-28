const Ticket = require('../models/Ticket');

// @desc    Create new support ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res) => {
    try {
        const { subject, message } = req.body;

        if (!subject || !message) {
            return res.status(400).json({ message: 'Please provide both subject and message' });
        }

        const ticket = await Ticket.create({
            user: req.user._id,
            subject,
            message
        });

        res.status(201).json(ticket);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error creating ticket' });
    }
};

// @desc    Get user's tickets
// @route   GET /api/tickets/my-tickets
// @access  Private
const getMyTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(tickets);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching your tickets' });
    }
};

// @desc    Get all tickets (Admin)
// @route   GET /api/tickets/all
// @access  Private/Admin
const getAllTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find().populate('user', 'name email userId').sort({ createdAt: -1 });
        res.json(tickets);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching all tickets' });
    }
};

// @desc    Reply to a ticket (Admin)
// @route   PUT /api/tickets/:id/reply
// @access  Private/Admin
const replyTicket = async (req, res) => {
    try {
        const { adminMessage } = req.body;
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        ticket.adminMessage = adminMessage;
        ticket.status = 'Answered';
        ticket.isReadByUser = false;
        await ticket.save();

        res.json({ message: 'Reply sent successfully', ticket });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error replying to ticket' });
    }
};

// @desc    Close a ticket
// @route   PUT /api/tickets/:id/close
// @access  Private
const closeTicket = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Only allow admin or the ticket owner to close it
        if (req.user.role !== 'admin' && req.user.role !== 'superadmin' && ticket.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to close this ticket' });
        }

        ticket.status = 'Closed';
        await ticket.save();

        res.json({ message: 'Ticket closed successfully', ticket });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error closing ticket' });
    }
};

// @desc    Mark ticket as read by user
// @route   PUT /api/tickets/:id/read
// @access  Private
const markAsRead = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Only allow the ticket owner to mark it as read
        if (ticket.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        ticket.isReadByUser = true;
        await ticket.save();

        res.json({ message: 'Ticket marked as read' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createTicket,
    getMyTickets,
    getAllTickets,
    replyTicket,
    closeTicket,
    markAsRead
};
