require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const clientRoutes = require('./routes/clientRoutes');
const productRoutes = require('./routes/productRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const activityRoutes = require('./routes/activityRoutes');
const emailRoutes = require('./routes/emailRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');
const siteAdminRoutes = require('./routes/siteAdminRoutes');
const { startCronJobs } = require('./utils/cronJobs');
const { startInvoiceScheduler } = require('./utils/invoiceScheduler');
const { maintenanceCheck } = require('./middlewares/maintenanceMiddleware');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-XSS-Protection', '0');
    if (process.env.NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
});

// NoSQL injection sanitizer
const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
        if (key.startsWith('$') || key.includes('.')) {
            delete obj[key];
        } else if (typeof obj[key] === 'object') {
            sanitizeObject(obj[key]);
        }
    }
};

// Lightweight sliding-window rate limiter for auth endpoints
const rateBuckets = new Map();
const authRateLimit = (maxHits = 25, windowMs = 15 * 60 * 1000) => (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const key = `${ip}:${req.path}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || now > entry.resetAt) {
        rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return next();
    }
    if (entry.count >= maxHits) {
        return res.status(429).json({
            success: false,
            message: 'Too many requests. Please try again later.',
        });
    }
    entry.count += 1;
    next();
};

// Ensure MongoDB connection on both traditional server and serverless cold starts
let dbPromise = null;
const ensureDB = async () => {
    if (mongoose.connection.readyState === 1) return;
    if (!dbPromise) {
        dbPromise = connectDB().catch((err) => {
            dbPromise = null;
            throw err;
        });
    }
    return dbPromise;
};
ensureDB();

app.use(async (req, res, next) => {
    if (req.path.startsWith('/api') && mongoose.connection.readyState !== 1) {
        try {
            await ensureDB();
        } catch (err) {
            return res.status(503).json({ success: false, message: 'Database unavailable' });
        }
    }
    next();
});

app.use(cors({
    origin: function (origin, callback) {
        const allowedOrigins = [
            'https://lia.zeap.lol',
            'https://www.lia.zeap.lol',
            process.env.CLIENT_URL,
            ...(process.env.NODE_ENV !== 'production' || require.main === module
                ? ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5000', 'http://127.0.0.1:5000']
                : []),
        ].filter(Boolean);

        if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
}));

app.use(maintenanceCheck);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser());
app.use((req, _res, next) => {
    sanitizeObject(req.body);
    sanitizeObject(req.query);
    sanitizeObject(req.params);
    next();
});
app.use(express.static(path.join(__dirname, 'public')));

app.get('/favicon.ico', (req, res) => {
    const logoPath = path.join(__dirname, '..', 'public', 'logo.png');
    if (fs.existsSync(logoPath)) {
        return res.sendFile(logoPath);
    }
    res.type('image/svg+xml');
    return res.send('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="#181715"/><rect x="18" y="18" width="14" height="14" rx="3" fill="#C84B2B"/><text x="50" y="70" font-family="sans-serif" font-size="52" font-weight="600" fill="#F7F5F0" text-anchor="middle">L</text></svg>');
});

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'LIA API is healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    });
});

app.get('/api', (req, res) => {
    const buildIndex = path.join(__dirname, '..', 'build', 'index.html');
    if (req.accepts(['html', 'json']) === 'html' && fs.existsSync(buildIndex)) {
        return res.sendFile(buildIndex);
    }
    return res.json({
        success: true,
        message: 'LIA Cloud Invoicing API',
        version: '2.0.0',
        timestamp: new Date().toISOString(),
    });
});

app.get('/api/maintenance-check', async (req, res) => {
    try {
        const Settings = require('./models/Settings');
        const setting = await Settings.findOne({ key: 'maintenance_mode' });
        res.json({ maintenance: setting ? setting.value === true : false });
    } catch (error) {
        res.json({ maintenance: false });
    }
});

app.use('/api/auth/login', authRateLimit(20));
app.use('/api/auth/signup', authRateLimit(15));
app.use('/api/auth/send-login-otp', authRateLimit(10));
app.use('/api/auth/send-signup-otp', authRateLimit(10));
app.use('/api/auth/verify-2fa', authRateLimit(15));
app.use('/api/site-admin/login', authRateLimit(10));

app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/products', productRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/site-admin', siteAdminRoutes);

// Serve built React web app when running locally (Vercel serves client/build directly)
const clientBuildDir = path.join(__dirname, '..', 'build');
if (fs.existsSync(path.join(clientBuildDir, 'index.html'))) {
    app.use(express.static(clientBuildDir));
    app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) return next();
        return res.sendFile(path.join(clientBuildDir, 'index.html'));
    });
}

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
    });
});

app.use((err, req, res, next) => {
    if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({ success: false, message: 'Origin not allowed' });
    }
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((val) => val.message);
        return res.status(400).json({ success: false, message: 'Validation Error', errors: messages });
    }
    if (err.code === 11000) {
        return res.status(400).json({ success: false, message: 'Duplicate field value entered' });
    }
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Token expired' });
    }
    res.status(err.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (err.message || 'Internal Server Error'),
    });
});

if (require.main === module) {
    startCronJobs();
    startInvoiceScheduler();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log('LIA Server started on http://localhost:' + PORT);
        console.log('API endpoint: http://localhost:' + PORT + '/api');
    });
}

module.exports = app;
