import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Container, Typography, TextField, Button, Card, CardContent,
  MenuItem, Chip, IconButton, Alert, CircularProgress, LinearProgress,
  useTheme, Grid, Paper,
} from '@mui/material';
import {
  ArrowBack, Send, AttachFile, Close, Image, Videocam,
  BugReport, Lightbulb, Feedback, Star, CloudUpload,
  CheckCircle,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AppPageHeader from '../components/common/AppPageHeader';
import useSEO from '../hooks/useSEO';

const FeedbackPage = () => {
  useSEO({
    title: 'Feedback & Support',
    description: 'Submit bug reports, feature requests, and product feedback to the LIA Cloud Invoicing team.',
    path: '/feedback',
  });
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    type: 'General Feedback',
    title: '',
    description: '',
    priority: 'Medium',
    page: location.state?.from || window.location.pathname,
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const feedbackTypes = [
    { value: 'Bug Report', icon: <BugReport />, color: '#F44336' },
    { value: 'Feature Request', icon: <Lightbulb />, color: '#FF9800' },
    { value: 'General Feedback', icon: <Feedback />, color: '#2196F3' },
    { value: 'Compliment', icon: <Star />, color: '#4CAF50' },
    { value: 'Other', icon: <Feedback />, color: '#9C27B0' },
  ];

  const priorities = ['Low', 'Medium', 'High', 'Critical'];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const totalSize = [...files, ...selectedFiles].reduce((acc, f) => acc + f.size, 0);
    
    if (totalSize > 50 * 1024 * 1024) {
      setError('Total file size cannot exceed 50MB');
      return;
    }
    
    if (files.length + selectedFiles.length > 5) {
      setError('Maximum 5 files allowed');
      return;
    }

    setFiles([...files, ...selectedFiles]);
    setError('');
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      setError('Title and description are required');
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('type', form.type);
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('priority', form.priority);
      formData.append('page', form.page);
      
      files.forEach((file) => {
        formData.append('files', file);
      });

      const response = await api.post('/feedback/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        },
      });

      setSuccess(true);
      setForm({ type: 'General Feedback', title: '', description: '', priority: 'Medium', page: '' });
      setFiles([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const getFileIcon = (file) => {
    if (file.type.startsWith('video/')) return <Videocam />;
    return <Image />;
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 920, mx: 'auto' }}>
      <AppPageHeader
        tag="Support · Feedback"
        title="Send feedback"
        subtitle="Report an issue, suggest a workflow improvement, or share attachments"
      />

      <Box>
        {success ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <Card sx={{ p: 6, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
              <Box sx={{ width: 80, height: 80, borderRadius: '50%', bgcolor: 'rgba(76,175,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3 }}>
                <CheckCircle sx={{ fontSize: 48, color: '#4CAF50' }} />
              </Box>
              <Typography variant="h4" fontWeight={800} sx={{ mb: 2 }}>Thank You!</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 1, lineHeight: 1.8 }}>
                Your feedback has been submitted successfully.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                We review every submission and use your feedback to improve LIA.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                <Button variant="outlined" onClick={() => setSuccess(false)} sx={{ textTransform: 'none' }}>Submit Another</Button>
                <Button variant="contained" onClick={() => navigate('/dashboard')} sx={{ textTransform: 'none' }}>Go to Dashboard</Button>
              </Box>
            </Card>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card sx={{ p: { xs: 3, md: 4 }, border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
              {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}

              <form onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Feedback Type"
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                    >
                      {feedbackTypes.map((ft) => (
                        <MenuItem key={ft.value} value={ft.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box sx={{ color: ft.color }}>{ft.icon}</Box>
                            {ft.value}
                          </Box>
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Priority"
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                    >
                      {priorities.map((p) => (
                        <MenuItem key={p} value={p}>{p}</MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Title"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      required
                      placeholder="Brief summary of your feedback"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      required
                      multiline
                      rows={6}
                      placeholder="Describe the issue or suggestion in detail. What happened? What did you expect?"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                      <Button
                        variant="outlined"
                        startIcon={<AttachFile />}
                        onClick={() => fileInputRef.current?.click()}
                        sx={{ textTransform: 'none', borderColor: 'divider', color: 'text.secondary' }}
                      >
                        Attach Files
                      </Button>
                      <Typography variant="caption" color="text.secondary">
                        Images & videos up to 50MB total (max 5 files)
                      </Typography>
                    </Box>

                    {files.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="caption" fontWeight={600} sx={{ mb: 1, display: 'block' }}>
                          Attached Files ({files.length})
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {files.map((file, index) => (
                            <Chip
                              key={index}
                              icon={getFileIcon(file)}
                              label={file.name + ' (' + formatFileSize(file.size) + ')'}
                              onDelete={() => removeFile(index)}
                              variant="outlined"
                              sx={{ maxWidth: 300 }}
                            />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Grid>

                  {loading && (
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <CircularProgress size={20} />
                        <Box sx={{ flex: 1 }}>
                          <LinearProgress variant="determinate" value={uploadProgress} sx={{ borderRadius: 2 }} />
                        </Box>
                        <Typography variant="caption">{uploadProgress}%</Typography>
                      </Box>
                    </Grid>
                  )}

                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={loading}
                      startIcon={loading ? <CircularProgress size={18} /> : <Send />}
                      sx={{ textTransform: 'none', py: 1.5, fontWeight: 600, borderRadius: 3, fontSize: '1rem' }}
                    >
                      {loading ? 'Submitting...' : 'Submit Feedback'}
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </Card>
          </motion.div>
        )}
      </Box>
    </Box>
  );
};

export default FeedbackPage;
