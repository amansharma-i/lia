import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Button, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, InputAdornment, Avatar, LinearProgress, Skeleton,
  Autocomplete, Paper, FormControl, InputLabel, Select, Divider,
  useTheme, useMediaQuery, Alert, CircularProgress, Checkbox,
  FormControlLabel, Menu, ListItemIcon, ListItemText, Switch,
} from '@mui/material';
import {
  Add, Search, ReceiptLong, TrendingUp, CheckCircle,
  Cancel, Warning, Refresh, Close, SaveOutlined,
  PictureAsPdf, Send, Delete, EventBusy, Edit,
  AddCircleOutlineOutlined, RemoveCircleOutlineOutlined, ContentCopyOutlined,
  Schedule, Payment, AccountBalance, QrCode, CurrencyBitcoin,
  CreditCard, AttachMoney, LocalAtm, Download, DeleteSweep, ForwardToInbox,
  ArrowDropDown, TableChart, GridOn, Visibility,
} from '@mui/icons-material';
import { invoiceAPI, clientAPI, productAPI } from '../services/api';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { useAuth } from '../contexts/AuthContext';
import ScheduleDialog from '../components/forms/ScheduleDialog';
import InvoicePreviewModal from '../components/forms/InvoicePreviewModal';
import AppPageHeader from '../components/common/AppPageHeader';
import { MONO } from '../theme/liaTheme';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const statusColors = {
  Draft: { color: '#757575', bg: '#F5F5F5', darkBg: 'rgba(117,117,117,0.15)' },
  Scheduled: { color: '#FF9800', bg: '#FFF3E0', darkBg: 'rgba(255,152,0,0.15)' },
  Sent: { color: '#2196F3', bg: '#E3F2FD', darkBg: 'rgba(33,150,243,0.15)' },
  Paid: { color: '#4CAF50', bg: '#E8F5E9', darkBg: 'rgba(76,175,80,0.15)' },
  Overdue: { color: '#F44336', bg: '#FFEBEE', darkBg: 'rgba(244,67,54,0.15)' },
  Cancelled: { color: '#9E9E9E', bg: '#F5F5F5', darkBg: 'rgba(158,158,158,0.15)' },
};

const paymentMethods = [
  { value: 'PayPal', label: 'PayPal', icon: <CreditCard />, color: '#003087' },
  { value: 'Stripe', label: 'Stripe', icon: <CreditCard />, color: '#635BFF' },
  { value: 'UPI', label: 'UPI', icon: <QrCode />, color: '#7B1FA2' },
  { value: 'Razorpay', label: 'Razorpay', icon: <Payment />, color: '#3395FF' },
  { value: 'Crypto', label: 'Crypto (BTC/ETH)', icon: <CurrencyBitcoin />, color: '#F7931A' },
  { value: 'Bank Transfer', label: 'Bank Transfer', icon: <AccountBalance />, color: '#37474F' },
  { value: 'Cash', label: 'Cash', icon: <AttachMoney />, color: '#4CAF50' },
  { value: 'Other', label: 'Other', icon: <LocalAtm />, color: '#757575' },
];

const InvoicePage = () => {
  useSEO({
    title: 'Invoices',
    description: 'Create, schedule, export PDF, and track multi-rail invoice payments in LIA Cloud Invoicing.',
    path: '/invoices',
  });
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [openCreate, setOpenCreate] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openSchedule, setOpenSchedule] = useState(false);
  const [openMarkPaid, setOpenMarkPaid] = useState(false);
  const [openPreview, setOpenPreview] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [scheduleInvoice, setScheduleInvoice] = useState(null);
  const [markPaidInvoice, setMarkPaidInvoice] = useState(null);
  const [markPaidMethod, setMarkPaidMethod] = useState('');
  const [markPaidTransactionId, setMarkPaidTransactionId] = useState('');
  const [markPaidLoading, setMarkPaidLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [exportAnchorEl, setExportAnchorEl] = useState(null);

  const [formData, setFormData] = useState({
    clientId: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    notes: '',
    terms: 'Net 30',
    isRecurring: false,
    recurringInterval: 'monthly',
    lineItems: [{ productId: '', description: '', quantity: 1, rate: 0, discount: 0, tax: 10 }],
  });

  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const [totals, setTotals] = useState({ subtotal: 0, totalDiscount: 0, totalTax: 0, grandTotal: 0 });

  const [markAsPaid, setMarkAsPaid] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentTransactionId, setPaymentTransactionId] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const selectedClient = clients.find(c => c._id === formData.clientId);

  useEffect(() => { fetchInvoices(); }, [statusFilter]);
  useEffect(() => {
    if (id && id !== 'new') { fetchInvoiceDetail(id); }
    else if (id === 'new') { resetForm(); setOpenCreate(true); setIsEditing(false); }
  }, [id]);
  useEffect(() => { if (openCreate) { fetchClients(); fetchProducts(); } }, [openCreate]);
  useEffect(() => { calculateTotals(formData.lineItems); }, [formData.lineItems]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      const { data } = await invoiceAPI.getAll(params);
      setInvoices(data);
    } catch (err) { console.error('Failed to load invoices'); }
    finally { setLoading(false); }
  };

  const fetchInvoiceDetail = async (invoiceId) => {
    try {
      const { data } = await invoiceAPI.getOne(invoiceId);
      setSelectedInvoice(data);
      setFormData({
        clientId: data.client?._id || data.clientId || '',
        issueDate: data.issueDate ? new Date(data.issueDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        dueDate: data.dueDate ? new Date(data.dueDate).toISOString().split('T')[0] : '',
        notes: data.notes || '',
        terms: data.terms || 'Net 30',
        isRecurring: data.isRecurring || false,
        recurringInterval: data.recurringInterval || 'monthly',
        lineItems: data.lineItems?.length > 0 ? data.lineItems.map(item => ({
          productId: item.product?._id || item.productId || '',
          description: item.description || '',
          quantity: item.quantity || 1,
          rate: item.rate || 0,
          discount: item.discount || 0,
          tax: item.tax || 10,
        })) : [{ productId: '', description: '', quantity: 1, rate: 0, discount: 0, tax: 10 }],
      });
      setMarkAsPaid(data.status === 'Paid');
      setPaymentMethod(data.paymentMethod || '');
      setPaymentTransactionId(data.paymentTransactionId || '');
      setPaymentNote(data.paymentNote || '');
      setOpenCreate(true);
      setIsEditing(true);
    } catch (err) { console.error('Failed to load invoice:', err); }
  };

  const fetchClients = async () => {
    try { const { data } = await clientAPI.getAll(); setClients(data); }
    catch (err) { console.error('Failed to fetch clients:', err); }
  };

  const fetchProducts = async () => {
    try { const { data } = await productAPI.getAll(); setProducts(data); }
    catch (err) { console.error('Failed to fetch products:', err); }
  };

  const resetForm = () => {
    setFormData({
      clientId: '', issueDate: new Date().toISOString().split('T')[0], dueDate: '',
      notes: '', terms: 'Net 30', isRecurring: false, recurringInterval: 'monthly',
      lineItems: [{ productId: '', description: '', quantity: 1, rate: 0, discount: 0, tax: 10 }],
    });
    setMarkAsPaid(false);
    setPaymentMethod('');
    setPaymentTransactionId('');
    setPaymentNote('');
    setFormError('');
    setSelectedInvoice(null);
  };

  const calculateTotals = (items) => {
    let subtotal = 0, totalDiscount = 0, totalTax = 0;
    items.forEach((item) => {
      const qty = Number(item.quantity) || 0;
      const rate = Number(item.rate) || 0;
      const discount = Number(item.discount) || 0;
      const tax = Number(item.tax) || 0;
      const itemTotal = qty * rate;
      const itemDiscount = itemTotal * (discount / 100);
      const taxableAmount = itemTotal - itemDiscount;
      const itemTax = taxableAmount * (tax / 100);
      subtotal += itemTotal;
      totalDiscount += itemDiscount;
      totalTax += itemTax;
    });
    setTotals({ subtotal, totalDiscount, totalTax, grandTotal: subtotal - totalDiscount + totalTax });
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormError('');
  };

  const handleLineItemChange = (index, field, value) => {
    const updatedItems = [...formData.lineItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    if (field === 'productId' && value) {
      const selectedProduct = products.find((p) => p._id === value);
      if (selectedProduct) {
        updatedItems[index].description = selectedProduct.description || selectedProduct.name;
        updatedItems[index].rate = selectedProduct.rate;
        updatedItems[index].tax = selectedProduct.taxApplicable ? 10 : 0;
      }
    }
    setFormData((prev) => ({ ...prev, lineItems: updatedItems }));
  };

  const addLineItem = () => {
    setFormData((prev) => ({
      ...prev,
      lineItems: [...prev.lineItems, { productId: '', description: '', quantity: 1, rate: 0, discount: 0, tax: 10 }],
    }));
  };

  const removeLineItem = (index) => {
    if (formData.lineItems.length === 1) { setFormError('Invoice must have at least one line item'); return; }
    setFormData((prev) => ({ ...prev, lineItems: prev.lineItems.filter((_, i) => i !== index) }));
  };

  const duplicateLineItem = (index) => {
    const itemToDuplicate = { ...formData.lineItems[index] };
    const updatedItems = [...formData.lineItems];
    updatedItems.splice(index + 1, 0, itemToDuplicate);
    setFormData((prev) => ({ ...prev, lineItems: updatedItems }));
  };

  const validateForm = () => {
    if (!formData.clientId) { setFormError('Please select a client'); return false; }
    if (!formData.dueDate) { setFormError('Please select a due date'); return false; }
    const invalidItems = formData.lineItems.some(
      (item) => !item.description || Number(item.rate) <= 0 || Number(item.quantity) < 1
    );
    if (invalidItems) { setFormError('Please fill in all line items with valid descriptions, quantities, and rates'); return false; }
    if (markAsPaid && !paymentMethod) { setFormError('Please select a payment method'); return false; }
    return true;
  };

  const handleCreateInvoice = async (status) => {
    if (!validateForm()) return;
    setFormLoading(true);
    setFormError('');
    try {
      const invoiceData = {
        clientId: formData.clientId,
        issueDate: formData.issueDate,
        dueDate: formData.dueDate,
        notes: formData.notes,
        terms: formData.terms,
        isRecurring: formData.isRecurring,
        recurringInterval: formData.recurringInterval,
        lineItems: formData.lineItems.map((item) => ({
          productId: item.productId || undefined,
          description: item.description,
          quantity: Number(item.quantity),
          rate: Number(item.rate),
          discount: Number(item.discount),
          tax: Number(item.tax),
        })),
      };

      if (markAsPaid) {
        invoiceData.paymentMethod = paymentMethod;
        invoiceData.paymentTransactionId = paymentTransactionId || 'TXN-' + Date.now().toString(36).toUpperCase();
        invoiceData.paymentNote = paymentNote;
        invoiceData.paidAt = new Date();
      }

      let invoiceId = null;

      if (isEditing && selectedInvoice) {
        await invoiceAPI.update(selectedInvoice._id, { ...invoiceData });
        invoiceId = selectedInvoice._id;
      } else {
        const { data } = await invoiceAPI.create({ ...invoiceData });
        invoiceId = data?._id;
      }

      if (invoiceId) {
        if (markAsPaid) {
          await invoiceAPI.updateStatus(invoiceId, 'Sent');
          setTimeout(async () => { await invoiceAPI.updateStatus(invoiceId, 'Paid'); fetchInvoices(); }, 800);
        } else if (status === 'Sent') {
          await invoiceAPI.updateStatus(invoiceId, 'Sent');
        }
      }

      setOpenCreate(false);
      resetForm();
      fetchInvoices();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save invoice');
    } finally { setFormLoading(false); }
  };

  const handleSaveAndSchedule = async () => {
    if (!validateForm()) return;
    setFormLoading(true);
    setFormError('');
    try {
      const invoiceData = {
        clientId: formData.clientId, issueDate: formData.issueDate, dueDate: formData.dueDate,
        notes: formData.notes, terms: formData.terms, isRecurring: formData.isRecurring,
        recurringInterval: formData.recurringInterval,
        lineItems: formData.lineItems.map((item) => ({
          productId: item.productId || undefined, description: item.description,
          quantity: Number(item.quantity), rate: Number(item.rate),
          discount: Number(item.discount), tax: Number(item.tax),
        })),
      };
      const { data } = await invoiceAPI.create({ ...invoiceData });
      setOpenCreate(false);
      resetForm();
      fetchInvoices();
      if (data?._id) { setScheduleInvoice(data); setOpenSchedule(true); }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save invoice');
    } finally { setFormLoading(false); }
  };

  const handleUpdateStatus = async (invoiceId, newStatus) => {
    try { await invoiceAPI.updateStatus(invoiceId, newStatus); fetchInvoices(); }
    catch (err) { console.error('Failed to update status:', err); }
  };

  const handleMarkAsPaid = async () => {
    if (!markPaidMethod) { setFormError('Please select a payment method'); return; }
    setMarkPaidLoading(true);
    try {
      await invoiceAPI.update(markPaidInvoice._id, {
        paymentMethod: markPaidMethod,
        paymentTransactionId: markPaidTransactionId || 'TXN-' + Date.now().toString(36).toUpperCase(),
        paidAt: new Date(),
      });
      await invoiceAPI.updateStatus(markPaidInvoice._id, 'Paid');
      setOpenMarkPaid(false);
      setMarkPaidInvoice(null);
      fetchInvoices();
    } catch (err) { console.error('Failed to mark as paid:', err); }
    finally { setMarkPaidLoading(false); }
  };

  const handleDeleteInvoice = async () => {
    try {
      await invoiceAPI.delete(selectedInvoice._id);
      setOpenDelete(false);
      setSelectedInvoice(null);
      fetchInvoices();
    } catch (err) { console.error('Failed to delete invoice:', err); }
  };

  const handleDownloadPDF = async (invoice) => {
    try { await generateInvoicePDF(invoice, user); }
    catch (err) { console.error('PDF generation failed:', err); }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) { setSelectedInvoices(filteredInvoices.map(i => i._id)); }
    else { setSelectedInvoices([]); }
  };

  const handleSelectOne = (id) => {
    setSelectedInvoices(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleExportCSV = async () => {
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      const response = await invoiceAPI.exportCSV(params);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'invoices_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) { console.error('Export failed'); }
  };

  const handleExportExcel = async () => {
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      const response = await invoiceAPI.exportExcel(params);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'invoices_export.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) { console.error('Excel export failed'); }
  };

  const handleBulkDelete = async () => {
    if (selectedInvoices.length === 0) return;
    if (!window.confirm('Delete ' + selectedInvoices.length + ' selected invoices?')) return;
    setBulkLoading(true);
    try { await invoiceAPI.bulkDelete({ invoiceIds: selectedInvoices }); setSelectedInvoices([]); fetchInvoices(); }
    catch (err) { console.error('Bulk delete failed'); }
    finally { setBulkLoading(false); }
  };

  const handleBulkSend = async () => {
    if (selectedInvoices.length === 0) return;
    if (!window.confirm('Send ' + selectedInvoices.length + ' selected invoices?')) return;
    setBulkLoading(true);
    try { await invoiceAPI.bulkSend({ invoiceIds: selectedInvoices }); setSelectedInvoices([]); fetchInvoices(); }
    catch (err) { console.error('Bulk send failed'); }
    finally { setBulkLoading(false); }
  };

  const handleBulkMarkPaid = async () => {
    if (selectedInvoices.length === 0) return;
    if (!window.confirm('Mark ' + selectedInvoices.length + ' invoices as paid?')) return;
    setBulkLoading(true);
    try { await invoiceAPI.bulkMarkPaid({ invoiceIds: selectedInvoices }); setSelectedInvoices([]); fetchInvoices(); }
    catch (err) { console.error('Bulk mark paid failed'); }
    finally { setBulkLoading(false); }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
  };

  const getLineItemTotal = (item) => (Number(item.quantity) || 0) * (Number(item.rate) || 0);

  const getStatusChipStyle = (status) => {
    const config = statusColors[status] || statusColors.Draft;
    return { bgcolor: isDark ? config.darkBg : config.bg, color: config.color, fontWeight: 600, fontSize: '0.75rem' };
  };

  const getPaymentMethodIcon = (method) => {
    const pm = paymentMethods.find(p => p.value === method);
    return pm ? pm.icon : <Payment sx={{ fontSize: 14 }} />;
  };

  const getPaymentMethodLabel = (method) => {
    const pm = paymentMethods.find(p => p.value === method);
    return pm ? pm.label : method || 'N/A';
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch = inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.client?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const stats = {
    total: invoices.length,
    paid: invoices.filter(i => i.status === 'Paid').length,
    overdue: invoices.filter(i => i.status === 'Overdue').length,
    scheduled: invoices.filter(i => i.status === 'Scheduled').length,
    totalRevenue: invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + (i.grandTotal || 0), 0),
  };

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
      <AppPageHeader
        tag="Ledger · Billing"
        title="Invoices"
        subtitle={`${stats.total} invoice${stats.total !== 1 ? 's' : ''} · ${formatCurrency(stats.totalRevenue)} settled`}
        actions={
          <>
            <Button
              variant="outlined"
              size="small"
              endIcon={<ArrowDropDown />}
              onClick={(e) => { soundFX.playClick(); setExportAnchorEl(e.currentTarget); }}
              sx={{ bgcolor: 'background.paper' }}
            >
              Export
            </Button>
            <Menu anchorEl={exportAnchorEl} open={Boolean(exportAnchorEl)} onClose={() => setExportAnchorEl(null)}>
              <MenuItem onClick={() => { setExportAnchorEl(null); handleExportCSV(); }}>
                <ListItemIcon><TableChart fontSize="small" /></ListItemIcon><ListItemText>Export CSV</ListItemText>
              </MenuItem>
              <MenuItem onClick={() => { setExportAnchorEl(null); handleExportExcel(); }}>
                <ListItemIcon><GridOn fontSize="small" /></ListItemIcon><ListItemText>Export Excel</ListItemText>
              </MenuItem>
            </Menu>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Refresh sx={{ fontSize: 16 }} />}
              onClick={() => { soundFX.playClick(); fetchInvoices(); }}
              sx={{ bgcolor: 'background.paper' }}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Add sx={{ fontSize: 16 }} />}
              onClick={() => { soundFX.playClick(); resetForm(); setIsEditing(false); setOpenCreate(true); navigate('/invoices/new'); }}
            >
              New invoice
            </Button>
          </>
        }
      />

      {/* Compact Stats Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Total invoices', value: stats.total, idx: '01' },
          { label: 'Paid', value: stats.paid, idx: '02' },
          { label: 'Overdue', value: stats.overdue, idx: '03' },
          { label: 'Settled revenue', value: formatCurrency(stats.totalRevenue), idx: '04', accent: true },
        ].map((stat, idx) => (
          <Grid item xs={6} md={3} key={idx}>
            <Card onClick={() => soundFX.playTick()} sx={{ cursor: 'pointer' }}>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', color: 'text.disabled' }}>{stat.idx}</Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: '1.75rem',
                    fontWeight: 500,
                    fontVariantNumeric: 'tabular-nums',
                    color: stat.accent ? 'primary.main' : 'text.primary',
                  }}
                >
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search invoices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: 'text.secondary', fontSize: 18 }} /></InputAdornment> }}
            sx={{ flex: { xs: '1 1 100%', sm: '1 1 240px' }, minWidth: { xs: '100%', sm: 220 } }}
          />
          <TextField
            select
            size="small"
            value={statusFilter}
            SelectProps={{ displayEmpty: true }}
            onChange={(e) => { soundFX.playClick(); setStatusFilter(e.target.value); }}
            sx={{ flex: { xs: '1 1 100%', sm: '0 0 170px' }, minWidth: { xs: '100%', sm: 160 } }}
          >
            <MenuItem value="All">All Status</MenuItem>
            <MenuItem value="Draft">Draft</MenuItem>
            <MenuItem value="Scheduled">Scheduled</MenuItem>
            <MenuItem value="Sent">Sent</MenuItem>
            <MenuItem value="Paid">Paid</MenuItem>
            <MenuItem value="Overdue">Overdue</MenuItem>
            <MenuItem value="Cancelled">Cancelled</MenuItem>
          </TextField>
        </CardContent>
      </Card>

      {/* Bulk Actions Bar */}
      {selectedInvoices.length > 0 && (
        <Card sx={{ mb: 2, bgcolor: 'rgba(200, 75, 43,0.05)', border: '1px solid rgba(200, 75, 43,0.15)' }}>
          <CardContent sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Chip label={selectedInvoices.length + ' selected'} color="primary" size="small" onDelete={() => setSelectedInvoices([])} />
            <Box sx={{ flex: 1 }} />
            <Button size="small" startIcon={<ForwardToInbox />} onClick={handleBulkSend} disabled={bulkLoading} color="success" variant="outlined" sx={{ textTransform: 'none' }}>Send Selected</Button>
            <Button size="small" startIcon={<CheckCircle />} onClick={handleBulkMarkPaid} disabled={bulkLoading} color="success" variant="outlined" sx={{ textTransform: 'none' }}>Mark Paid</Button>
            <Button size="small" startIcon={<DeleteSweep />} onClick={handleBulkDelete} disabled={bulkLoading} color="error" variant="outlined" sx={{ textTransform: 'none' }}>Delete Selected</Button>
          </CardContent>
        </Card>
      )}

      {/* Invoices List (Mobile Cards + Desktop Table) */}
      <Card>
        {loading ? (
          <Box sx={{ p: 3 }}><LinearProgress sx={{ mb: 2, borderRadius: 2 }} />{[1, 2, 3, 4].map((i) => (<Skeleton key={i} variant="rounded" height={56} sx={{ mb: 1.5 }} />))}</Box>
        ) : filteredInvoices.length === 0 ? (
          <Box className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'} sx={{ textAlign: 'center', py: 8, px: 2 }}>
            <ReceiptLong sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
            <Typography variant="h6" sx={{ color: 'text.secondary', mb: 0.5 }}>No invoices found</Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 2 }}>Create your first invoice to start tracking payments.</Typography>
            <Button variant="contained" startIcon={<Add />} onClick={() => { soundFX.playClick(); resetForm(); setIsEditing(false); setOpenCreate(true); }}>Create First Invoice</Button>
          </Box>
        ) : (
          <>
            {/* Mobile / Tablet Card View */}
            <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', divideY: 1 }}>
              {filteredInvoices.map((invoice, idx) => (
                <Box
                  key={invoice._id}
                  onClick={() => navigate('/invoices/' + invoice._id)}
                  sx={{
                    p: 2,
                    borderTop: idx > 0 ? '1px solid' : 'none',
                    borderColor: 'divider',
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Checkbox
                        size="small"
                        checked={selectedInvoices.includes(invoice._id)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => handleSelectOne(invoice._id)}
                        sx={{ p: 0.25 }}
                      />
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.85rem', fontWeight: 500, color: 'text.primary' }}>
                        {invoice.invoiceNumber}
                      </Typography>
                    </Box>
                    <Chip label={invoice.status} size="small" sx={getStatusChipStyle(invoice.status)} />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1 }}>
                    <Typography variant="body2" fontWeight={500} color="text.primary" noWrap sx={{ maxWidth: '60%' }}>
                      {invoice.client?.name || 'Unknown'}
                    </Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.95rem', fontWeight: 500, color: 'text.primary' }}>
                      {formatCurrency(invoice.grandTotal)}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: 'text.secondary' }}>
                      Due {new Date(invoice.dueDate).toLocaleDateString()}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                      <IconButton size="small" onClick={() => handleDownloadPDF(invoice)} aria-label="Download PDF"><PictureAsPdf sx={{ fontSize: 17, color: 'error.main' }} /></IconButton>
                      {invoice.status === 'Draft' && (
                        <IconButton size="small" onClick={() => handleUpdateStatus(invoice._id, 'Sent')} aria-label="Send"><Send sx={{ fontSize: 17, color: 'success.main' }} /></IconButton>
                      )}
                      {invoice.status === 'Sent' && (
                        <IconButton size="small" onClick={(e) => { e.stopPropagation(); setMarkPaidInvoice(invoice); setMarkPaidMethod(''); setMarkPaidTransactionId(''); setOpenMarkPaid(true); }} aria-label="Mark paid"><CheckCircle sx={{ fontSize: 17, color: 'success.main' }} /></IconButton>
                      )}
                      <IconButton size="small" onClick={() => { setSelectedInvoice(invoice); setOpenDelete(true); }} aria-label="Delete"><Delete sx={{ fontSize: 17, color: 'error.main' }} /></IconButton>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>

            {/* Desktop Table View */}
            <TableContainer sx={{ display: { xs: 'none', md: 'block' }, border: 'none', overflowX: 'auto' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox"><Checkbox checked={selectedInvoices.length === filteredInvoices.length && filteredInvoices.length > 0} indeterminate={selectedInvoices.length > 0 && selectedInvoices.length < filteredInvoices.length} onChange={handleSelectAll} /></TableCell>
                    <TableCell>Invoice #</TableCell><TableCell>Client</TableCell><TableCell>Issue Date</TableCell>
                    <TableCell>Due Date</TableCell><TableCell>Amount</TableCell><TableCell>Payment</TableCell>
                    <TableCell>Status</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate('/invoices/' + invoice._id)}>
                      <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}><Checkbox checked={selectedInvoices.includes(invoice._id)} onChange={() => handleSelectOne(invoice._id)} /></TableCell>
                      <TableCell><Typography sx={{ fontFamily: MONO, fontSize: '0.82rem', fontWeight: 500, color: 'text.primary' }}>{invoice.invoiceNumber}</Typography></TableCell>
                      <TableCell><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Avatar sx={{ width: 30, height: 30, fontSize: '0.8rem' }}>{invoice.client?.name?.charAt(0) || 'C'}</Avatar><Typography variant="body2" color="text.primary">{invoice.client?.name || 'Unknown'}</Typography></Box></TableCell>
                      <TableCell><Typography sx={{ fontFamily: MONO, fontSize: '0.78rem', color: 'text.secondary' }}>{new Date(invoice.issueDate).toLocaleDateString()}</Typography></TableCell>
                      <TableCell><Typography sx={{ fontFamily: MONO, fontSize: '0.78rem', color: 'text.secondary' }}>{new Date(invoice.dueDate).toLocaleDateString()}</Typography></TableCell>
                      <TableCell><Typography sx={{ fontFamily: MONO, fontSize: '0.85rem', fontWeight: 500, color: 'text.primary' }}>{formatCurrency(invoice.grandTotal)}</Typography></TableCell>
                      <TableCell>{invoice.paymentMethod ? (<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><Box sx={{ color: paymentMethods.find(p => p.value === invoice.paymentMethod)?.color || '#757575', display: 'flex' }}>{getPaymentMethodIcon(invoice.paymentMethod)}</Box><Typography variant="caption">{getPaymentMethodLabel(invoice.paymentMethod)}</Typography></Box>) : (<Typography variant="caption" color="text.disabled">—</Typography>)}</TableCell>
                      <TableCell><Chip label={invoice.status} size="small" sx={getStatusChipStyle(invoice.status)} /></TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
                          <Tooltip title="Download PDF"><IconButton size="small" onClick={() => handleDownloadPDF(invoice)}><PictureAsPdf sx={{ fontSize: 18, color: 'error.main' }} /></IconButton></Tooltip>
                          {invoice.status === 'Draft' && (<><Tooltip title="Edit"><IconButton size="small" onClick={() => navigate('/invoices/' + invoice._id)}><Edit sx={{ fontSize: 18, color: 'text.secondary' }} /></IconButton></Tooltip><Tooltip title="Send Now"><IconButton size="small" onClick={() => handleUpdateStatus(invoice._id, 'Sent')}><Send sx={{ fontSize: 18, color: 'success.main' }} /></IconButton></Tooltip><Tooltip title="Schedule Send"><IconButton size="small" onClick={() => { setScheduleInvoice(invoice); setOpenSchedule(true); }}><Schedule sx={{ fontSize: 18, color: 'warning.main' }} /></IconButton></Tooltip></>)}
                          {invoice.status === 'Scheduled' && (<><Tooltip title="Send Now"><IconButton size="small" onClick={() => handleUpdateStatus(invoice._id, 'Sent')}><Send sx={{ fontSize: 18, color: 'success.main' }} /></IconButton></Tooltip><Tooltip title="Cancel Schedule"><IconButton size="small" onClick={() => invoiceAPI.cancelSchedule(invoice._id).then(() => fetchInvoices())}><EventBusy sx={{ fontSize: 18, color: 'error.main' }} /></IconButton></Tooltip></>)}
                          {invoice.status === 'Sent' && (<Tooltip title="Mark as Paid"><IconButton size="small" onClick={(e) => { e.stopPropagation(); setMarkPaidInvoice(invoice); setMarkPaidMethod(''); setMarkPaidTransactionId(''); setOpenMarkPaid(true); }}><CheckCircle sx={{ fontSize: 18, color: 'success.main' }} /></IconButton></Tooltip>)}
                          <Tooltip title="Delete"><IconButton size="small" onClick={() => { setSelectedInvoice(invoice); setOpenDelete(true); }}><Delete sx={{ fontSize: 18, color: 'error.main' }} /></IconButton></Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Card>

      {/* Create/Edit Invoice Dialog */}
      <Dialog
        open={openCreate}
        onClose={() => { soundFX.playClick(); setOpenCreate(false); navigate('/invoices'); resetForm(); }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '14px',
            maxHeight: '92vh',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default',
          },
        }}
      >
        <DialogTitle
          className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 3,
            py: 2.25,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Box>
            <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: 'primary.main', mb: 0.25 }}>
              {isEditing ? `Editing #${selectedInvoice?.invoiceNumber}` : 'New billing instrument'}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 500, color: 'text.primary' }}>
              {isEditing ? `Edit invoice #${selectedInvoice?.invoiceNumber}` : 'Create new invoice'}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', color: 'text.disabled' }}>
                Grand total
              </Typography>
              <Typography sx={{ fontFamily: MONO, fontSize: '1.05rem', fontWeight: 500, color: 'primary.main' }}>
                {formatCurrency(totals.grandTotal)}
              </Typography>
            </Box>
            <IconButton
              onClick={() => { soundFX.playClick(); setOpenCreate(false); navigate('/invoices'); resetForm(); }}
              size="small"
              aria-label="Close dialog"
              sx={{ border: '1px solid', borderColor: 'divider' }}
            >
              <Close sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, mt: 0 }}>
          {formError && (
            <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setFormError('')}>
              {formError}
            </Alert>
          )}

          {/* 01 · Client & Terms */}
          <Card sx={{ mb: 2.5 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                  Client &amp; schedule
                </Typography>
                <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: 'text.disabled' }}>
                  01
                </Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Autocomplete
                    options={clients}
                    getOptionLabel={(option) => option.name || ''}
                    value={selectedClient || null}
                    onChange={(_, newValue) => handleFormChange('clientId', newValue?._id || '')}
                    renderInput={(params) => <TextField {...params} label="Client" size="small" required fullWidth />}
                    renderOption={(props, option) => (
                      <li {...props} key={option._id}>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>{option.name}</Typography>
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: 'text.secondary' }}>{option.email}</Typography>
                        </Box>
                      </li>
                    )}
                    isOptionEqualToValue={(option, value) => option._id === value._id}
                    size="small"
                  />
                </Grid>
                <Grid item xs={6} md={3}>
                  <TextField
                    fullWidth
                    label="Issue date"
                    type="date"
                    size="small"
                    value={formData.issueDate}
                    onChange={(e) => handleFormChange('issueDate', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6} md={3}>
                  <TextField
                    fullWidth
                    label="Due date"
                    type="date"
                    size="small"
                    value={formData.dueDate}
                    onChange={(e) => handleFormChange('dueDate', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Payment terms"
                    size="small"
                    value={formData.terms}
                    onChange={(e) => handleFormChange('terms', e.target.value)}
                  >
                    <MenuItem value="Due on Receipt">Due on Receipt</MenuItem>
                    <MenuItem value="Net 15">Net 15</MenuItem>
                    <MenuItem value="Net 30">Net 30</MenuItem>
                    <MenuItem value="Net 45">Net 45</MenuItem>
                    <MenuItem value="Net 60">Net 60</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Recurring</InputLabel>
                    <Select
                      value={formData.isRecurring ? formData.recurringInterval : 'none'}
                      label="Recurring"
                      onChange={(e) => {
                        soundFX.playClick();
                        if (e.target.value === 'none') {
                          handleFormChange('isRecurring', false);
                          handleFormChange('autoSendRecurring', false);
                        } else {
                          handleFormChange('isRecurring', true);
                          handleFormChange('recurringInterval', e.target.value);
                        }
                      }}
                    >
                      <MenuItem value="none">One-time</MenuItem>
                      <MenuItem value="weekly">Weekly</MenuItem>
                      <MenuItem value="monthly">Monthly</MenuItem>
                      <MenuItem value="yearly">Yearly</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {formData.isRecurring && (
                  <Grid item xs={12}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'action.hover',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Switch
                            checked={formData.autoSendRecurring || false}
                            onChange={(e) => {
                              soundFX.playToggle(e.target.checked);
                              handleFormChange('autoSendRecurring', e.target.checked);
                            }}
                            size="small"
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2" fontWeight={500}>Auto-send recurring invoices</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formData.autoSendRecurring ? 'Automatically dispatches on each cycle' : 'Saves as Draft on each cycle'}
                            </Typography>
                          </Box>
                        }
                      />
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.72rem', color: 'primary.main' }}>
                        Next:{' '}
                        {(() => {
                          const nextDate = new Date(formData.dueDate || new Date());
                          switch (formData.recurringInterval) {
                            case 'weekly': nextDate.setDate(nextDate.getDate() + 7); break;
                            case 'monthly': nextDate.setMonth(nextDate.getMonth() + 1); break;
                            case 'yearly': nextDate.setFullYear(nextDate.getFullYear() + 1); break;
                            default: nextDate.setMonth(nextDate.getMonth() + 1);
                          }
                          return nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                        })()}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes"
                    size="small"
                    value={formData.notes}
                    onChange={(e) => handleFormChange('notes', e.target.value)}
                    multiline
                    rows={2}
                    placeholder="Payment instructions or terms..."
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* 02 · Line Items */}
          <Card sx={{ mb: 2.5 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                  Line items
                </Typography>
                <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: 'text.disabled' }}>
                  02 · {formData.lineItems.length} item{formData.lineItems.length > 1 ? 's' : ''}
                </Typography>
              </Box>

              {formData.lineItems.map((item, index) => (
                <Paper
                  key={index}
                  elevation={0}
                  sx={{
                    p: 1.75,
                    mb: 1.25,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    bgcolor: 'background.default',
                  }}
                >
                  <Grid container spacing={1.25} alignItems="center">
                    <Grid item xs={12} sm={0.5}>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.72rem', color: 'primary.main' }}>
                        {String(index + 1).padStart(2, '0')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Autocomplete
                        options={products}
                        getOptionLabel={(option) => option.name || ''}
                        value={products.find((p) => p._id === item.productId) || null}
                        onChange={(_, newValue) => handleLineItemChange(index, 'productId', newValue?._id || '')}
                        renderInput={(params) => <TextField {...params} label="Catalog" size="small" />}
                        size="small"
                        isOptionEqualToValue={(option, value) => option._id === value._id}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2.5}>
                      <TextField
                        fullWidth
                        label="Description"
                        size="small"
                        value={item.description}
                        onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                        required
                      />
                    </Grid>
                    <Grid item xs={3} sm={1.5}>
                      <TextField
                        fullWidth
                        label="Qty"
                        type="number"
                        size="small"
                        value={item.quantity}
                        onChange={(e) => handleLineItemChange(index, 'quantity', Math.max(1, parseInt(e.target.value, 10) || 1))}
                        inputProps={{ min: 1, style: { textAlign: 'center' } }}
                      />
                    </Grid>
                    <Grid item xs={3} sm={1.5}>
                      <TextField
                        fullWidth
                        label="Rate"
                        type="number"
                        size="small"
                        value={item.rate}
                        onChange={(e) => handleLineItemChange(index, 'rate', parseFloat(e.target.value) || 0)}
                        InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                        inputProps={{ min: 0, step: 0.01 }}
                      />
                    </Grid>
                    <Grid item xs={2} sm={1}>
                      <TextField
                        fullWidth
                        label="Disc%"
                        type="number"
                        size="small"
                        value={item.discount}
                        onChange={(e) => handleLineItemChange(index, 'discount', Math.min(100, parseFloat(e.target.value) || 0))}
                        inputProps={{ min: 0, max: 100, style: { textAlign: 'center' } }}
                      />
                    </Grid>
                    <Grid item xs={2} sm={1}>
                      <TextField
                        fullWidth
                        label="Tax%"
                        type="number"
                        size="small"
                        value={item.tax}
                        onChange={(e) => handleLineItemChange(index, 'tax', Math.min(100, parseFloat(e.target.value) || 0))}
                        inputProps={{ min: 0, max: 100, style: { textAlign: 'center' } }}
                      />
                    </Grid>
                    <Grid item xs={6} sm={0.7}>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.78rem', fontWeight: 500, color: 'text.primary', textAlign: 'right' }}>
                        {formatCurrency(getLineItemTotal(item))}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={0.8}>
                      <Box sx={{ display: 'flex', gap: 0.25, justifyContent: 'flex-end' }}>
                        <Tooltip title="Duplicate">
                          <IconButton size="small" onClick={() => { soundFX.playClick(); duplicateLineItem(index); }} sx={{ color: 'text.secondary' }}>
                            <ContentCopyOutlined sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Remove">
                          <IconButton size="small" onClick={() => { soundFX.playClick(); removeLineItem(index); }} sx={{ color: 'error.main' }} disabled={formData.lineItems.length === 1}>
                            <RemoveCircleOutlineOutlined sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>
              ))}

              <Button
                startIcon={<AddCircleOutlineOutlined sx={{ fontSize: 17 }} />}
                onClick={() => { soundFX.playClick(); addLineItem(); }}
                fullWidth
                variant="outlined"
                sx={{ mt: 0.75, py: 1, borderStyle: 'dashed' }}
              >
                Add line item
              </Button>
            </CardContent>
          </Card>

          {/* 03 · Settlement & Summary Split */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%', borderColor: markAsPaid ? 'success.main' : 'divider' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={markAsPaid}
                        onChange={(e) => {
                          soundFX.playToggle(e.target.checked);
                          setMarkAsPaid(e.target.checked);
                          if (!e.target.checked) {
                            setPaymentMethod('');
                            setPaymentTransactionId('');
                            setPaymentNote('');
                          }
                        }}
                      />
                    }
                    label={
                      <Typography variant="subtitle2" sx={{ fontWeight: 500, color: markAsPaid ? 'success.main' : 'text.primary' }}>
                        Record immediate settlement
                      </Typography>
                    }
                  />
                  {markAsPaid ? (
                    <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Payment method</InputLabel>
                        <Select value={paymentMethod} label="Payment method" onChange={(e) => setPaymentMethod(e.target.value)}>
                          {paymentMethods.map((pm) => (
                            <MenuItem key={pm.value} value={pm.value}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box sx={{ color: pm.color, display: 'flex' }}>{pm.icon}</Box>
                                <Typography variant="body2">{pm.label}</Typography>
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <TextField
                        fullWidth
                        label="Transaction ID"
                        size="small"
                        value={paymentTransactionId}
                        onChange={(e) => setPaymentTransactionId(e.target.value)}
                        placeholder="TXN-XXXXXXXX"
                      />
                      <TextField
                        fullWidth
                        label="Payment note"
                        size="small"
                        value={paymentNote}
                        onChange={(e) => setPaymentNote(e.target.value)}
                      />
                    </Box>
                  ) : (
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
                      Enable to log payment details and generate a settlement barcode immediately.
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'} sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                      Summary
                    </Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: 'text.disabled' }}>
                      03 · USD
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.85, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.85rem', color: 'text.primary' }}>{formatCurrency(totals.subtotal)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.85, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="body2" color="text.secondary">Discount</Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.85rem', color: 'error.main' }}>-{formatCurrency(totals.totalDiscount)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.85, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="body2" color="text.secondary">Tax</Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.85rem', color: 'text.primary' }}>{formatCurrency(totals.totalTax)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', pt: 1.75 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary' }}>Grand total</Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '1.35rem', fontWeight: 500, color: 'primary.main' }}>
                      {formatCurrency(totals.grandTotal)}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', gap: 1, flexWrap: 'wrap' }}>
          <Button onClick={() => { soundFX.playClick(); setOpenCreate(false); navigate('/invoices'); resetForm(); }} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button variant="outlined" startIcon={<Visibility sx={{ fontSize: 16 }} />} onClick={() => { soundFX.playClick(); setOpenPreview(true); }}>
            Preview
          </Button>
          <Button variant="outlined" startIcon={<SaveOutlined sx={{ fontSize: 16 }} />} onClick={() => handleCreateInvoice('Draft')} disabled={formLoading}>
            Save draft
          </Button>
          <Button variant="outlined" startIcon={<Schedule sx={{ fontSize: 16 }} />} onClick={handleSaveAndSchedule} disabled={formLoading}>
            Schedule
          </Button>
          <Button
            variant="contained"
            startIcon={markAsPaid ? <CheckCircle sx={{ fontSize: 16 }} /> : <Send sx={{ fontSize: 16 }} />}
            onClick={() => handleCreateInvoice(markAsPaid ? 'Paid' : 'Sent')}
            disabled={formLoading}
          >
            {formLoading ? <CircularProgress size={18} color="inherit" /> : isEditing ? 'Update invoice' : markAsPaid ? 'Save paid & send' : 'Create & send'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 600 }}>Delete Invoice</DialogTitle>
        <DialogContent><Typography variant="body1" sx={{ color: 'text.secondary' }}>Are you sure you want to delete invoice <strong>{selectedInvoice?.invoiceNumber}</strong>?</Typography></DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}><Button onClick={() => setOpenDelete(false)} sx={{ textTransform: 'none' }}>Cancel</Button><Button variant="contained" color="error" onClick={handleDeleteInvoice} sx={{ textTransform: 'none' }}>Delete</Button></DialogActions>
      </Dialog>

      {/* Schedule Dialog */}
      <ScheduleDialog open={openSchedule} onClose={() => { setOpenSchedule(false); setScheduleInvoice(null); }} invoice={scheduleInvoice} onScheduled={() => fetchInvoices()} />

      {/* Mark as Paid Dialog */}
      <Dialog open={openMarkPaid} onClose={() => setOpenMarkPaid(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}><CheckCircle sx={{ color: '#4CAF50' }} />Mark Invoice as Paid{markPaidInvoice && <Chip label={'#' + markPaidInvoice.invoiceNumber} size="small" color="primary" variant="outlined" sx={{ ml: 'auto' }} />}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Select the payment method used for this invoice.</Typography>
          <FormControl fullWidth size="small" sx={{ mb: 2.5 }}><InputLabel>Payment Method</InputLabel><Select value={markPaidMethod} label="Payment Method" onChange={(e) => setMarkPaidMethod(e.target.value)}>{paymentMethods.map((pm) => (<MenuItem key={pm.value} value={pm.value}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><Box sx={{ color: pm.color }}>{pm.icon}</Box><Typography>{pm.label}</Typography></Box></MenuItem>))}</Select></FormControl>
          <TextField fullWidth label="Transaction ID (Optional)" size="small" value={markPaidTransactionId} onChange={(e) => setMarkPaidTransactionId(e.target.value)} placeholder="TXN-XXXXXXXX" />
          {markPaidMethod && (<Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(76,175,80,0.05)', borderRadius: 2, border: '1px solid rgba(76,175,80,0.15)', display: 'flex', alignItems: 'center', gap: 2 }}><Box sx={{ color: paymentMethods.find(p => p.value === markPaidMethod)?.color || '#4CAF50', fontSize: 28 }}>{getPaymentMethodIcon(markPaidMethod)}</Box><Typography variant="body2" fontWeight={600} color="#4CAF50">{markPaidInvoice?.client?.name || 'Client'} paid via {getPaymentMethodLabel(markPaidMethod)}</Typography></Box>)}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}><Button onClick={() => setOpenMarkPaid(false)} sx={{ textTransform: 'none' }}>Cancel</Button><Button variant="contained" onClick={handleMarkAsPaid} disabled={markPaidLoading || !markPaidMethod} startIcon={markPaidLoading ? <CircularProgress size={18} color="inherit" /> : <CheckCircle />} sx={{ textTransform: 'none', bgcolor: '#4CAF50', '&:hover': { bgcolor: '#388E3C' } }}>Confirm Payment</Button></DialogActions>
      </Dialog>

      {/* Invoice Preview Modal */}
      <InvoicePreviewModal
        open={openPreview}
        onClose={() => setOpenPreview(false)}
        invoiceData={formData}
        client={selectedClient}
        products={products}
        totals={totals}
        onSend={() => {
          setOpenPreview(false);
          handleCreateInvoice(markAsPaid ? 'Paid' : 'Sent');
        }}
        onDownload={() => {
          // Generate PDF from current form data
          const tempInvoice = {
            ...formData,
            client: selectedClient,
            grandTotal: totals.grandTotal,
            subtotal: totals.subtotal,
            totalTax: totals.totalTax,
            totalDiscount: totals.totalDiscount,
            status: markAsPaid ? 'Paid' : 'Draft',
            paymentMethod: markAsPaid ? paymentMethod : null,
            paymentTransactionId: markAsPaid ? paymentTransactionId : null,
          };
          generateInvoicePDF(tempInvoice, user);
        }}
        isPaid={markAsPaid}
        paymentMethod={paymentMethod}
        paymentTransactionId={paymentTransactionId}
      />
    </Box>
  );
};

export default InvoicePage;