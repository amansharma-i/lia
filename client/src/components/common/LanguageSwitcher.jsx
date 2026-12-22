import React from 'react';
import { MenuItem, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { soundFX } from '../../utils/soundEffects';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
];

const LanguageSwitcher = ({ size = 'small' }) => {
  const { i18n } = useTranslation();
  const raw = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0].toLowerCase();
  const currentLang = languages.some((l) => l.code === raw) ? raw : 'en';

  const handleChange = (e) => {
    const lang = e.target.value;
    soundFX.playClick();
    i18n.changeLanguage(lang);
    localStorage.setItem('i18nextLng', lang);
    window.location.reload();
  };

  return (
    <TextField
      select
      size={size}
      value={currentLang}
      onChange={handleChange}
      SelectProps={{ displayEmpty: true }}
      sx={{ minWidth: 180 }}
    >
      {languages.map((lang) => (
        <MenuItem key={lang.code} value={lang.code}>
          {lang.name}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default LanguageSwitcher;
