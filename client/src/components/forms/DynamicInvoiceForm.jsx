import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  TextField,
  Button,
  IconButton,
  Typography,
  MenuItem,
  Card,
  CardContent,
  Divider,
  Chip,
  Autocomplete,
  InputAdornment,
  Tooltip,
  Paper,
  CircularProgress,
  Alert,
  FormControl,
  Select,
  InputLabel,
} from '@mui/material';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import RemoveCircleOutlineOutlinedIcon from '@mui/icons-material/RemoveCircleOutlineOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import { invoiceAPI, clientAPI, productAPI } from '../../services/api';

const DynamicInvoiceForm = ({ initialData, onSubmit, onSaveDraft }) => {
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    clientId: initialData?.clientId || initialData?.client?._id || '',
    issueDate: initialData?.issueDate
      ? new Date(initialData.issueDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    dueDate: initialData?.dueDate
      ? new Date(initialData.dueDate).toISOString().split('T')[0]
      : '',
    notes: initialData?.notes || '',
    terms: initialData?.terms || 'Net 30',
    isRecurring: initialData?.isRecurring || false,
    recurringInterval: initialData?.recurringInterval || 'monthly',
    lineItems: initialData?.lineItems?.length > 0
      ? initialData.lineItems.map((item) => ({
          productId: item.product?._id || item.productId || '',
          description: item.description || '',
          quantity: item.quantity || 1,
          rate: item.rate || 0,
          discount: item.discount || 0,
          tax: item.tax || 10,
        }))
      : [
          {
            productId: '',
            description: '',
            quantity: 1,
            rate: 0,
            discount: 0,
            tax: 10,
          },
        ],
  });

  const [totals, setTotals] = useState({
    subtotal: 0,
    totalDiscount: 0,
    totalTax: 0,
    grandTotal: 0,
  });

  useEffect(() => {
    fetchClients();
    fetchProducts();
  }, []);

  const fetchClients = async () => {
    try {
      const { data } = await clientAPI.getAll();
      setClients(data);
    } catch (err) {
      console.error('Failed to fetch clients:', err);
      setError('Failed to load clients. Please try again.');
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await productAPI.getAll();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError('Failed to load products. Please try again.');
    }
  };

  const calculateTotals = useCallback((items) => {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;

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

    setTotals({
      subtotal,
      totalDiscount,
      totalTax,
      grandTotal: subtotal - totalDiscount + totalTax,
    });
  }, []);

  useEffect(() => {
    calculateTotals(formData.lineItems);
  }, [formData.lineItems, calculateTotals]);

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleLineItemChange = (index, field, value) => {
    const updatedItems = [...formData.lineItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };

    if (field === 'productId' && value) {
      const selectedProduct = products.find((p) => p._id === value);
      if (selectedProduct) {
        updatedItems[index].description =
          selectedProduct.description || selectedProduct.name;
        updatedItems[index].rate = selectedProduct.rate;
        updatedItems[index].tax = selectedProduct.taxApplicable ? 10 : 0;
      }
    }

    setFormData((prev) => ({ ...prev, lineItems: updatedItems }));
    setError('');
  };

  const addLineItem = () => {
    setFormData((prev) => ({
      ...prev,
      lineItems: [
        ...prev.lineItems,
        {
          productId: '',
          description: '',
          quantity: 1,
          rate: 0,
          discount: 0,
          tax: 10,
        },
      ],
    }));
  };

  const removeLineItem = (index) => {
    if (formData.lineItems.length === 1) {
      setError('Invoice must have at least one line item');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      lineItems: prev.lineItems.filter((_, i) => i !== index),
    }));
  };

  const duplicateLineItem = (index) => {
    const itemToDuplicate = { ...formData.lineItems[index] };
    const updatedItems = [...formData.lineItems];
    updatedItems.splice(index + 1, 0, itemToDuplicate);
    setFormData((prev) => ({ ...prev, lineItems: updatedItems }));
  };

  const validateForm = () => {
    if (!formData.clientId) {
      setError('Please select a client');
      return false;
    }
    if (!formData.dueDate) {
      setError('Please select a due date');
      return false;
    }
    if (formData.lineItems.length === 0) {
      setError('Please add at least one line item');
      return false;
    }
    const invalidItems = formData.lineItems.some(
      (item) => !item.description || Number(item.rate) <= 0 || Number(item.quantity) < 1
    );
    if (invalidItems) {
      setError('Please fill in all line items with valid descriptions, quantities, and rates');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e, status = 'Draft') => {
    if (e) e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    try {
      setLoading(true);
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

      if (onSubmit) {
        await onSubmit(invoiceData, status);
        setSuccess(
          status === 'Draft'
            ? 'Invoice saved as draft successfully!'
            : 'Invoice created and sent successfully!'
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create invoice');
      console.error('Invoice creation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  const getLineItemTotal = (item) => {
    return (Number(item.quantity) || 0) * (Number(item.rate) || 0);
  };

  return (
    <Box component="form" onSubmit={(e) => handleSubmit(e, 'Draft')}>
      {success && (
        <Alert
          severity="success"
          onClose={() => setSuccess('')}
          sx={{ mb: 3, borderRadius: 2 }}
        >
          {success}
        </Alert>
      )}

      {error && (
        <Alert
          severity="error"
          onClose={() => setError('')}
          sx={{ mb: 3, borderRadius: 2 }}
        >
          {error}
        </Alert>
      )}

      {/* Invoice Details Card */}
      <Card
        sx={{
          mb: 3,
          borderRadius: 3,
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              mb: 3,
              color: '#37474F',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <ReceiptLongOutlinedIcon sx={{ color: '#C84B2B' }} />
            Invoice Details
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={clients}
                getOptionLabel={(option) => option.name || ''}
                value={clients.find((c) => c._id === formData.clientId) || null}
                onChange={(_, newValue) =>
                  handleFormChange('clientId', newValue?._id || '')
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Client *"
                    placeholder="Search clients..."
                    helperText="Choose from your existing clients"
                  />
                )}
                renderOption={(props, option) => (
                  <li {...props} key={option._id}>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {option.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {option.email}
                      </Typography>
                    </Box>
                  </li>
                )}
                isOptionEqualToValue={(option, value) => option._id === value._id}
              />
            </Grid>

            <Grid item xs={6} md={3}>
              <TextField
                fullWidth
                label="Issue Date"
                type="date"
                value={formData.issueDate}
                onChange={(e) => handleFormChange('issueDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={6} md={3}>
              <TextField
                fullWidth
                label="Due Date *"
                type="date"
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
                label="Payment Terms"
                value={formData.terms}
                onChange={(e) => handleFormChange('terms', e.target.value)}
              >
                <MenuItem value="Due on Receipt">Due on Receipt</MenuItem>
                <MenuItem value="Net 15">Net 15</MenuItem>
                <MenuItem value="Net 30">Net 30</MenuItem>
                <MenuItem value="Net 45">Net 45</MenuItem>
                <MenuItem value="Net 60">Net 60</MenuItem>
                <MenuItem value="Net 90">Net 90</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Recurring</InputLabel>
                <Select
                  value={formData.isRecurring ? formData.recurringInterval : 'none'}
                  label="Recurring"
                  onChange={(e) => {
                    if (e.target.value === 'none') {
                      handleFormChange('isRecurring', false);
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

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                value={formData.notes}
                onChange={(e) => handleFormChange('notes', e.target.value)}
                multiline
                rows={2}
                placeholder="Payment instructions, additional notes, or terms..."
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Line Items Card */}
      <Card
        sx={{
          mb: 3,
          borderRadius: 3,
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: '#37474F',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              ðŸ“‹ Line Items
            </Typography>
            <Chip
              label={`${formData.lineItems.length} item${formData.lineItems.length > 1 ? 's' : ''}`}
              size="small"
              sx={{
                bgcolor: 'rgba(216, 27, 96, 0.08)',
                color: '#C84B2B',
                fontWeight: 600,
              }}
            />
          </Box>

          {formData.lineItems.map((item, index) => (
            <Paper
              key={index}
              elevation={0}
              sx={{
                p: 2.5,
                mb: 2,
                border: '1px solid',
                borderColor: 'rgba(216, 27, 96, 0.12)',
                borderRadius: 2,
                bgcolor: index % 2 === 0 ? '#FFF5F7' : '#FFFFFF',
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: 'rgba(216, 27, 96, 0.3)',
                  boxShadow: '0 4px 12px rgba(216, 27, 96, 0.08)',
                },
              }}
            >
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={1}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      color: '#C84B2B',
                      display: 'block',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    #{index + 1}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={3}>
                  <Autocomplete
                    options={products}
                    getOptionLabel={(option) => option.name || ''}
                    value={products.find((p) => p._id === item.productId) || null}
                    onChange={(_, newValue) =>
                      handleLineItemChange(index, 'productId', newValue?._id || '')
                    }
                    renderInput={(params) => (
                      <TextField {...params} label="Product" size="small" />
                    )}
                    size="small"
                    isOptionEqualToValue={(option, value) => option._id === value._id}
                  />
                </Grid>

                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="Description *"
                    value={item.description}
                    onChange={(e) =>
                      handleLineItemChange(index, 'description', e.target.value)
                    }
                    size="small"
                    required
                  />
                </Grid>

                <Grid item xs={4} sm={1.5}>
                  <TextField
                    fullWidth
                    label="Qty"
                    type="number"
                    value={item.quantity}
                    onChange={(e) =>
                      handleLineItemChange(
                        index,
                        'quantity',
                        Math.max(1, parseInt(e.target.value) || 1)
                      )
                    }
                    size="small"
                    inputProps={{ min: 1, style: { textAlign: 'center' } }}
                  />
                </Grid>

                <Grid item xs={4} sm={1.5}>
                  <TextField
                    fullWidth
                    label="Rate ($)"
                    type="number"
                    value={item.rate}
                    onChange={(e) =>
                      handleLineItemChange(
                        index,
                        'rate',
                        parseFloat(e.target.value) || 0
                      )
                    }
                    size="small"
                    inputProps={{ min: 0, step: 0.01 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography sx={{ color: '#757575', fontSize: '0.8rem' }}>$</Typography>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={3} sm={1}>
                  <TextField
                    fullWidth
                    label="Disc%"
                    type="number"
                    value={item.discount}
                    onChange={(e) =>
                      handleLineItemChange(
                        index,
                        'discount',
                        Math.min(100, parseFloat(e.target.value) || 0)
                      )
                    }
                    size="small"
                    inputProps={{ min: 0, max: 100, style: { textAlign: 'center' } }}
                  />
                </Grid>

                <Grid item xs={3} sm={1}>
                  <TextField
                    fullWidth
                    label="Tax%"
                    type="number"
                    value={item.tax}
                    onChange={(e) =>
                      handleLineItemChange(
                        index,
                        'tax',
                        Math.min(100, parseFloat(e.target.value) || 0)
                      )
                    }
                    size="small"
                    inputProps={{ min: 0, max: 100, style: { textAlign: 'center' } }}
                  />
                </Grid>

                <Grid item xs={3} sm={0.5}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color: '#37474F',
                      textAlign: 'right',
                      fontSize: '0.9rem',
                    }}
                  >
                    {formatCurrency(getLineItemTotal(item))}
                  </Typography>
                </Grid>

                <Grid item xs={3} sm={1.5}>
                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                    <Tooltip title="Duplicate item">
                      <IconButton
                        onClick={() => duplicateLineItem(index)}
                        size="small"
                        sx={{
                          color: '#757575',
                          '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' },
                        }}
                      >
                        <ContentCopyOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove item">
                      <IconButton
                        onClick={() => removeLineItem(index)}
                        size="small"
                        sx={{
                          color: '#F44336',
                          '&:hover': { bgcolor: 'rgba(244,67,54,0.08)' },
                        }}
                        disabled={formData.lineItems.length === 1}
                      >
                        <RemoveCircleOutlineOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          ))}

          <Button
            startIcon={<AddCircleOutlineOutlinedIcon />}
            onClick={addLineItem}
            fullWidth
            sx={{
              mt: 1,
              py: 1.5,
              color: '#C84B2B',
              border: '2px dashed rgba(216, 27, 96, 0.3)',
              borderRadius: 2,
              fontWeight: 600,
              fontSize: '0.9rem',
              textTransform: 'none',
              '&:hover': {
                border: '2px dashed #C84B2B',
                bgcolor: 'rgba(216, 27, 96, 0.04)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            + Add Line Item
          </Button>
        </CardContent>
      </Card>

      {/* Invoice Summary Card */}
      <Card
        sx={{
          mb: 3,
          bgcolor: '#FFF5F7',
          border: '2px solid rgba(216, 27, 96, 0.15)',
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#37474F', mb: 2 }}>
            Invoice Summary
          </Typography>

          <Box sx={{ maxWidth: 420, ml: 'auto' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1.5,
                pb: 1.5,
                borderBottom: '1px solid rgba(0,0,0,0.06)',
              }}
            >
              <Typography variant="body1" color="text.secondary">
                Subtotal
              </Typography>
              <Typography variant="body1" fontWeight={600} color="#37474F">
                {formatCurrency(totals.subtotal)}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1.5,
                pb: 1.5,
                borderBottom: '1px solid rgba(0,0,0,0.06)',
              }}
            >
              <Typography variant="body1" color="text.secondary">
                Total Discount
              </Typography>
              <Typography variant="body1" fontWeight={600} color="#F44336">
                -{formatCurrency(totals.totalDiscount)}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1.5,
                pb: 1.5,
                borderBottom: '1px solid rgba(0,0,0,0.06)',
              }}
            >
              <Typography variant="body1" color="text.secondary">
                Total Tax
              </Typography>
              <Typography variant="body1" fontWeight={600} color="#37474F">
                {formatCurrency(totals.totalTax)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#37474F' }}>
                Grand Total
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontWeight: 800, color: '#C84B2B', letterSpacing: '-0.5px' }}
              >
                {formatCurrency(totals.grandTotal)}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          justifyContent: 'flex-end',
          flexDirection: { xs: 'column', sm: 'row' },
        }}
      >
        <Button
          variant="outlined"
          startIcon={<SaveOutlinedIcon />}
          onClick={(e) => handleSubmit(e, 'Draft')}
          disabled={loading}
          sx={{
            borderColor: '#E0E0E0',
            color: '#757575',
            px: 3,
            py: 1.2,
            '&:hover': {
              borderColor: '#BDBDBD',
              bgcolor: '#F5F5F5',
            },
          }}
        >
          {loading ? <CircularProgress size={20} /> : 'Save as Draft'}
        </Button>

        <Button
          variant="contained"
          startIcon={loading ? null : <SendOutlinedIcon />}
          onClick={(e) => handleSubmit(e, 'Sent')}
          disabled={loading}
          sx={{
            px: 4,
            py: 1.2,
            fontWeight: 600,
            fontSize: '0.95rem',
          }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Create & Send Invoice'}
        </Button>
      </Box>
    </Box>
  );
};

export default DynamicInvoiceForm;