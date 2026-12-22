const jwt = require('jsonwebtoken');
const SiteAdmin = require('../models/SiteAdmin');

const siteAdminAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.admin_token;
        if (!token) {
            return res.status(401).json({ success: false, message: 'Admin authentication required' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.type !== 'site_admin') {
            return res.status(403).json({ success: false, message: 'Invalid admin token' });
        }

        const admin = await SiteAdmin.findById(decoded.id).select('-password');
        if (!admin) {
            return res.status(401).json({ success: false, message: 'Admin not found' });
        }

        req.siteAdmin = admin;
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: 'Admin authentication failed' });
    }
};

module.exports = { siteAdminAuth };