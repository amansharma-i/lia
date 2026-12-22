import React, { useState, useEffect } from 'react';
import {
  Box, Card, Typography, Button, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Chip, InputAdornment, Switch, FormControlLabel, Tooltip, Skeleton, useTheme,
} from '@mui/material';
import { Add, EditOutlined, DeleteOutline, Search, Inventory2Outlined } from '@mui/icons-material';
import { productAPI } from '../services/api';
import AppPageHeader from '../components/common/AppPageHeader';
import { TOKENS, MONO } from '../theme/liaTheme';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const ProductsPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    rate: 0,
    currency: 'USD',
    taxApplicable: false,
  });

  useSEO({
    title: 'Products & Services — LIA Cloud Invoicing',
    description: 'Manage your reusable product catalog, service rates, and tax settings.',
    path: '/products',
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await productAPI.getAll();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (product = null) => {
    soundFX.playClick();
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name || '',
        description: product.description || '',
        rate: product.rate || 0,
        currency: product.currency || 'USD',
        taxApplicable: Boolean(product.taxApplicable),
      });
    } else {
      setEditingProduct(null);
      setFormData({ name: '', description: '', rate: 0, currency: 'USD', taxApplicable: false });
    }
    setOpenDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productAPI.update(editingProduct._id, formData);
      } else {
        await productAPI.create(formData);
      }
      soundFX.playSuccess();
      setOpenDialog(false);
      fetchProducts();
    } catch (err) {
      console.error('Failed to save product:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this product?')) {
      try {
        soundFX.playClick();
        await productAPI.delete(id);
        fetchProducts();
      } catch (err) {
        console.error('Failed to delete product:', err);
      }
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
      <AppPageHeader
        tag="Catalog · Line items"
        title="Products & Services"
        subtitle={`${products.length} catalog item${products.length !== 1 ? 's' : ''}`}
        actions={
          <Button variant="contained" startIcon={<Add sx={{ fontSize: 17 }} />} onClick={() => handleOpenDialog()}>
            Add product
          </Button>
        }
      />

      <Box sx={{ mb: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <TextField
          size="small"
          placeholder="Search catalog..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 17, color: t.textMuted }} />
              </InputAdornment>
            ),
          }}
          sx={{ width: { xs: '100%', sm: 320 } }}
        />
        <Typography sx={{ fontFamily: MONO, fontSize: '0.72rem', color: t.textMuted }}>
          Showing {filteredProducts.length} of {products.length}
        </Typography>
      </Box>

      <Card>
        {loading ? (
          <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} variant="rounded" height={48} />
            ))}
          </Box>
        ) : filteredProducts.length === 0 ? (
          <Box className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'} sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" sx={{ color: t.textSecondary, fontWeight: 500, mb: 0.5 }}>
              No catalog items found
            </Typography>
            <Typography variant="caption" sx={{ color: t.textMuted }}>
              Add reusable products or services to speed up invoicing.
            </Typography>
          </Box>
        ) : (
          <TableContainer sx={{ border: 'none' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Item</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Rate</TableCell>
                  <TableCell>Tax</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Inventory2Outlined sx={{ color: t.accent, fontSize: 18 }} />
                        <Typography fontWeight={500} sx={{ color: t.textPrimary }}>
                          {product.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: t.textSecondary }}>
                        {product.description || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontFamily: MONO, fontWeight: 500, color: t.textPrimary }}>
                        ${Number(product.rate || 0).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={product.taxApplicable ? 'Taxable' : 'Non-taxable'}
                        size="small"
                        sx={{
                          fontFamily: MONO,
                          fontSize: '0.7rem',
                          bgcolor: product.taxApplicable ? t.accentSoft : t.raised,
                          color: product.taxApplicable ? t.accent : t.textSecondary,
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleOpenDialog(product)} sx={{ color: t.textSecondary }}>
                          <EditOutlined sx={{ fontSize: 17 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDelete(product._id)} sx={{ color: t.negative }}>
                          <DeleteOutline sx={{ fontSize: 17 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editingProduct ? 'Edit product' : 'New product'}</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
            <TextField
              fullWidth
              label="Product or service name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <TextField
              fullWidth
              label="Rate (USD)"
              type="number"
              required
              inputProps={{ min: 0, step: '0.01' }}
              value={formData.rate}
              onChange={(e) => setFormData({ ...formData, rate: parseFloat(e.target.value) || 0 })}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={formData.taxApplicable}
                  onChange={(e) => {
                    soundFX.playToggle(e.target.checked);
                    setFormData({ ...formData, taxApplicable: e.target.checked });
                  }}
                />
              }
              label={<Typography variant="body2">Tax applicable</Typography>}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingProduct ? 'Save changes' : 'Create product'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ProductsPage;
