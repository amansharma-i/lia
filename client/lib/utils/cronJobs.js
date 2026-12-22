const cron = require('node-cron');
const Invoice = require('../models/Invoice');
const User = require('../models/User');
const { sendEmail } = require('../config/email');
const { overdueReminderTemplate } = require('./emailTemplates');
const { createNotification } = require('./notificationService');
const { logActivity } = require('./activityLogger');

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(amount || 0);
};

const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

const buildReminderEmail = (invoice, user, daysBefore) => {
    const companyName = user.companyName || 'Company';
    return '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:30px;background:#fff;border-radius:12px;border:1px solid #eee;">' +
        '<div style="background:#D81B60;padding:20px;border-radius:12px 12px 0 0;text-align:center;color:white;">' +
        '<h2 style="margin:0;">Payment Reminder</h2></div>' +
        '<div style="padding:20px;">' +
        '<p>Dear ' + (invoice.client?.name || 'Client') + ',</p>' +
        '<p>This is a friendly reminder that payment for <strong>Invoice #' + invoice.invoiceNumber + '</strong> is due in <strong>' + daysBefore + ' days</strong>.</p>' +
        '<div style="background:#FFF5F7;padding:20px;border-radius:8px;margin:20px 0;">' +
        '<p><strong>Amount Due:</strong> ' + formatCurrency(invoice.grandTotal) + '</p>' +
        '<p><strong>Due Date:</strong> ' + formatDate(invoice.dueDate) + '</p>' +
        '</div>' +
        '<p>Please arrange payment by the due date.</p>' +
        '<p>Thank you,<br>' + companyName + '</p>' +
        '<hr><p style="color:#999;font-size:11px;">Sent via LIA Cloud Invoicing</p>' +
        '</div></div>';
};

const sendBeforeDueReminders = async () => {
    try {
        const users = await User.find({ 'paymentReminders.enabled': true });

        for (const user of users) {
            const beforeDays = user.paymentReminders?.beforeDueDays || 3;
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() + beforeDays);

            const startOfDay = new Date(targetDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(targetDate);
            endOfDay.setHours(23, 59, 59, 999);

            const invoices = await Invoice.find({
                user: user._id,
                status: 'Sent',
                dueDate: { $gte: startOfDay, $lte: endOfDay },
                reminderSent: { $ne: true },
            }).populate('client');

            for (const invoice of invoices) {
                try {
                    if (invoice.client?.email) {
                        await sendEmail({
                            to: invoice.client.email,
                            subject: 'Payment Reminder - Invoice #' + invoice.invoiceNumber + ' Due in ' + beforeDays + ' Days',
                            html: buildReminderEmail(invoice, user, beforeDays),
                            userId: user._id,
                            emailType: 'reminder',
                            metadata: { invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber },
                        });

                        invoice.reminderSent = true;
                        invoice.reminderCount = (invoice.reminderCount || 0) + 1;
                        invoice.lastReminderSent = new Date();
                        await invoice.save();

                        await createNotification({
                            userId: user._id,
                            type: 'invoice_reminder',
                            title: 'Reminder Sent',
                            message: 'Payment reminder sent for Invoice #' + invoice.invoiceNumber + ' (due in ' + beforeDays + ' days)',
                            link: '/invoices/' + invoice._id,
                            priority: 'medium',
                            metadata: { invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber },
                        });

                        console.log('Reminder sent for invoice #' + invoice.invoiceNumber);
                    }
                } catch (err) {
                    console.error('Failed to send reminder for #' + invoice.invoiceNumber + ':', err.message);
                }
            }
        }
    } catch (error) {
        console.error('Before due reminder error:', error.message);
    }
};

const sendOverdueReminders = async () => {
    try {
        const users = await User.find({ 'paymentReminders.enabled': true });

        for (const user of users) {
            const afterDays = user.paymentReminders?.afterDueDays || 1;
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() - afterDays);

            const startOfDay = new Date(targetDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(targetDate);
            endOfDay.setHours(23, 59, 59, 999);

            const invoices = await Invoice.find({
                user: user._id,
                status: 'Sent',
                dueDate: { $gte: startOfDay, $lte: endOfDay },
            }).populate('client');

            for (const invoice of invoices) {
                try {
                    invoice.status = 'Overdue';
                    await invoice.save();

                    if (invoice.client?.email) {
                        await sendEmail({
                            to: invoice.client.email,
                            subject: 'Payment Overdue - Invoice #' + invoice.invoiceNumber,
                            html: overdueReminderTemplate(invoice, invoice.client.name, user.companyName),
                            userId: user._id,
                            emailType: 'overdue',
                            metadata: { invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber },
                        });

                        await createNotification({
                            userId: user._id,
                            type: 'invoice_overdue',
                            title: 'Invoice Overdue',
                            message: 'Invoice #' + invoice.invoiceNumber + ' is now overdue',
                            link: '/invoices/' + invoice._id,
                            priority: 'urgent',
                            metadata: { invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber },
                        });
                    }
                } catch (err) {
                    console.error('Failed to process overdue #' + invoice.invoiceNumber + ':', err.message);
                }
            }
        }
    } catch (error) {
        console.error('Overdue reminder error:', error.message);
    }
};

const startCronJobs = () => {
    cron.schedule('0 8 * * *', () => {
        console.log('Running payment reminders...');
        sendBeforeDueReminders();
        sendOverdueReminders();
    });

    console.log('Cron jobs scheduled: Payment reminders active');
};

module.exports = { startCronJobs };