const express = require('express');
const router = express.Router();
const Newsletter = require('../models/Newsletter');
const User = require('../models/User');
const { sendEmail } = require('../config/email');
const { newsletterWelcomeTemplate } = require('../utils/emailTemplates');
const { createNotification } = require('../utils/notificationService');

// Check subscription status
router.get('/status', async (req, res) => {
  try {
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!email) {
      return res.json({ subscribed: false });
    }
    const existing = await Newsletter.findOne({ email, subscribed: true });
    return res.json({ subscribed: Boolean(existing) });
  } catch (error) {
    return res.json({ subscribed: false });
  }
});

// Subscribe to newsletter & platform notifications
router.post('/subscribe', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    const record = await Newsletter.findOneAndUpdate(
      { email },
      { email, subscribed: true, source: req.body.source || 'footer' },
      { upsert: true, new: true }
    );

    // Send confirmation email (best-effort)
    try {
      await sendEmail({
        to: email,
        subject: 'Subscribed to LIA Updates & Newsletter',
        html: newsletterWelcomeTemplate(),
      });
    } catch (mailErr) {
      console.warn('Newsletter welcome email failed:', mailErr.message);
    }

    // Create in-app notification if user has an account
    try {
      const user = await User.findOne({ email });
      if (user) {
        await createNotification({
          userId: user._id,
          type: 'system',
          title: 'Newsletter subscribed',
          message: 'You are subscribed to LIA product updates and notifications.',
        });
      }
    } catch {
      // ignore notification failure
    }

    return res.status(201).json({
      success: true,
      subscribed: true,
      message: 'Subscribed to LIA updates and notifications.',
      data: { email: record.email },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Subscription failed' });
  }
});

module.exports = router;
