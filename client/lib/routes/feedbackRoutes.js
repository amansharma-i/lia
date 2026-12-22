const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { sendEmail } = require('../config/email');
const { createNotification } = require('../utils/notificationService');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '..', 'uploads', 'feedback');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];
    const allowedTypes = [...allowedImageTypes, ...allowedVideoTypes];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images and videos are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024, files: 5 },
    fileFilter: fileFilter,
});

// ==========================================
// SUBMIT FEEDBACK
// ==========================================
router.post('/submit', protect, upload.array('files', 5), async (req, res) => {
    try {
        const { type, title, description, priority, page } = req.body;
        const user = req.user;
        const files = req.files || [];

        if (!title || !description) {
            return res.status(400).json({ success: false, message: 'Title and description are required' });
        }

        // Save feedback to database
        const feedback = await Feedback.create({
            user: user._id,
            type: type || 'General Feedback',
            title,
            description,
            priority: priority || 'Medium',
            page: page || '',
            files: files.map(f => ({
                filename: f.filename,
                originalname: f.originalname,
                mimetype: f.mimetype,
                size: f.size,
                path: f.path,
            })),
        });

        const feedbackType = type || 'General Feedback';
        const feedbackPriority = priority || 'Medium';
        const currentPage = page || 'Unknown';

        let fileListHtml = '';
        if (files.length > 0) {
            fileListHtml = '<p><strong>Attached Files:</strong></p><ul>';
            files.forEach((file) => {
                const fileSize = (file.size / (1024 * 1024)).toFixed(2);
                const fileType = file.mimetype.startsWith('video/') ? 'Video' : 'Image';
                fileListHtml += '<li>' + fileType + ': ' + file.originalname + ' (' + fileSize + ' MB)</li>';
            });
            fileListHtml += '</ul>';
        }

        const emailHtml = '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;background:#fff;border-radius:12px;border:1px solid #eee;">' +
            '<div style="background:#D81B60;padding:20px;border-radius:12px 12px 0 0;text-align:center;color:white;">' +
            '<h2 style="margin:0;">New Feedback #' + feedback._id.toString().slice(-6).toUpperCase() + '</h2>' +
            '<p style="margin:5px 0 0;font-size:12px;opacity:0.8;">LIA Cloud Invoicing</p></div>' +
            '<div style="padding:20px;">' +
            '<table style="width:100%;border-collapse:collapse;">' +
            '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;color:#D81B60;width:120px;">Type:</td><td style="padding:8px;border-bottom:1px solid #eee;">' +
            '<span style="background:' + (feedbackType === 'Bug Report' ? '#FFEBEE' : feedbackType === 'Feature Request' ? '#E3F2FD' : '#FFF3E0') + ';padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700;">' + feedbackType + '</span></td></tr>' +
            '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;color:#D81B60;">Priority:</td><td style="padding:8px;border-bottom:1px solid #eee;">' + feedbackPriority + '</td></tr>' +
            '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;color:#D81B60;">Title:</td><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;">' + title + '</td></tr>' +
            '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;color:#D81B60;">User:</td><td style="padding:8px;border-bottom:1px solid #eee;">' + user.companyName + ' (' + user.email + ')</td></tr>' +
            '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;color:#D81B60;">Page:</td><td style="padding:8px;border-bottom:1px solid #eee;">' + currentPage + '</td></tr>' +
            '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;color:#D81B60;">Time:</td><td style="padding:8px;border-bottom:1px solid #eee;">' + new Date().toLocaleString() + '</td></tr>' +
            '</table>' +
            '<div style="margin-top:16px;padding:16px;background:#F9F9FB;border-radius:8px;border-left:4px solid #D81B60;">' +
            '<p style="font-weight:600;color:#D81B60;margin:0 0 8px;">Description:</p>' +
            '<p style="margin:0;line-height:1.6;color:#333;">' + description.replace(/\n/g, '<br>') + '</p></div>' +
            fileListHtml +
            '<div style="margin-top:20px;padding:16px;background:#FFF5F7;border-radius:8px;border:1px dashed #D81B60;">' +
            '<p style="font-weight:600;color:#D81B60;margin:0 0 8px;">Reply Instructions:</p>' +
            '<p style="margin:0;font-size:12px;color:#666;">To respond to this user, simply reply to this email. Your response will be sent to the user as an in-app notification and email. The feedback ID is <strong>#' + feedback._id.toString().slice(-6).toUpperCase() + '</strong></p></div>' +
            '</div>' +
            '<div style="background:#F0F0F0;padding:12px;border-radius:0 0 12px 12px;text-align:center;">' +
            '<p style="margin:0;font-size:11px;color:#999;">Feedback ID: #' + feedback._id.toString().slice(-6).toUpperCase() + ' | Sent from LIA Feedback System</p></div></div>';

        await sendEmail({
            to: 'zeozeap@gmail.com',
            subject: '[' + feedbackType + '] #' + feedback._id.toString().slice(-6).toUpperCase() + ' - ' + title,
            html: emailHtml,
            userId: user._id,
            emailType: 'feedback',
            metadata: { feedbackId: feedback._id, type: feedbackType },
        });

        // Notify user that feedback was received
        await createNotification({
            userId: user._id,
            type: 'system_alert',
            title: 'Feedback Received',
            message: 'Your feedback "' + title + '" has been submitted. We will review it and respond soon.',
            priority: 'medium',
            metadata: { feedbackId: feedback._id },
        });

        res.json({
            success: true,
            message: 'Feedback submitted successfully! Thank you for helping us improve LIA.',
            feedbackId: feedback._id,
        });
    } catch (error) {
        console.error('Feedback submission error:', error);
        res.status(500).json({ success: false, message: 'Failed to submit feedback', error: error.message });
    }
});

// ==========================================
// GET USER'S FEEDBACKS
// ==========================================
router.get('/my', protect, async (req, res) => {
    try {
        const feedbacks = await Feedback.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);
        res.json({ success: true, feedbacks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch feedbacks' });
    }
});

// ==========================================
// ADMIN: RESPOND TO FEEDBACK (via email reply webhook)
// ==========================================
router.post('/admin-respond', async (req, res) => {
    try {
        const { feedbackId, response, adminEmail } = req.body;

        // Simple auth check - only allow from known admin email
        if (adminEmail !== 'zeozeap@gmail.com') {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const feedback = await Feedback.findById(feedbackId).populate('user');
        if (!feedback) {
            return res.status(404).json({ success: false, message: 'Feedback not found' });
        }

        // Update feedback with admin response
        feedback.adminResponse = response;
        feedback.adminRespondedAt = new Date();
        feedback.status = 'Resolved';
        await feedback.save();

        // Notify the user via in-app notification
        await createNotification({
            userId: feedback.user._id,
            type: 'system_alert',
            title: 'Admin Response: ' + feedback.title,
            message: response,
            priority: 'high',
            metadata: { feedbackId: feedback._id },
        });

        // Send email to user with admin response
        if (feedback.user.email) {
            const responseEmailHtml = '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:30px;background:#fff;border-radius:12px;border:1px solid #eee;">' +
                '<div style="background:#D81B60;padding:20px;border-radius:12px 12px 0 0;text-align:center;color:white;">' +
                '<h2 style="margin:0;">Response to Your Feedback</h2></div>' +
                '<div style="padding:20px;">' +
                '<p>Hello ' + (feedback.user.companyName || 'User') + ',</p>' +
                '<p>Thank you for your feedback regarding:</p>' +
                '<div style="background:#F9F9FB;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #D81B60;">' +
                '<p style="font-weight:600;margin:0;">' + feedback.title + '</p></div>' +
                '<div style="background:#FFF5F7;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #4CAF50;">' +
                '<p style="font-weight:600;color:#4CAF50;margin:0 0 8px;">Response from the CEO:</p>' +
                '<p style="margin:0;line-height:1.6;">' + response.replace(/\n/g, '<br>') + '</p></div>' +
                '<p>If you have any further questions, feel free to reply or submit more feedback.</p>' +
                '<p>Best regards,<br><strong>CEO</strong><br>LIA Cloud Invoicing</p></div>' +
                '<div style="background:#F0F0F0;padding:12px;border-radius:0 0 12px 12px;text-align:center;">' +
                '<p style="margin:0;font-size:11px;color:#999;">LIA Cloud Invoicing</p></div></div>';

            await sendEmail({
                to: feedback.user.email,
                subject: 'Response to your feedback: ' + feedback.title,
                html: responseEmailHtml,
                userId: feedback.user._id,
                emailType: 'notification',
                metadata: { feedbackId: feedback._id },
            });
        }

        res.json({ success: true, message: 'Response sent to user' });
    } catch (error) {
        console.error('Admin respond error:', error);
        res.status(500).json({ success: false, message: 'Failed to send response' });
    }
});

module.exports = router;