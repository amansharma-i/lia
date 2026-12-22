import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { TOKENS, MONO } from '../../theme/liaTheme';

const CustomTooltip = ({ active, payload, label, valuePrefix = '$', valueSuffix = '', labelFormatter }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  if (!active || !payload || !payload.length) {
    return null;
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        borderRadius: '10px',
        bgcolor: t.card,
        border: `1px solid ${t.hairlineStrong}`,
        boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.45)' : '0 8px 24px rgba(24,23,21,0.08)',
        minWidth: 150,
      }}
    >
      {label && (
        <Typography
          variant="caption"
          sx={{
            color: t.textMuted,
            fontFamily: MONO,
            fontSize: '0.7rem',
            mb: 1,
            display: 'block',
            borderBottom: `1px solid ${t.hairline}`,
            pb: 0.5,
          }}
        >
          {labelFormatter ? labelFormatter(label) : label}
        </Typography>
      )}
      {payload.map((entry, index) => (
        <Box
          key={index}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mt: index > 0 ? 0.75 : 0,
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: entry.color || entry.fill || t.accent,
                flexShrink: 0,
              }}
            />
            <Typography variant="body2" sx={{ color: t.textSecondary, fontSize: '0.8rem' }}>
              {entry.name}
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: t.textPrimary,
              fontFamily: MONO,
              fontWeight: 500,
              fontSize: '0.8rem',
            }}
          >
            {valuePrefix}
            {typeof entry.value === 'number'
              ? entry.value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
              : entry.value}
            {valueSuffix}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
};

export default CustomTooltip;
