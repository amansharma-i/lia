import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, Typography, Button, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Avatar, Tooltip, InputAdornment, Skeleton, useTheme,
} from '@mui/material';
import { Add, EditOutlined, DeleteOutline, Search } from '@mui/icons-material';
import { clientAPI } from '../services/api';
import AppPageHeader from '../components/common/AppPageHeader';
import { TOKENS, MONO } from '../theme/liaTheme';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const ClientsPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: { street: '', city: '', state: '', zip: '', country: '' },
  });

  useSEO({
    title: 'Clients — LIA Cloud Invoicing',
    description: 'Manage your client directory, billing contacts, and addresses.',
    path: '/clients',
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const { data } = await clientAPI.getAll();
      setClients(data);
    } catch (err) {
      console.error('Failed to fetch clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (client = null) => {
    soundFX.playClick();
    if (client) {
      setEditingClient(client);
      setFormData({
        name: client.name,
        email: client.email,
        phone: client.phone || '',
        address: client.address || { street: '', city: '', state: '', zip: '', country: '' },
      });
    } else {
      setEditingClient(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: { street: '', city: '', state: '', zip: '', country: '' },
      });
    }
    setOpenDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await clientAPI.update(editingClient._id, formData);
      } else {
        await clientAPI.create(formData);
      }
      soundFX.playSuccess();
      setOpenDialog(false);
      fetchClients();
    } catch (err) {
      console.error('Failed to save client:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this client?')) {
      try {
        soundFX.playClick();
        await clientAPI.delete(id);
        fetchClients();
      } catch (err) {
        console.error('Failed to delete client:', err);
      }
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
      <AppPageHeader
        tag="Directory · Contacts"
        title="Clients"
        subtitle={`${clients.length} client${clients.length !== 1 ? 's' : ''} in directory`}
        actions={
          <Button variant="contained" startIcon={<Add sx={{ fontSize: 17 }} />} onClick={() => handleOpenDialog()}>
            Add client
          </Button>
        }
      />

      <Box sx={{ mb: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <TextField
          size="small"
          placeholder="Search clients..."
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
          Showing {filteredClients.length} of {clients.length}
        </Typography>
      </Box>

      <Card>
        {loading ? (
          <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} variant="rounded" height={48} />
            ))}
          </Box>
        ) : filteredClients.length === 0 ? (
          <Box className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'} sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" sx={{ color: t.textSecondary, fontWeight: 500, mb: 0.5 }}>
              No clients found
            </Typography>
            <Typography variant="caption" sx={{ color: t.textMuted }}>
              Add your first client to start issuing invoices.
            </Typography>
          </Box>
        ) : (
          <TableContainer sx={{ border: 'none' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Client</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={client._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', fontWeight: 500 }}>
                          {client.name?.charAt(0)}
                        </Avatar>
                        <Typography fontWeight={500} sx={{ color: t.textPrimary }}>
                          {client.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textSecondary }}>
                        {client.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textSecondary }}>
                        {client.phone || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: t.textSecondary }}>
                        {[client.address?.city, client.address?.country].filter(Boolean).join(', ') || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleOpenDialog(client)} sx={{ color: t.textSecondary }}>
                          <EditOutlined sx={{ fontSize: 17 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDelete(client._id)} sx={{ color: t.negative }}>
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
          <DialogTitle>{editingClient ? 'Edit client' : 'New client'}</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
            <TextField
              fullWidth
              label="Client or company name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </Grid>
            </Grid>
            <TextField
              fullWidth
              label="Street address"
              value={formData.address?.street || ''}
              onChange={(e) => setFormData({ ...formData, address: { ...formData.address, street: e.target.value } })}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="City"
                  value={formData.address?.city || ''}
                  onChange={(e) => setFormData({ ...formData, address: { ...formData.address, city: e.target.value } })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Country"
                  value={formData.address?.country || ''}
                  onChange={(e) => setFormData({ ...formData, address: { ...formData.address, country: e.target.value } })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingClient ? 'Save changes' : 'Create client'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ClientsPage;
