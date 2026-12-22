import html2pdf from 'html2pdf.js';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const getStatusStyle = (status) => {
  const styles = {
    Draft: { bg: '#F5F5F5', color: '#757575', text: 'DRAFT' },
    Sent: { bg: '#E3F2FD', color: '#1565C0', text: 'SENT' },
    Paid: { bg: '#E8F5E9', color: '#2E7D32', text: 'PAID' },
    Overdue: { bg: '#FFEBEE', color: '#C62828', text: 'OVERDUE' },
    Cancelled: { bg: '#F5F5F5', color: '#9E9E9E', text: 'CANCELLED' },
  };
  return styles[status] || styles.Draft;
};

const getTemplateHTML = (invoice, user, template) => {
  const statusStyle = getStatusStyle(invoice?.status);
  const companyName = user?.companyName || 'Company Name';
  const companyLogo = user?.companyLogo || '';
  const companyAddress = user?.billingAddress || {};
  const companyTaxId = user?.taxId || '';

  const commonCSS = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
    body { font-family: 'Inter', Arial, sans-serif; margin: 0; padding: 0; color: #1A1A1A; }
    .container { max-width: 800px; margin: auto; padding: 50px; }
    .status-badge { display: inline-block; padding: 8px 20px; border-radius: 20px; font-weight: 700; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin: 30px 0; }
    th { padding: 14px 12px; text-align: left; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    td { padding: 12px; font-size: 13px; }
    .total-section { width: 320px; margin-left: auto; padding: 20px; border-radius: 12px; }
    .footer { margin-top: 50px; padding-top: 20px; border-top: 2px solid #F0F0F0; text-align: center; color: #9E9E9E; font-size: 11px; }
  `;

  const lineItemsHTML = (invoice?.lineItems || []).map((item, i) => `
    <tr style="border-bottom: 1px solid #F0F0F0; ${i % 2 === 0 ? 'background: #FAFAFA;' : ''}">
      <td style="font-weight: 500;">${item.description || 'N/A'}</td>
      <td style="text-align: center;">${item.quantity}</td>
      <td style="text-align: right;">${formatCurrency(item.rate)}</td>
      <td style="text-align: right; color: #F44336;">${item.discount}%</td>
      <td style="text-align: right;">${item.tax}%</td>
      <td style="text-align: right; font-weight: 600;">${formatCurrency(item.quantity * item.rate)}</td>
    </tr>
  `).join('');

  const totalsHTML = `
    <div style="display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px;">
      <span style="color: #666;">Subtotal:</span>
      <span style="font-weight: 600;">${formatCurrency(invoice?.subtotal || 0)}</span>
    </div>
    <div style="display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px;">
      <span style="color: #666;">Discount:</span>
      <span style="font-weight: 600; color: #F44336;">-${formatCurrency(invoice?.totalDiscount || 0)}</span>
    </div>
    <div style="display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px;">
      <span style="color: #666;">Tax:</span>
      <span style="font-weight: 600;">${formatCurrency(invoice?.totalTax || 0)}</span>
    </div>
    <div style="border-top: 2px solid #C84B2B; padding-top: 12px; margin-top: 8px; display: flex; justify-content: space-between;">
      <span style="font-weight: 700; font-size: 16px;">Grand Total:</span>
      <span style="font-weight: 800; font-size: 20px; color: #C84B2B;">${formatCurrency(invoice?.grandTotal || 0)}</span>
    </div>
  `;

  // Template 1: Modern Minimal
  if (template === 'modern-minimal') {
    return `
      <!DOCTYPE html><html><head><style>${commonCSS}
        .header { display: flex; justify-content: space-between; border-bottom: 3px solid #C84B2B; padding-bottom: 25px; margin-bottom: 35px; }
        .company-info h1 { font-size: 26px; font-weight: 800; color: #37474F; margin: 0; }
        .company-info p { margin: 3px 0; color: #666; font-size: 12px; }
        .invoice-info { text-align: right; }
        .invoice-info h2 { font-size: 32px; font-weight: 800; color: #C84B2B; margin: 0; letter-spacing: 2px; }
        .invoice-info p { margin: 3px 0; color: #666; font-size: 13px; }
        th { background: #FCE4EC; color: #37474F; border-bottom: 2px solid #C84B2B; }
        .total-section { background: #FFF5F7; border: 1px solid rgba(216,27,96,0.1); }
      </style></head><body><div class="container">
        <div class="header">
          <div class="company-info">
            ${companyLogo ? `<img src="${companyLogo}" style="max-height:50px;margin-bottom:10px;" />` : ''}
            <h1>${companyName}</h1>
            ${companyAddress.street ? `<p>${companyAddress.street}</p>` : ''}
            ${companyAddress.city ? `<p>${companyAddress.city}, ${companyAddress.state} ${companyAddress.zip}</p>` : ''}
            ${companyTaxId ? `<p>Tax ID: ${companyTaxId}</p>` : ''}
          </div>
          <div class="invoice-info">
            <h2>INVOICE</h2>
            <p><strong># ${invoice?.invoiceNumber || 'INV-0000'}</strong></p>
            <p>Issue: ${formatDate(invoice?.issueDate)}</p>
            <p>Due: ${formatDate(invoice?.dueDate)}</p>
            <div class="status-badge" style="background:${statusStyle.bg};color:${statusStyle.color};margin-top:10px;">${statusStyle.text}</div>
          </div>
        </div>
        <div style="margin-bottom:30px;">
          <h4 style="color:#C84B2B;text-transform:uppercase;font-size:12px;letter-spacing:1px;margin-bottom:10px;">Bill To:</h4>
          <p style="font-weight:700;font-size:15px;margin:0;">${invoice?.client?.name || 'Client Name'}</p>
          ${invoice?.client?.email ? `<p style="margin:2px 0;color:#666;font-size:12px;">${invoice.client.email}</p>` : ''}
        </div>
        <table>
          <thead><tr><th>Description</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Rate</th><th style="text-align:right;">Disc</th><th style="text-align:right;">Tax</th><th style="text-align:right;">Amount</th></tr></thead>
          <tbody>${lineItemsHTML}</tbody>
        </table>
        <div class="total-section">${totalsHTML}</div>
        ${invoice?.notes ? `<div style="padding:15px;background:#F5F5F5;border-radius:8px;border-left:4px solid #C84B2B;margin-top:25px;"><strong style="font-size:11px;text-transform:uppercase;">Notes:</strong><p style="color:#666;margin:5px 0 0;font-size:12px;">${invoice.notes}</p></div>` : ''}
        <div class="footer"><p>Thank you for your business!</p><p style="color:#C84B2B;font-weight:700;">LIA - Cloud Invoicing Platform</p></div>
      </div></body></html>`;
  }

  // Template 2: Classic Elegant
  if (template === 'classic-elegant') {
    return `
      <!DOCTYPE html><html><head><style>${commonCSS}
        body { background: #F9F9F9; }
        .container { background: #FFFFFF; box-shadow: 0 0 20px rgba(0,0,0,0.05); margin: 30px auto; }
        .header { text-align: center; border-bottom: 4px double #37474F; padding-bottom: 25px; margin-bottom: 35px; }
        .header h1 { font-size: 28px; font-weight: 800; color: #37474F; margin: 0; letter-spacing: 3px; }
        .header .subtitle { color: #C84B2B; font-size: 14px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; }
        .meta { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 13px; }
        .meta-box { padding: 15px; border: 1px solid #E0E0E0; border-radius: 8px; min-width: 200px; }
        .meta-box h4 { margin: 0 0 8px; color: #C84B2B; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
        th { background: #37474F; color: white; }
        .total-section { background: #FAFAFA; border: 2px solid #37474F; }
        .footer { border-top: 4px double #37474F; }
      </style></head><body><div class="container">
        <div class="header">
          ${companyLogo ? `<img src="${companyLogo}" style="max-height:60px;margin-bottom:15px;" />` : ''}
          <h1>${companyName}</h1>
          <div class="subtitle">Official Invoice</div>
        </div>
        <div class="meta">
          <div class="meta-box">
            <h4>From</h4>
            <p style="font-weight:700;margin:0;">${companyName}</p>
            ${companyAddress.street ? `<p style="margin:2px 0;font-size:11px;">${companyAddress.street}</p>` : ''}
            ${companyTaxId ? `<p style="margin:2px 0;font-size:11px;">Tax ID: ${companyTaxId}</p>` : ''}
          </div>
          <div class="meta-box">
            <h4>To</h4>
            <p style="font-weight:700;margin:0;">${invoice?.client?.name || 'Client'}</p>
            ${invoice?.client?.email ? `<p style="margin:2px 0;font-size:11px;">${invoice.client.email}</p>` : ''}
          </div>
          <div class="meta-box">
            <h4>Details</h4>
            <p style="margin:2px 0;font-size:11px;"><strong>Invoice #:</strong> ${invoice?.invoiceNumber || 'N/A'}</p>
            <p style="margin:2px 0;font-size:11px;"><strong>Date:</strong> ${formatDate(invoice?.issueDate)}</p>
            <p style="margin:2px 0;font-size:11px;"><strong>Due:</strong> ${formatDate(invoice?.dueDate)}</p>
            <div class="status-badge" style="background:${statusStyle.bg};color:${statusStyle.color};margin-top:8px;">${statusStyle.text}</div>
          </div>
        </div>
        <table>
          <thead><tr><th>Description</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Rate</th><th style="text-align:right;">Disc</th><th style="text-align:right;">Tax</th><th style="text-align:right;">Amount</th></tr></thead>
          <tbody>${lineItemsHTML}</tbody>
        </table>
        <div class="total-section">${totalsHTML}</div>
        ${invoice?.notes ? `<div style="margin-top:25px;padding:15px;border:1px solid #E0E0E0;border-radius:8px;"><strong>Notes:</strong><p style="color:#666;font-size:12px;margin:5px 0 0;">${invoice.notes}</p></div>` : ''}
        <div class="footer"><p>${invoice?.terms || 'Net 30'} | Thank you for your business</p><p style="color:#C84B2B;font-weight:700;">LIA - Cloud Invoicing Platform</p></div>
      </div></body></html>`;
  }

  // Template 3: Bold Compact
  return `
    <!DOCTYPE html><html><head><style>${commonCSS}
      .header { background: #C84B2B; color: white; padding: 30px; margin: -50px -50px 30px; }
      .header-top { display: flex; justify-content: space-between; align-items: center; }
      .header h1 { font-size: 24px; font-weight: 800; color: white; margin: 0; letter-spacing: 2px; }
      .header p { color: rgba(255,255,255,0.8); margin: 3px 0; font-size: 12px; }
      .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
      .info-card { background: #F5F5F5; padding: 15px; border-radius: 8px; }
      .info-card h4 { margin: 0 0 8px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #C84B2B; }
      .info-card p { margin: 2px 0; font-size: 12px; color: #37474F; }
      th { background: #C84B2B; color: white; border: none; }
      td { border-bottom: 1px solid #F0F0F0; }
      .total-section { background: #37474F; color: white; }
      .total-section span { color: rgba(255,255,255,0.8) !important; }
      .total-section .grand-label { color: white !important; }
      .total-section .grand-value { color: #F48FB1 !important; font-size: 22px !important; }
      .footer { border-top: 3px solid #C84B2B; }
    </style></head><body><div class="container">
      <div class="header">
        <div class="header-top">
          <div>
            ${companyLogo ? `<img src="${companyLogo}" style="max-height:40px;margin-bottom:8px;background:white;padding:5px;border-radius:6px;" />` : ''}
            <h1>${companyName}</h1>
          </div>
          <div style="text-align:right;">
            <div class="status-badge" style="background:rgba(255,255,255,0.2);color:white;border:1px solid rgba(255,255,255,0.3);">${statusStyle.text}</div>
            <p style="margin-top:10px;"><strong># ${invoice?.invoiceNumber || 'N/A'}</strong></p>
          </div>
        </div>
      </div>
      <div class="info-grid">
        <div class="info-card">
          <h4>Bill From</h4>
          <p style="font-weight:700;">${companyName}</p>
          ${companyAddress.street ? `<p>${companyAddress.street}</p>` : ''}
          ${companyAddress.city ? `<p>${companyAddress.city}, ${companyAddress.state} ${companyAddress.zip}</p>` : ''}
          ${companyTaxId ? `<p>Tax ID: ${companyTaxId}</p>` : ''}
        </div>
        <div class="info-card">
          <h4>Bill To</h4>
          <p style="font-weight:700;">${invoice?.client?.name || 'Client'}</p>
          ${invoice?.client?.email ? `<p>${invoice.client.email}</p>` : ''}
          <p><strong>Issue:</strong> ${formatDate(invoice?.issueDate)}</p>
          <p><strong>Due:</strong> ${formatDate(invoice?.dueDate)}</p>
        </div>
      </div>
      <table>
        <thead><tr><th>Description</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Rate</th><th style="text-align:right;">Disc</th><th style="text-align:right;">Tax</th><th style="text-align:right;">Amount</th></tr></thead>
        <tbody>${lineItemsHTML}</tbody>
      </table>
      <div class="total-section">${totalsHTML}</div>
      ${invoice?.notes ? `<div style="margin-top:20px;padding:12px;background:#FFF5F7;border-radius:8px;"><strong style="color:#C84B2B;">Notes:</strong><p style="font-size:12px;color:#666;margin:5px 0 0;">${invoice.notes}</p></div>` : ''}
      <div class="footer"><p>${invoice?.terms || 'Net 30'} | LIA Cloud Invoicing Platform</p></div>
    </div></body></html>`;
};

export const generateInvoicePDF = (invoice, user, template = 'modern-minimal') => {
  const element = document.createElement('div');
  element.innerHTML = getTemplateHTML(invoice, user, template);

  const opt = {
    margin: [0, 0, 0, 0],
    filename: `LIA_Invoice_${invoice?.invoiceNumber || 'INV-0000'}_${template}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, letterRendering: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };

  return html2pdf().set(opt).from(element).save();
};