const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    const token = req.cookies && req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ message: 'Server authentication misconfigured' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'Not authorized, user not found' });
        }
        if (
            typeof decoded.tokenVersion === 'number' &&
            typeof user.tokenVersion === 'number' &&
            decoded.tokenVersion !== user.tokenVersion
        ) {
            return res.status(401).json({ message: 'Session expired, please sign in again' });
        }
        req.user = user;
        return next();
    } catch (error) {
        return res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

module.exports = { protect };
