import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Typography, Divider, Chip, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, useTheme, IconButton,
} from '@mui/material';
import { Close, PictureAsPdf, Send, Print, Visibility } from '@mui/icons-material';
import { motion } from 'framer-motion';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const InvoicePreviewModal = ({ open, onClose, invoiceData, client, products, totals, onSend, onDownload, isPaid, paymentMethod, paymentTransactionId }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const clientName = client?.name || 'Client Name';
  const clientEmail = client?.email || '';
  const clientPhone = client?.phone || '';
  const clientAddress = client?.address || {};

  const getClientAddressString = () => {
    const addr = [];
    if (clientAddress.street) addr.push(clientAddress.street);
    if (clientAddress.city) addr.push(clientAddress.city);
    if (clientAddress.state) addr.push(clientAddress.state);
    if (clientAddress.zip) addr.push(clientAddress.zip);
    if (clientAddress.country) addr.push(clientAddress.country);
    return addr.join(', ');
  };

  const getStatusColor = () => {
    if (isPaid) return { bg: '#E8F5E9', color: '#2E7D32', text: 'PAID' };
    return { bg: '#F5F5F5', color: '#757575', text: 'DRAFT' };
  };

  const statusStyle = getStatusColor();

  const paymentMethodLabels = {
    'PayPal': 'PayPal',
    'Stripe': 'Stripe',
    'UPI': 'UPI',
    'Razorpay': 'Razorpay',
    'Crypto': 'Crypto (BTC/ETH)',
    'Bank Transfer': 'Bank Transfer',
    'Cash': 'Cash',
    'Other': 'Other',
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 4, maxHeight: '90vh' } }}>
      {/* Header */}
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider', px: 3, py: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Visibility sx={{ color: '#C84B2B' }} />
          <Typography variant="h6" fontWeight={700}>Invoice Preview</Typography>
          <Chip label={statusStyle.text} size="small" sx={{ bgcolor: statusStyle.bg, color: statusStyle.color, fontWeight: 600, ml: 1 }} />
        </Box>
        <IconButton onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>

      {/* Preview Content */}
      <DialogContent sx={{ p: 3, bgcolor: isDark ? '#1A1A1A' : '#F5F5F5' }}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Paper sx={{ p: { xs: 3, md: 5 }, bgcolor: isDark ? '#111111' : '#FFFFFF', borderRadius: 3, maxWidth: 800, mx: 'auto', boxShadow: '0 4px 30px rgba(0,0,0,0.1)' }}>
            
            {/* Invoice Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4, pb: 3, borderBottom: '3px solid #C84B2B', flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Typography variant="h4" fontWeight={800} sx={{ color: isDark ? '#E0E0E0' : '#1A1A1A' }}>
                  INVOICE
                </Typography>
                <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666', mt: 0.5 }}>
                  {invoiceData?.invoiceNumber || 'Draft'}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Box sx={{ display: 'inline-block', px: 2, py: 0.5, borderRadius: 2, bgcolor: statusStyle.bg, mb: 1 }}>
                  <Typography variant="caption" sx={{ color: statusStyle.color, fontWeight: 700, letterSpacing: 1 }}>
                    {statusStyle.text}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>
                  Issue Date: {formatDate(invoiceData?.issueDate)}
                </Typography>
                <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>
                  Due Date: {formatDate(invoiceData?.dueDate)}
                </Typography>
                {invoiceData?.terms && (
                  <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>
                    Terms: {invoiceData.terms}
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Bill To */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="caption" sx={{ color: isDark ? '#888' : '#666', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
                Bill To:
              </Typography>
              <Typography variant="body1" fontWeight={600} sx={{ color: isDark ? '#E0E0E0' : '#1A1A1A', mt: 0.5 }}>
                {clientName}
              </Typography>
              {clientEmail && <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>{clientEmail}</Typography>}
              {clientPhone && <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>{clientPhone}</Typography>}
              {getClientAddressString() && <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>{getClientAddressString()}</Typography>}
            </Box>

            {/* Line Items Table */}
            <TableContainer sx={{ mb: 4 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 700, color: isDark ? '#E0E0E0' : '#37474F', borderBottom: '2px solid #C84B2B' } }}>
                    <TableCell>#</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="center">Qty</TableCell>
                    <TableCell align="right">Rate</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(invoiceData?.lineItems || []).map((item, i) => {
                    const lineTotal = (item.quantity || 1) * (item.rate || 0);
                    return (
                      <TableRow key={i} sx={{ '& td': { color: isDark ? '#E0E0E0' : '#1A1A1A', borderBottom: '1px solid', borderColor: isDark ? '#222' : '#F0F0F0' } }}>
                        <TableCell sx={{ color: '#C84B2B', fontWeight: 700, width: 40 }}>{i + 1}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>{item.description || 'Item ' + (i + 1)}</Typography>
                          {(item.discount > 0 || item.tax > 0) && (
                            <Typography variant="caption" sx={{ color: isDark ? '#666' : '#999' }}>
                              {item.discount > 0 ? 'Disc: ' + item.discount + '% ' : ''}
                              {item.tax > 0 ? 'Tax: ' + item.tax + '%' : ''}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="center">{item.quantity || 1}</TableCell>
                        <TableCell align="right">{formatCurrency(item.rate || 0)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(lineTotal)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Totals */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
              <Box sx={{ width: 280 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, pb: 1, borderBottom: '1px solid', borderColor: isDark ? '#222' : '#F0F0F0' }}>
                  <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>Subtotal</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ color: isDark ? '#E0E0E0' : '#1A1A1A' }}>{formatCurrency(totals?.subtotal || 0)}</Typography>
                </Box>
                {(totals?.totalDiscount || 0) > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, pb: 1, borderBottom: '1px solid', borderColor: isDark ? '#222' : '#F0F0F0' }}>
                    <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>Discount</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#F44336' }}>-{formatCurrency(totals?.totalDiscount || 0)}</Typography>
                  </Box>
                )}
                {(totals?.totalTax || 0) > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, pb: 1, borderBottom: '1px solid', borderColor: isDark ? '#222' : '#F0F0F0' }}>
                    <Typography variant="body2" sx={{ color: isDark ? '#888' : '#666' }}>Tax</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ color: isDark ? '#E0E0E0' : '#1A1A1A' }}>{formatCurrency(totals?.totalTax || 0)}</Typography>
                  </Box>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1.5, mt: 1, borderTop: '2px solid #C84B2B' }}>
                  <Typography variant="h6" fontWeight={700} sx={{ color: isDark ? '#E0E0E0' : '#1A1A1A' }}>Total</Typography>
                  <Typography variant="h5" fontWeight={800} sx={{ color: '#C84B2B' }}>{formatCurrency(totals?.grandTotal || 0)}</Typography>
                </Box>
              </Box>
            </Box>

            {/* Payment Info */}
            {isPaid && paymentMethod && (
              <Box sx={{ mb: 3, p: 2, bgcolor: 'rgba(76,175,80,0.05)', borderRadius: 2, border: '1px solid rgba(76,175,80,0.15)' }}>
                <Typography variant="subtitle2" sx={{ color: '#4CAF50', fontWeight: 700, mb: 1 }}>Payment Information</Typography>
                <Box sx={{ display: 'flex', gap: 4 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: isDark ? '#888' : '#666' }}>Method</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#4CAF50' }}>{paymentMethodLabels[paymentMethod] || paymentMethod}</Typography>
                  </Box>
                  {paymentTransactionId && (
                    <Box>
                      <Typography variant="caption" sx={{ color: isDark ? '#888' : '#666' }}>Transaction ID</Typography>
                      <Typography variant="body2" fontWeight={600} sx={{ color: isDark ? '#E0E0E0' : '#1A1A1A' }}>{paymentTransactionId}</Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            )}

            {/* Notes */}
            {invoiceData?.notes && (
              <Box sx={{ p: 2, bgcolor: isDark ? '#1A1A1A' : '#FFFBF0', borderRadius: 2, borderLeft: '4px solid #FF9800', mb: 3 }}>
                <Typography variant="caption" fontWeight={600} sx={{ color: '#FF9800' }}>Notes:</Typography>
                <Typography variant="body2" sx={{ color: isDark ? '#CCC' : '#666', mt: 0.5, whiteSpace: 'pre-wrap' }}>{invoiceData.notes}</Typography>
              </Box>
            )}

            {/* Footer */}
            <Box sx={{ textAlign: 'center', pt: 3, borderTop: '1px solid', borderColor: isDark ? '#222' : '#F0F0F0' }}>
              <Typography variant="caption" sx={{ color: isDark ? '#555' : '#999' }}>
                Thank you for your business!
              </Typography>
              <Typography variant="caption" sx={{ color: '#C84B2B', fontWeight: 600, display: 'block', mt: 0.5 }}>
                LIA Cloud Invoicing
              </Typography>
            </Box>
          </Paper>
        </motion.div>
      </DialogContent>

      {/* Actions */}
      <DialogActions sx={{ p: 2.5, gap: 1.5, borderTop: '1px solid', borderColor: 'divider', justifyContent: 'center' }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>Close Preview</Button>
        <Button variant="outlined" startIcon={<PictureAsPdf />} onClick={onDownload} sx={{ textTransform: 'none', borderColor: '#C84B2B', color: '#C84B2B' }}>
          Download PDF
        </Button>
        <Button variant="contained" startIcon={<Send />} onClick={onSend} sx={{ textTransform: 'none', fontWeight: 600, px: 3 }}>
          {isPaid ? 'Save & Send' : 'Send Invoice'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InvoicePreviewModal;