const cron = require('node-cron');
const Invoice = require('../models/Invoice');
const { notifyClientAboutInvoice } = require('./notificationService');
const { logActivity } = require('./activityLogger');

const processScheduledInvoices = async () => {
    try {
        const now = new Date();
        const scheduledInvoices = await Invoice.find({
            status: 'Scheduled',
            isScheduled: true,
            scheduledSend: { $lte: now },
        }).populate('user client');

        for (const invoice of scheduledInvoices) {
            try {
                invoice.status = 'Sent';
                invoice.sentAt = new Date();
                invoice.isScheduled = false;
                await invoice.save();
                await notifyClientAboutInvoice(invoice, 'sent');
                await logActivity({
                    userId: invoice.user._id, action: 'invoice_sent',
                    entity: 'invoice', entityId: invoice._id,
                    description: 'Scheduled invoice #' + invoice.invoiceNumber + ' sent automatically',
                });
                console.log('Scheduled invoice #' + invoice.invoiceNumber + ' sent');
            } catch (err) {
                console.error('Failed to send scheduled invoice:', err.message);
            }
        }
    } catch (error) {
        console.error('Scheduler error:', error.message);
    }
};

const generateRecurringInvoices = async () => {
    try {
        const today = new Date();
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        const recurringInvoices = await Invoice.find({
            isRecurring: true,
            status: { $in: ['Sent', 'Paid'] },
            $or: [
                { nextRecurringDate: { $gte: startOfDay, $lte: endOfDay } },
                { nextRecurringDate: null, dueDate: { $lte: endOfDay } },
            ],
        }).populate('user client');

        for (const invoice of recurringInvoices) {
            try {
                const newInvoiceData = invoice.toObject();
                delete newInvoiceData._id;
                delete newInvoiceData.invoiceNumber;
                delete newInvoiceData.createdAt;
                delete newInvoiceData.updatedAt;
                delete newInvoiceData.__v;

                const count = await Invoice.countDocuments({ user: invoice.user._id });
                newInvoiceData.invoiceNumber = 'INV-' + String(count + 1).padStart(4, '0');
                newInvoiceData.issueDate = today;
                newInvoiceData.status = 'Draft';
                newInvoiceData.sentAt = null;
                newInvoiceData.paidAt = null;
                newInvoiceData.reminderSent = false;
                newInvoiceData.reminderCount = 0;
                newInvoiceData.lastReminderSent = null;

                // Calculate next due date
                let nextDate = new Date(invoice.nextRecurringDate || invoice.dueDate || today);
                switch (invoice.recurringInterval) {
                    case 'weekly': nextDate.setDate(nextDate.getDate() + 7); break;
                    case 'monthly': nextDate.setMonth(nextDate.getMonth() + 1); break;
                    case 'yearly': nextDate.setFullYear(nextDate.getFullYear() + 1); break;
                    default: nextDate.setMonth(nextDate.getMonth() + 1);
                }
                newInvoiceData.dueDate = nextDate;
                newInvoiceData.nextRecurringDate = nextDate;

                const newInvoice = await Invoice.create(newInvoiceData);

                // Auto-send if enabled
                if (invoice.autoSendRecurring) {
                    newInvoice.status = 'Sent';
                    newInvoice.sentAt = new Date();
                    await newInvoice.save();
                    await notifyClientAboutInvoice(newInvoice, 'sent');
                }

                // Update original invoice's next recurring date
                invoice.nextRecurringDate = nextDate;
                await invoice.save();

                console.log('Recurring invoice #' + newInvoice.invoiceNumber + ' generated' + 
                    (invoice.autoSendRecurring ? ' and sent' : ''));
            } catch (err) {
                console.error('Failed to generate recurring invoice:', err.message);
            }
        }
    } catch (error) {
        console.error('Recurring generation error:', error.message);
    }
};

const startInvoiceScheduler = () => {
    // Check scheduled invoices every minute
    cron.schedule('* * * * *', () => { processScheduledInvoices(); });
    
    // Generate recurring invoices daily at midnight
    cron.schedule('0 0 * * *', () => {
        console.log('Generating recurring invoices...');
        generateRecurringInvoices();
    });

    console.log('Invoice scheduler started');
};

module.exports = { startInvoiceScheduler, processScheduledInvoices, generateRecurringInvoices };