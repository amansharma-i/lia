import React from 'react';
import { MenuItem, TextField } from '@mui/material';

const currencies = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: 'EUR', name: 'Euro' },
  { code: 'GBP', symbol: 'GBP', name: 'British Pound' },
  { code: 'INR', symbol: 'INR', name: 'Indian Rupee' },
  { code: 'JPY', symbol: 'JPY', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'CAD', name: 'Canadian Dollar' },
  { code: 'CNY', symbol: 'CNY', name: 'Chinese Yuan' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal' },
];

const CurrencySelector = ({ value, onChange, size = 'small' }) => {
  return (
    <TextField
      select
      size={size}
      value={value || 'USD'}
      onChange={(e) => onChange && onChange(e.target.value)}
      sx={{ minWidth: 180 }}
    >
      {currencies.map((c) => (
        <MenuItem key={c.code} value={c.code}>
          {c.symbol} - {c.name}
        </MenuItem>
      ))}
    </TextField>
  );
};

export { currencies, CurrencySelector };