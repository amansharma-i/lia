const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    type: {
        type: String,
        enum: ['Bug Report', 'Feature Request', 'General Feedback', 'Compliment', 'Other'],
        default: 'General Feedback',
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium',
    },
    page: {
        type: String,
        default: '',
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
        default: 'Open',
    },
    adminResponse: {
        type: String,
        default: null,
    },
    adminRespondedAt: {
        type: Date,
        default: null,
    },
    files: [{
        filename: String,
        originalname: String,
        mimetype: String,
        size: Number,
        path: String,
    }],
}, {
    timestamps: true,
});

feedbackSchema.index({ user: 1, status: 1 });
feedbackSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);