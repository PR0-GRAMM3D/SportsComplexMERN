const ContactMessage = require('../models/ContactMessage.model');

/**
 * Contact controller.
 *
 * The submit endpoint is public — anyone can send a message. Listing and
 * status updates are staff-only.
 */

/** POST /api/contact — public */
exports.submitMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    // Basic field validation up front for clearer error messages.
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        message: 'All fields (name, email, subject, message) are required.',
      });
    }

    const saved = await ContactMessage.create({ name, email, subject, message });
    console.log(`[contact] new message from ${email}: "${subject}"`);
    res.status(201).json({
      message: 'Thanks! Your message has been received. We\'ll get back to you soon.',
      id: saved._id,
    });
  } catch (err) {
    console.error('[contact.submitMessage]', err);
    next(err);
  }
};

/** GET /api/contact — staff only */
exports.getAllMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    console.error('[contact.getAllMessages]', err);
    next(err);
  }
};

/** PUT /api/contact/:id/status — staff only */
exports.updateMessageStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['new', 'read', 'replied'].includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: new, read, replied`,
      });
    }
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    res.json(msg);
  } catch (err) {
    console.error('[contact.updateMessageStatus]', err);
    next(err);
  }
};
