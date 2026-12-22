const jwt = require('jsonwebtoken');
const SiteAdmin = require('../models/SiteAdmin');
const User = require('../models/User');
const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const Product = require('../models/Product');
const EmailLog = require('../models/EmailLog');
const ActivityLog = require('../models/ActivityLog');
const Feedback = require('../models/Feedback');
const { sendEmail } = require('../config/email');

const generateAdminToken = (id) => {
    return jwt.sign({ id, type: 'site_admin' }, process.env.JWT_SECRET, { expiresIn: '8h' });
};

// Use the SAME reCAPTCHA v3 secret key as the main app
const verifyRecaptcha = async (token) => {
    if (!process.env.RECAPTCHA_SECRET_KEY) {
        console.log('reCAPTCHA not configured - allowing access');
        return true;
    }
    if (!token) {
        console.log('No reCAPTCHA token provided');
        return false;
    }
    try {
        const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'secret=' + process.env.RECAPTCHA_SECRET_KEY + '&response=' + token
        });
        const data = await response.json();
        console.log('reCAPTCHA v3 score:', data.score, 'for admin login');
        if (data.score !== undefined && data.score < 0.5) {
            console.log('reCAPTCHA v3 low score - possible bot');
            return false;
        }
        return data.success;
    } catch (error) {
        console.error('reCAPTCHA verification error:', error.message);
        return true;
    }
};

// ==========================================
// SITE ADMIN LOGIN
// ==========================================
const adminLogin = async (req, res) => {
    try {
        const { username, password, recaptchaToken } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ success: false, message: 'Username and password required' });
        }

        const isHuman = await verifyRecaptcha(recaptchaToken);
        if (!isHuman) {
            return res.status(400).json({ success: false, message: 'Security verification failed. Please try again.' });
        }

        const admin = await SiteAdmin.findOne({ username: username.toLowerCase() });
        if (!admin) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        if (admin.lockUntil && admin.lockUntil > Date.now()) {
            const minutesLeft = Math.ceil((admin.lockUntil - Date.now()) / 60000);
            return res.status(423).json({ 
                success: false, 
                message: 'Account locked due to too many attempts. Try again in ' + minutesLeft + ' minutes.' 
            });
        }

        const isMatch = await admin.comparePassword(password);
        if (!isMatch) {
            admin.loginAttempts += 1;
            if (admin.loginAttempts >= 5) {
                admin.lockUntil = new Date(Date.now() + 30 * 60 * 1000);
            }
            await admin.save();
            const attemptsLeft = 5 - admin.loginAttempts;
            return res.status(401).json({ 
                success: false, 
                message: attemptsLeft > 0 ? 'Invalid credentials. ' + attemptsLeft + ' attempts remaining.' : 'Account locked for 30 minutes.' 
            });
        }

        admin.loginAttempts = 0;
        admin.lockUntil = null;
        admin.lastLogin = new Date();
        await admin.save();

        const token = generateAdminToken(admin._id);

        res.cookie('admin_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 8 * 60 * 60 * 1000,
        });

        console.log('Site admin logged in:', admin.username);
        res.json({
            success: true,
            admin: { 
                id: admin._id, 
                username: admin.username, 
                name: admin.name, 
                email: admin.email 
            },
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
};

// ==========================================
// SITE ADMIN LOGOUT
// ==========================================
const adminLogout = async (req, res) => {
    res.cookie('admin_token', '', { 
        httpOnly: true, 
        expires: new Date(0),
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    res.json({ success: true, message: 'Logged out' });
};

// ==========================================
// DASHBOARD STATS
// ==========================================
const getDashboardStats = async (req, res) => {
    try {
        const now = new Date();
        const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
        const twentyFourHoursAgo = new Date(now - 24 * 60 * 60 * 1000);

        const [
            totalUsers, activeUsers24h, newUsers7d,
            totalInvoices, newInvoices7d,
            totalRevenue, totalClients, totalProducts,
            emailsSent24h, emailsOpened24h,
            openFeedbacks, totalFeedback,
            invoiceBreakdown, recentUsers, recentInvoices
        ] = await Promise.all([
            User.countDocuments(),
            ActivityLog.distinct('user', { action: 'login', createdAt: { $gte: twentyFourHoursAgo } }).then(u => u.length),
            User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
            Invoice.countDocuments(),
            Invoice.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
            Invoice.aggregate([{ $match: { status: 'Paid' } }, { $group: { _id: null, total: { $sum: '$grandTotal' } } }]),
            Client.countDocuments(),
            Product.countDocuments(),
            EmailLog.countDocuments({ createdAt: { $gte: twentyFourHoursAgo } }),
            EmailLog.countDocuments({ status: 'opened', createdAt: { $gte: twentyFourHoursAgo } }),
            Feedback.countDocuments({ status: 'Open' }),
            Feedback.countDocuments(),
            Invoice.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, value: { $sum: '$grandTotal' } } }]),
            User.find().select('-password -twoFactorSecret -twoFactorBackupCodes').sort({ createdAt: -1 }).limit(10),
            Invoice.find().populate('user', 'companyName email').populate('client', 'name').sort({ createdAt: -1 }).limit(10),
        ]);

        res.json({
            success: true,
            stats: {
                users: { total: totalUsers, active24h: activeUsers24h, new7d: newUsers7d },
                invoices: { total: totalInvoices, new7d: newInvoices7d },
                revenue: { total: totalRevenue[0]?.total || 0 },
                clients: { total: totalClients },
                products: { total: totalProducts },
                emails: { sent24h: emailsSent24h, opened24h: emailsOpened24h, openRate: emailsSent24h > 0 ? Math.round((emailsOpened24h / emailsSent24h) * 100) : 0 },
                feedback: { open: openFeedbacks, total: totalFeedback },
            },
            invoiceBreakdown,
            recentUsers,
            recentInvoices,
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch stats' });
    }
};

// ==========================================
// GET ALL USERS
// ==========================================
const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 50, search, status } = req.query;
        const query = {};
        if (search) {
            query.$or = [
                { companyName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }
        if (status === 'active') query.isActive = true;
        if (status === 'suspended') query.isActive = false;

        const users = await User.find(query)
            .select('-password -twoFactorSecret -twoFactorBackupCodes')
            .sort({ createdAt: -1 })
            .skip((parseInt(page) - 1) * parseInt(limit))
            .limit(parseInt(limit));

        const total = await User.countDocuments(query);

        res.json({ success: true, users, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch users' });
    }
};

// ==========================================
// GET USER DETAIL
// ==========================================
const getUserDetail = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password -twoFactorSecret -twoFactorBackupCodes');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const [invoiceCount, clientCount, productCount, revenue, recentActivity, recentEmails] = await Promise.all([
            Invoice.countDocuments({ user: user._id }),
            Client.countDocuments({ user: user._id }),
            Product.countDocuments({ user: user._id }),
            Invoice.aggregate([{ $match: { user: user._id, status: 'Paid' } }, { $group: { _id: null, total: { $sum: '$grandTotal' } } }]),
            ActivityLog.find({ user: user._id }).sort({ createdAt: -1 }).limit(10),
            EmailLog.find({ user: user._id }).sort({ createdAt: -1 }).limit(10),
        ]);

        res.json({
            success: true,
            user,
            stats: {
                invoices: invoiceCount,
                clients: clientCount,
                products: productCount,
                revenue: revenue[0]?.total || 0,
            },
            recentActivity,
            recentEmails,
        });
    } catch (error) {
        console.error('Get user detail error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch user details' });
    }
};

// ==========================================
// SUSPEND USER
// ==========================================
const suspendUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const { reason } = req.body;

        user.isActive = false;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();

        if (user.email) {
            await sendEmail({
                to: user.email,
                subject: 'Your LIA Account Has Been Suspended',
                html: '<div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:20px;background:#fff;border-radius:12px;border:1px solid #eee;"><h2 style="color:#F44336;">Account Suspended</h2><p>Your LIA account has been suspended by the site administrator.</p>' + (reason ? '<p><strong>Reason:</strong> ' + reason + '</p>' : '') + '<p>If you believe this is an error, please contact support.</p><hr><p style="color:#999;font-size:11px;">LIA Cloud Invoicing</p></div>',
                userId: user._id,
                emailType: 'notification',
            });
        }

        console.log('User suspended:', user.email, 'by admin:', req.siteAdmin.username);
        res.json({ success: true, message: 'User suspended successfully' });
    } catch (error) {
        console.error('Suspend user error:', error);
        res.status(500).json({ success: false, message: 'Failed to suspend user' });
    }
};

// ==========================================
// ACTIVATE USER
// ==========================================
const activateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        user.isActive = true;
        await user.save();

        if (user.email) {
            await sendEmail({
                to: user.email,
                subject: 'Your LIA Account Has Been Reinstated',
                html: '<div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:20px;background:#fff;border-radius:12px;border:1px solid #eee;"><h2 style="color:#4CAF50;">Account Reinstated</h2><p>Your LIA account has been reactivated. You can now login and access all features.</p><p>Welcome back!</p><hr><p style="color:#999;font-size:11px;">LIA Cloud Invoicing</p></div>',
                userId: user._id,
                emailType: 'notification',
            });
        }

        console.log('User activated:', user.email, 'by admin:', req.siteAdmin.username);
        res.json({ success: true, message: 'User activated successfully' });
    } catch (error) {
        console.error('Activate user error:', error);
        res.status(500).json({ success: false, message: 'Failed to activate user' });
    }
};

// ==========================================
// WARN USER
// ==========================================
const warnUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const { message } = req.body;
        if (!message) return res.status(400).json({ success: false, message: 'Warning message required' });

        if (user.email) {
            await sendEmail({
                to: user.email,
                subject: 'Important Notice from LIA Administration',
                html: '<div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:20px;background:#fff;border-radius:12px;border:1px solid #eee;"><h2 style="color:#FF9800;">Administrative Warning</h2><p>The site administration has sent you the following notice:</p><div style="background:#FFFBF0;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #FF9800;"><p style="margin:0;">' + message + '</p></div><p>Please address this matter promptly. Continued violations may result in account suspension.</p><hr><p style="color:#999;font-size:11px;">LIA Cloud Invoicing Administration</p></div>',
                userId: user._id,
                emailType: 'notification',
            });
        }

        console.log('Warning sent to:', user.email, 'by admin:', req.siteAdmin.username);
        res.json({ success: true, message: 'Warning sent to user' });
    } catch (error) {
        console.error('Warn user error:', error);
        res.status(500).json({ success: false, message: 'Failed to send warning' });
    }
};

// ==========================================
// SYSTEM HEALTH
// ==========================================
const getSystemHealth = async (req, res) => {
    try {
        const mongoose = require('mongoose');
        
        res.json({
            success: true,
            health: {
                server: {
                    uptime: process.uptime(),
                    memory: {
                        heapUsed: process.memoryUsage().heapUsed,
                        heapTotal: process.memoryUsage().heapTotal,
                        rss: process.memoryUsage().rss,
                    },
                    nodeVersion: process.version,
                    environment: process.env.NODE_ENV || 'development',
                    pid: process.pid,
                },
                database: {
                    status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
                    host: mongoose.connection.host || 'N/A',
                    name: mongoose.connection.name || 'N/A',
                },
                services: {
                    resend: !!process.env.RESEND_API_KEY,
                    cloudinary: !!process.env.CLOUDINARY_CLOUD_NAME,
                    googleOAuth: !!process.env.GOOGLE_CLIENT_ID,
                    recaptcha: !!process.env.RECAPTCHA_SECRET_KEY,
                },
                stats: {
                    totalUsers: await User.countDocuments(),
                    totalInvoices: await Invoice.countDocuments(),
                    totalEmails: await EmailLog.countDocuments(),
                    totalFeedback: await Feedback.countDocuments(),
                },
            },
        });
    } catch (error) {
        console.error('Health check error:', error);
        res.status(500).json({ success: false, message: 'Health check failed' });
    }
};

// ==========================================
// FEEDBACK MANAGEMENT
// ==========================================
const getAllFeedback = async (req, res) => {
    try {
        const { page = 1, limit = 50, status } = req.query;
        const query = {};
        if (status) query.status = status;

        const feedbacks = await Feedback.find(query)
            .populate('user', 'companyName email')
            .sort({ createdAt: -1 })
            .skip((parseInt(page) - 1) * parseInt(limit))
            .limit(parseInt(limit));

        const total = await Feedback.countDocuments(query);

        res.json({ success: true, feedbacks, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
    } catch (error) {
        console.error('Get feedback error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch feedback' });
    }
};

// ==========================================
// MAINTENANCE MODE
// ==========================================
const getMaintenanceMode = async (req, res) => {
    try {
        const setting = await Settings.findOne({ key: 'maintenance_mode' });
        res.json({
            success: true,
            maintenanceMode: setting ? setting.value === true : false,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to get maintenance status' });
    }
};

const toggleMaintenanceMode = async (req, res) => {
    try {
        const { enabled, message } = req.body;
        
        const setting = await Settings.findOneAndUpdate(
            { key: 'maintenance_mode' },
            { 
                value: enabled === true,
                updatedBy: req.siteAdmin.username,
            },
            { upsert: true, new: true }
        );

        if (enabled && message) {
            await Settings.findOneAndUpdate(
                { key: 'maintenance_message' },
                { value: message, updatedBy: req.siteAdmin.username },
                { upsert: true, new: true }
            );
        }

        console.log('Maintenance mode ' + (enabled ? 'ENABLED' : 'DISABLED') + ' by admin:', req.siteAdmin.username);
        
        res.json({
            success: true,
            maintenanceMode: setting.value,
            message: enabled ? 'Maintenance mode activated. Site is now unavailable to users.' : 'Maintenance mode deactivated. Site is back online.',
        });
    } catch (error) {
        console.error('Toggle maintenance error:', error);
        res.status(500).json({ success: false, message: 'Failed to toggle maintenance mode' });
    }
};

const respondToFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id).populate('user');
        if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });

        const { response } = req.body;
        if (!response) return res.status(400).json({ success: false, message: 'Response required' });

        feedback.adminResponse = response;
        feedback.adminRespondedAt = new Date();
        feedback.status = 'Resolved';
        await feedback.save();

        if (feedback.user?.email) {
            await sendEmail({
                to: feedback.user.email,
                subject: 'Response to Your Feedback: ' + feedback.title,
                html: '<div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:20px;background:#fff;border-radius:12px;border:1px solid #eee;"><h2 style="color:#D81B60;">Response from Site Admin</h2><p>Regarding your feedback: <strong>' + feedback.title + '</strong></p><div style="background:#FFF5F7;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #D81B60;"><p style="margin:0;">' + response + '</p></div><p>Thank you for helping us improve LIA!</p><hr><p style="color:#999;font-size:11px;">LIA Cloud Invoicing Administration</p></div>',
                userId: feedback.user._id,
                emailType: 'notification',
            });
        }

        console.log('Response sent for feedback:', feedback._id, 'by admin:', req.siteAdmin.username);
        res.json({ success: true, message: 'Response sent to user' });
    } catch (error) {
        console.error('Respond to feedback error:', error);
        res.status(500).json({ success: false, message: 'Failed to send response' });
    }
};

module.exports = {
    adminLogin,
    adminLogout,
    getDashboardStats,
    getAllUsers,
    getUserDetail,
    suspendUser,
    activateUser,
    warnUser,
    getSystemHealth,
    getAllFeedback,
    respondToFeedback,
    getMaintenanceMode,
    toggleMaintenanceMode,
};