const Settings = require('../models/Settings');

const maintenanceCheck = async (req, res, next) => {
    try {
        // Skip maintenance check for admin routes and API
        if (req.path.startsWith('/api/site-admin') || 
            req.path.startsWith('/zeozeap-admin') ||
            req.path === '/api/site-admin/login' ||
            req.path === '/api/health') {
            return next();
        }

        const setting = await Settings.findOne({ key: 'maintenance_mode' });
        if (setting && setting.value === true) {
            // Allow API calls for login/signup so admin can still access
            if (req.path === '/api/auth/login' || 
                req.path === '/api/auth/signup' || 
                req.path === '/api/auth/google' ||
                req.path === '/api/auth/me' ||
                req.path === '/api/auth/logout') {
                return next();
            }
            
            // Return maintenance response for all other requests
            if (req.path.startsWith('/api/')) {
                return res.status(503).json({
                    success: false,
                    message: 'Site is under maintenance. Please try again later.',
                    maintenance: true,
                });
            }
            
            // For non-API requests, let the frontend handle it
            return next();
        }
        
        next();
    } catch (error) {
        next();
    }
};

module.exports = { maintenanceCheck };