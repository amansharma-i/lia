const express = require('express');
const router = express.Router();
const { siteAdminAuth } = require('../middlewares/siteAdminMiddleware');
const {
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
} = require('../controllers/siteAdminController');

// Public route - no auth needed for login
router.post('/login', adminLogin);

// All routes below require site admin authentication
router.post('/logout', siteAdminAuth, adminLogout);
router.get('/dashboard', siteAdminAuth, getDashboardStats);
router.get('/health', siteAdminAuth, getSystemHealth);
router.get('/users', siteAdminAuth, getAllUsers);
router.get('/users/:id', siteAdminAuth, getUserDetail);
router.post('/users/:id/suspend', siteAdminAuth, suspendUser);
router.post('/users/:id/activate', siteAdminAuth, activateUser);
router.post('/users/:id/warn', siteAdminAuth, warnUser);
router.get('/feedback', siteAdminAuth, getAllFeedback);
router.post('/feedback/:id/respond', siteAdminAuth, respondToFeedback);
router.get('/maintenance', siteAdminAuth, getMaintenanceMode);
router.post('/maintenance', siteAdminAuth, toggleMaintenanceMode);

module.exports = router;