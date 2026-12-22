const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const addSignature = (html, signature) => {
  if (!signature || signature.trim() === '') return html;
  const signatureBlock = `
    <div style="margin-top:24px;padding-top:16px;border-top:1px solid #E5E1D8;font-size:12px;color:#5A564E;line-height:1.6;">
      ${signature.replace(/\n/g, '<br>')}
    </div>
  `;
  return html.replace('</div><div class="footer">', signatureBlock + '</div><div class="footer">');
};

const baseTemplate = (content, signature, tag = 'LIA Ledger') => {
  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;margin:0;padding:24px 12px;background:#F7F5F0;color:#181715;}
    .container{max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E1D8;border-radius:14px;overflow:hidden;}
    .header{background:#181715;padding:22px 28px;display:flex;justify-content:space-between;align-items:center;}
    .brand{color:#F7F5F0;margin:0;font-size:17px;font-weight:600;letter-spacing:0.06em;}
    .tag{color:#E5734E;font-family:"Courier New",monospace;font-size:11px;letter-spacing:0.04em;}
    .body{padding:28px;}
    .body h2{color:#181715;margin:0 0 10px;font-size:20px;font-weight:600;letter-spacing:-0.01em;}
    .body p{color:#5A564E;margin:0 0 16px;font-size:14px;line-height:1.65;}
    .code-box{background:#F7F5F0;border:1px solid #E5E1D8;border-radius:10px;padding:20px;text-align:center;margin:20px 0;}
    .code-box .code{font-size:30px;font-weight:600;color:#C84B2B;letter-spacing:8px;font-family:"Courier New",monospace;}
    .info-table{width:100%;border-collapse:collapse;margin:16px 0;}
    .info-table td{padding:10px 0;border-bottom:1px solid #EFECE6;font-size:13px;}
    .info-table td:first-child{color:#767168;}
    .info-table td:last-child{text-align:right;color:#181715;font-weight:600;font-family:"Courier New",monospace;}
    .total-row td{font-size:16px;font-weight:600;color:#C84B2B;border-bottom:2px solid #181715;padding-top:12px;}
    .badge{display:inline-block;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:600;font-family:"Courier New",monospace;margin-bottom:12px;}
    .badge-sent{background:#F0EDE6;color:#181715;border:1px solid #E5E1D8;}
    .badge-paid{background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;}
    .badge-overdue{background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;}
    .note{background:#F7F5F0;border-left:3px solid #C84B2B;padding:12px 16px;border-radius:6px;margin:16px 0;font-size:13px;color:#5A564E;}
    .cta{display:inline-block;background:#181715;color:#FFFFFF !important;text-decoration:none;padding:10px 20px;border-radius:8px;font-size:13px;font-weight:500;margin-top:8px;}
    .footer{background:#EFECE6;padding:18px 28px;border-top:1px solid #E5E1D8;text-align:center;}
    .footer p{color:#767168;font-size:11px;margin:3px 0;}
    .footer a{color:#C84B2B;text-decoration:none;}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <span class="brand">LIA</span>
      <span class="tag">${tag}</span>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      <p>LIA Cloud Invoicing · <a href="https://lia.zeap.lol">lia.zeap.lol</a></p>
      <p>Questions? Contact <a href="mailto:zeozeap@gmail.com">zeozeap@gmail.com</a></p>
    </div>
  </div>
</body>
</html>`;

  if (signature) {
    html = addSignature(html, signature);
  }
  return html;
};

const otpVerificationTemplate = (otp, type, signature) => {
  const titles = {
    login: 'Sign in verification',
    signup: 'Verify your email',
    reset: 'Password reset',
    'setup-2fa': '2FA setup verification',
  };
  const title = titles[type] || 'Verification code';
  const content = `
    <span class="badge badge-sent">Security Code</span>
    <h2>${title}</h2>
    <p>Enter the one-time code below to complete your verification:</p>
    <div class="code-box"><div class="code">${otp}</div></div>
    <p style="font-size:12px;color:#767168;">This code expires in 10 minutes. Never share it with anyone.</p>
  `;
  return baseTemplate(content, signature, 'Security');
};

const invoiceSentTemplate = (invoice, clientName, userCompanyName, signature) => {
  const companyName = userCompanyName || 'Workspace';
  const invoiceNumber = invoice?.invoiceNumber || 'N/A';
  const amount = formatCurrency(invoice?.grandTotal || 0);
  const issueDate = formatDate(invoice?.issueDate);
  const dueDate = formatDate(invoice?.dueDate);
  const terms = invoice?.terms || 'Net 30';
  const notes = invoice?.notes || '';
  const subtotal = formatCurrency(invoice?.subtotal || 0);
  const discount = formatCurrency(invoice?.totalDiscount || 0);
  const tax = formatCurrency(invoice?.totalTax || 0);
  const hasDiscount = (invoice?.totalDiscount || 0) > 0;
  const hasTax = (invoice?.totalTax || 0) > 0;

  let itemsHTML = '';
  const lineItems = invoice?.lineItems || [];
  for (let i = 0; i < lineItems.length; i++) {
    const item = lineItems[i];
    const itemTotal = formatCurrency((item.quantity || 1) * (item.rate || 0));
    itemsHTML += `<tr><td style="padding:8px 0;border-bottom:1px solid #EFECE6;font-size:13px;">${item.description || 'Item'}<br><span style="font-size:11px;color:#767168;">Qty: ${item.quantity || 1} × ${formatCurrency(item.rate || 0)}</span></td><td style="text-align:right;font-weight:600;font-size:13px;font-family:'Courier New',monospace;">${itemTotal}</td></tr>`;
  }

  const discountRow = hasDiscount ? `<tr><td>Discount</td><td style="color:#DC2626;">-${discount}</td></tr>` : '';
  const taxRow = hasTax ? `<tr><td>Tax</td><td>${tax}</td></tr>` : '';
  const notesSection = notes ? `<div class="note"><strong>Notes:</strong> ${notes}</div>` : '';
  const itemsTable = lineItems.length > 0 ? `<p style="font-weight:600;margin-top:16px;color:#181715;">Line items</p><table style="width:100%;border-collapse:collapse;">${itemsHTML}</table>` : '';

  const content = `
    <span class="badge badge-sent">Invoice Issued</span>
    <h2>Invoice #${invoiceNumber}</h2>
    <p>${companyName} has issued an invoice for <strong>${amount}</strong>.</p>
    <table class="info-table">
      <tr><td>Amount Due</td><td style="font-size:18px;color:#C84B2B;">${amount}</td></tr>
      <tr><td>Invoice Number</td><td>#${invoiceNumber}</td></tr>
      <tr><td>Issue Date</td><td>${issueDate}</td></tr>
      <tr><td>Due Date</td><td>${dueDate}</td></tr>
      <tr><td>Payment Terms</td><td>${terms}</td></tr>
    </table>
    ${itemsTable}
    <table class="info-table" style="margin-top:12px;">
      <tr><td>Subtotal</td><td>${subtotal}</td></tr>
      ${discountRow}
      ${taxRow}
      <tr class="total-row"><td>Total Due</td><td>${amount}</td></tr>
    </table>
    ${notesSection}
    <p style="font-size:12px;color:#767168;margin-top:16px;">A print-ready PDF copy of this invoice is attached.</p>
  `;
  return baseTemplate(content, signature, 'Invoice');
};

const paymentReceivedTemplate = (invoice, clientName, userCompanyName, signature) => {
  const invoiceNumber = invoice?.invoiceNumber || 'N/A';
  const amount = formatCurrency(invoice?.grandTotal || 0);
  const paidDate = formatDate(invoice?.paidAt || new Date());

  const content = `
    <span class="badge badge-paid">Settled</span>
    <h2>Payment received</h2>
    <p>Your payment of <strong>${amount}</strong> for invoice #${invoiceNumber} has been recorded.</p>
    <table class="info-table">
      <tr><td>Invoice</td><td>#${invoiceNumber}</td></tr>
      <tr><td>Amount Paid</td><td style="font-size:18px;color:#16A34A;">${amount}</td></tr>
      <tr><td>Settlement Date</td><td>${paidDate}</td></tr>
    </table>
    <p style="font-size:12px;color:#767168;">Thank you for your prompt settlement.</p>
  `;
  return baseTemplate(content, signature, 'Receipt');
};

const overdueReminderTemplate = (invoice, clientName, userCompanyName, signature) => {
  const invoiceNumber = invoice?.invoiceNumber || 'N/A';
  const amount = formatCurrency(invoice?.grandTotal || 0);
  const dueDate = formatDate(invoice?.dueDate);
  const daysOverdue = invoice?.dueDate
    ? Math.max(1, Math.ceil((new Date() - new Date(invoice.dueDate)) / (1000 * 60 * 60 * 24)))
    : 0;

  const content = `
    <span class="badge badge-overdue">Overdue</span>
    <h2>Payment reminder</h2>
    <p>Invoice #${invoiceNumber} is <strong style="color:#DC2626;">${daysOverdue} days past due</strong>.</p>
    <table class="info-table">
      <tr><td>Amount Due</td><td style="font-size:18px;color:#DC2626;">${amount}</td></tr>
      <tr><td>Original Due Date</td><td>${dueDate}</td></tr>
    </table>
    <div class="note">Please arrange settlement at your earliest convenience.</div>
  `;
  return baseTemplate(content, signature, 'Reminder');
};

const welcomeTemplate = (companyName, signature) => {
  const content = `
    <span class="badge badge-sent">Workspace Ready</span>
    <h2>Welcome to LIA</h2>
    <p>Hi <strong>${companyName || 'there'}</strong>, your cloud invoicing workspace is active.</p>
    <div class="code-box" style="text-align:left;padding:16px 20px;">
      <p style="font-weight:600;color:#181715;margin-bottom:8px;">Quick start checklist</p>
      <p style="margin:4px 0;font-size:13px;">01 · Complete your company profile and logo</p>
      <p style="margin:4px 0;font-size:13px;">02 · Add your first client and product catalog items</p>
      <p style="margin:4px 0;font-size:13px;">03 · Issue and dispatch a PDF invoice</p>
    </div>
    <a class="cta" href="https://lia.zeap.lol/dashboard">Open workspace</a>
  `;
  return baseTemplate(content, signature, 'Onboarding');
};

const twoFactorBackupCodesTemplate = (backupCodes, signature) => {
  let codesHTML = '';
  for (let i = 0; i < backupCodes.length; i++) {
    codesHTML += `<tr><td style="padding:6px 0;border-bottom:1px solid #EFECE6;font-size:12px;color:#767168;">Code 0${i + 1}</td><td style="font-family:'Courier New',monospace;font-weight:600;font-size:14px;text-align:right;color:#181715;">${backupCodes[i]}</td></tr>`;
  }
  const content = `
    <span class="badge badge-sent">2FA Recovery</span>
    <h2>Two-factor backup codes</h2>
    <p>Store these single-use recovery codes safely. Each code can only be used once.</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">${codesHTML}</table>
    <div class="note"><strong>Security tip:</strong> Save these in a password manager in case you lose access to your authenticator app.</div>
  `;
  return baseTemplate(content, signature, 'Security');
};

const newsletterWelcomeTemplate = () => {
  const content = `
    <span class="badge badge-sent">Newsletter</span>
    <h2>You are subscribed to LIA updates</h2>
    <p>You will receive concise release notes, invoicing workflow guides, and platform notifications directly in your inbox.</p>
    <div class="code-box" style="text-align:left;padding:16px 20px;">
      <p style="margin:0;font-size:13px;color:#181715;"><strong>What to expect:</strong></p>
      <p style="margin:6px 0 0;font-size:13px;color:#5A564E;">· New PDF templates &amp; payment rail integrations</p>
      <p style="margin:4px 0 0;font-size:13px;color:#5A564E;">· Security &amp; performance advisories</p>
    </div>
    <a class="cta" href="https://lia.zeap.lol">Visit LIA</a>
  `;
  return baseTemplate(content, null, 'Newsletter');
};

const newsletterDigestTemplate = (subject, headline, bodyHtml) => {
  const content = `
    <span class="badge badge-sent">Dispatch</span>
    <h2>${headline || subject}</h2>
    <div>${bodyHtml}</div>
    <a class="cta" href="https://lia.zeap.lol/dashboard">Open dashboard</a>
  `;
  return baseTemplate(content, null, 'Update');
};

module.exports = {
  otpVerificationTemplate,
  welcomeTemplate,
  invoiceSentTemplate,
  paymentReceivedTemplate,
  overdueReminderTemplate,
  twoFactorBackupCodesTemplate,
  newsletterWelcomeTemplate,
  newsletterDigestTemplate,
};
