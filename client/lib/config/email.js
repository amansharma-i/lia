const { Resend } = require('resend');
const EmailLog = require('../models/EmailLog');
const mongoose = require('mongoose');

let resend = null;
if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
}

const addTrackingPixel = (html, trackingId) => {
    const baseUrl = process.env.NODE_ENV === 'production'
        ? (process.env.API_URL || process.env.CLIENT_URL || 'https://lia.zeap.lol')
        : 'http://localhost:5000';
    const trackingUrl = baseUrl + '/api/email/track/' + trackingId;
    const pixel = '<img src="' + trackingUrl + '" width="1" height="1" style="display:none;" alt="" />';
    return html + pixel;
};

const sendEmail = async (options) => {
  const { to, subject, html, attachments, userId, emailType, metadata } = options;
  const from = options.from || process.env.EMAIL_FROM || 'LIA Cloud Invoicing <noreply@lia.zeap.lol>';
  const trackingId = new mongoose.Types.ObjectId().toString();

  if (resend) {
    try {
      const trackedHtml = addTrackingPixel(html, trackingId);
      
      const emailData = { from, to, subject, html: trackedHtml };
      
      if (attachments && attachments.length > 0) {
        emailData.attachments = attachments.map(function(att) {
          return { filename: att.filename || 'invoice.pdf', content: att.content };
        });
      }

      const { data, error } = await resend.emails.send(emailData);

      if (userId) {
        await EmailLog.create({
          user: userId,
          to: to,
          from: from,
          subject: subject,
          status: error ? 'failed' : 'sent',
          provider: 'resend',
          providerId: data?.id || null,
          trackingId: trackingId,
          emailType: emailType || 'other',
          errorMessage: error?.message || null,
          metadata: metadata || {},
          invoiceId: metadata?.invoiceId || null,
          clientName: metadata?.clientName || null,
        });
      }

      if (error) {
        console.error('Resend error:', error.message);
        return { success: false, error: error };
      }

      console.log('Email sent to ' + to + ' - tracking ID: ' + trackingId);
      return { success: true, id: data?.id, trackingId: trackingId };
    } catch (err) {
      if (userId) {
        await EmailLog.create({
          user: userId,
          to: to,
          from: from,
          subject: subject,
          status: 'failed',
          provider: 'resend',
          trackingId: trackingId,
          emailType: emailType || 'other',
          errorMessage: err.message,
          metadata: metadata || {},
        });
      }
      console.error('Email failed:', err.message);
      return { success: false, error: err };
    }
  } else {
    if (userId) {
      await EmailLog.create({
        user: userId,
        to: to,
        from: from,
        subject: subject,
        status: 'sent',
        provider: 'dev',
        trackingId: trackingId,
        emailType: emailType || 'other',
        metadata: metadata || {},
      });
    }
    console.log('============================================');
    console.log('EMAIL TO: ' + to);
    console.log('SUBJECT: ' + subject);
    console.log('TRACKING ID: ' + trackingId);
    console.log('============================================');
    return { success: true, id: 'dev-mode', trackingId: trackingId };
  }
};

module.exports = { sendEmail };