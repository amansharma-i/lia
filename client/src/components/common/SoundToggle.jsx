import React, { useState, useEffect } from 'react';
import { IconButton, Tooltip, useTheme } from '@mui/material';
import { VolumeUpOutlined, VolumeOffOutlined } from '@mui/icons-material';
import { soundFX } from '../../utils/soundEffects';
import { TOKENS } from '../../theme/liaTheme';

const SoundToggle = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const [enabled, setEnabled] = useState(soundFX.enabled);

  useEffect(() => {
    return soundFX.subscribe(setEnabled);
  }, []);

  return (
    <Tooltip title={enabled ? 'Mute UI audio' : 'Enable UI audio'}>
      <IconButton
        size="small"
        onClick={() => soundFX.toggle()}
        aria-label={enabled ? 'Mute UI audio' : 'Enable UI audio'}
        sx={{
          color: enabled ? t.textPrimary : t.textMuted,
          border: `1px solid ${t.hairline}`,
          width: 34,
          height: 34,
        }}
      >
        {enabled ? <VolumeUpOutlined sx={{ fontSize: 17 }} /> : <VolumeOffOutlined sx={{ fontSize: 17 }} />}
      </IconButton>
    </Tooltip>
  );
};

export default SoundToggle;
