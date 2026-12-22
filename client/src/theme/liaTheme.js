import { createTheme } from '@mui/material/styles';

// World: Paper, ink, and drafting instruments — warm archival neutrals + ember accent
export const TOKENS = {
  light: {
    deepest: '#EFECE6',
    bg: '#F7F5F0',
    card: '#FFFFFF',
    raised: '#F0EDE6',
    textPrimary: '#181715',
    textSecondary: '#5A564E',
    textMuted: '#767168',
    hairline: 'rgba(24, 23, 21, 0.09)',
    hairlineStrong: 'rgba(24, 23, 21, 0.16)',
    accent: '#C84B2B',
    accentHover: '#AE3E21',
    accentSoft: 'rgba(200, 75, 43, 0.08)',
    accentText: '#FFFFFF',
    positive: '#16A34A',
    negative: '#DC2626',
    warning: '#D97706',
  },
  dark: {
    deepest: '#0D0E10',
    bg: '#121316',
    card: '#181A1F',
    raised: '#21242B',
    textPrimary: '#F2EFE9',
    textSecondary: '#A4A19A',
    textMuted: '#7D7A73',
    hairline: 'rgba(242, 239, 233, 0.09)',
    hairlineStrong: 'rgba(242, 239, 233, 0.16)',
    accent: '#E5734E',
    accentHover: '#EC8867',
    accentSoft: 'rgba(229, 115, 78, 0.12)',
    accentText: '#0D0E10',
    positive: '#4CC38A',
    negative: '#E5484D',
    warning: '#F59E0B',
  },
};

const SANS = '"Instrument Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
export const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const getTheme = (mode) => {
  const isLight = mode === 'light';
  const t = isLight ? TOKENS.light : TOKENS.dark;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: t.accent,
        light: isLight ? '#E5734E' : '#F29B7E',
        dark: t.accentHover,
        contrastText: t.accentText,
      },
      secondary: {
        main: t.raised,
        light: t.card,
        dark: t.deepest,
        contrastText: t.textPrimary,
      },
      background: {
        default: t.bg,
        paper: t.card,
      },
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary,
        disabled: t.textMuted,
      },
      error: {
        main: t.negative,
        contrastText: '#FFFFFF',
      },
      warning: {
        main: t.warning,
        contrastText: '#FFFFFF',
      },
      success: {
        main: t.positive,
        contrastText: '#FFFFFF',
      },
      info: {
        main: t.textSecondary,
        contrastText: '#FFFFFF',
      },
      divider: t.hairline,
      action: {
        active: t.textSecondary,
        hover: isLight ? 'rgba(24, 23, 21, 0.04)' : 'rgba(242, 239, 233, 0.05)',
        selected: t.accentSoft,
        disabled: t.textMuted,
        disabledBackground: t.raised,
        focus: t.accentSoft,
      },
    },
    typography: {
      fontFamily: SANS,
      h1: { fontWeight: 500, fontSize: '2.75rem', lineHeight: 1.08, letterSpacing: '-0.025em', color: t.textPrimary },
      h2: { fontWeight: 500, fontSize: '2rem', lineHeight: 1.15, letterSpacing: '-0.02em', color: t.textPrimary },
      h3: { fontWeight: 500, fontSize: '1.5rem', lineHeight: 1.25, letterSpacing: '-0.015em', color: t.textPrimary },
      h4: { fontWeight: 500, fontSize: '1.25rem', lineHeight: 1.3, letterSpacing: '-0.01em', color: t.textPrimary },
      h5: { fontWeight: 500, fontSize: '1.125rem', lineHeight: 1.35, color: t.textPrimary },
      h6: { fontWeight: 500, fontSize: '1rem', lineHeight: 1.4, color: t.textPrimary },
      subtitle1: { fontWeight: 400, fontSize: '1rem', lineHeight: 1.5, color: t.textSecondary },
      subtitle2: { fontWeight: 500, fontSize: '0.875rem', lineHeight: 1.45, color: t.textSecondary },
      body1: { fontSize: '0.9375rem', lineHeight: 1.6, color: t.textPrimary },
      body2: { fontSize: '0.875rem', lineHeight: 1.55, color: t.textSecondary },
      button: { textTransform: 'none', fontWeight: 500, letterSpacing: '0em', fontSize: '0.875rem' },
      caption: { fontSize: '0.75rem', lineHeight: 1.4, color: t.textMuted },
      overline: { fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.01em', textTransform: 'none', color: t.textMuted },
    },
    shape: { borderRadius: 8 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: t.bg,
            color: t.textPrimary,
            scrollbarWidth: 'thin',
            transition: 'background-color 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            '&::-webkit-scrollbar': { width: '6px', height: '6px' },
            '&::-webkit-scrollbar-track': { background: t.bg },
            '&::-webkit-scrollbar-thumb': { background: t.hairlineStrong, borderRadius: '3px' },
            '&::-webkit-scrollbar-thumb:hover': { background: t.textMuted },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: t.card,
            backgroundImage: 'none',
            border: `1px solid ${t.hairline}`,
            boxShadow: isLight ? '0 1px 2px rgba(24, 23, 21, 0.04)' : 'none',
            transition: 'border-color 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms cubic-bezier(0.22, 1, 0.36, 1)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 500,
            transition: 'background-color 140ms cubic-bezier(0.22, 1, 0.36, 1), border-color 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
            '&:active': { transform: 'scale(0.98)' },
            '&:focus-visible': {
              outline: `2px solid ${t.accent}`,
              outlineOffset: '2px',
            },
          },
          containedPrimary: {
            backgroundColor: isLight ? t.textPrimary : t.textPrimary,
            color: isLight ? '#FFFFFF' : t.deepest,
            boxShadow: isLight ? 'none' : 'inset 0 1px 0 rgba(255,255,255,0.14)',
            '&:hover': {
              backgroundColor: isLight ? '#2D2B28' : '#FFFFFF',
            },
          },
          outlinedPrimary: {
            borderColor: t.hairlineStrong,
            color: t.textPrimary,
            backgroundColor: 'transparent',
            '&:hover': {
              borderColor: t.textSecondary,
              backgroundColor: isLight ? 'rgba(24, 23, 21, 0.03)' : 'rgba(242, 239, 233, 0.04)',
            },
          },
          textPrimary: {
            color: t.textPrimary,
            '&:hover': { backgroundColor: isLight ? 'rgba(24, 23, 21, 0.04)' : 'rgba(242, 239, 233, 0.05)' },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            transition: 'background-color 140ms cubic-bezier(0.22, 1, 0.36, 1), color 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
            '&:active': { transform: 'scale(0.96)' },
            '&:focus-visible': {
              outline: `2px solid ${t.accent}`,
              outlineOffset: '2px',
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              backgroundColor: isLight ? t.card : t.deepest,
              transition: 'border-color 140ms cubic-bezier(0.22, 1, 0.36, 1)',
              '& fieldset': {
                borderColor: t.hairlineStrong,
              },
              '&:hover fieldset': { borderColor: t.textSecondary },
              '&.Mui-focused fieldset': {
                borderColor: t.accent,
                borderWidth: '1.5px',
              },
            },
            '& .MuiInputLabel-root': {
              color: t.textSecondary,
            },
            '& .MuiInputLabel-root.Mui-focused': { color: t.accent },
            '& .MuiInputBase-input': {
              color: t.textPrimary,
            },
            '& .MuiInputBase-input::placeholder': {
              color: t.textMuted,
              opacity: 1,
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: t.textSecondary,
            '&.Mui-focused': { color: t.accent },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            '& fieldset': { borderColor: t.hairlineStrong },
            '&:hover fieldset': { borderColor: t.textSecondary },
            '&.Mui-focused fieldset': { borderColor: t.accent, borderWidth: '1.5px' },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          select: { color: t.textPrimary },
          icon: { color: t.textSecondary },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            margin: '2px 6px',
            color: t.textPrimary,
            fontSize: '0.875rem',
            '&:hover': {
              backgroundColor: isLight ? 'rgba(24, 23, 21, 0.04)' : 'rgba(242, 239, 233, 0.06)',
            },
            '&.Mui-selected': {
              backgroundColor: t.raised,
              color: t.textPrimary,
              fontWeight: 500,
              '&:hover': { backgroundColor: t.raised },
            },
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: `1px solid ${t.hairline}`,
            backgroundColor: t.card,
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-head': {
              backgroundColor: t.raised,
              color: t.textSecondary,
              fontWeight: 500,
              fontSize: '0.75rem',
              letterSpacing: '0.01em',
              textTransform: 'none',
              borderBottom: `1px solid ${t.hairline}`,
              padding: '12px 16px',
            },
          },
        },
      },
      MuiTableBody: {
        styleOverrides: {
          root: {
            '& .MuiTableRow-root': {
              transition: 'background-color 120ms ease',
              '&:hover': { backgroundColor: isLight ? 'rgba(24, 23, 21, 0.025)' : 'rgba(242, 239, 233, 0.03)' },
              '&:last-child td': { borderBottom: 0 },
            },
            '& .MuiTableCell-body': {
              color: t.textPrimary,
              fontSize: '0.875rem',
              borderBottom: `1px solid ${t.hairline}`,
              padding: '12px 16px',
              fontVariantNumeric: 'tabular-nums',
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            color: t.textPrimary,
            borderBottom: `1px solid ${t.hairline}`,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isLight ? t.textPrimary : t.raised,
            color: isLight ? '#FFFFFF' : t.textPrimary,
            border: isLight ? 'none' : `1px solid ${t.hairlineStrong}`,
            fontSize: '0.75rem',
            fontWeight: 400,
            borderRadius: 6,
            padding: '6px 10px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
          },
          arrow: { color: isLight ? t.textPrimary : t.raised },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 14,
            backgroundImage: 'none',
            backgroundColor: t.card,
            border: `1px solid ${t.hairlineStrong}`,
            boxShadow: isLight ? '0 16px 40px rgba(24, 23, 21, 0.12)' : '0 16px 40px rgba(0, 0, 0, 0.5)',
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: { color: t.textPrimary, fontWeight: 500, fontSize: '1.125rem' },
        },
      },
      MuiDialogContent: {
        styleOverrides: { root: { color: t.textPrimary } },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 6, fontWeight: 500, fontSize: '0.75rem' },
          filled: {
            backgroundColor: t.raised,
            color: t.textPrimary,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 10, border: `1px solid ${t.hairline}` },
          standardError: {
            backgroundColor: isLight ? '#FEF2F2' : 'rgba(229, 72, 77, 0.12)',
            color: t.negative,
          },
          standardSuccess: {
            backgroundColor: isLight ? '#F0FDF4' : 'rgba(76, 195, 138, 0.12)',
            color: t.positive,
          },
          standardWarning: {
            backgroundColor: isLight ? '#FFFBEB' : 'rgba(245, 158, 11, 0.12)',
            color: t.warning,
          },
          standardInfo: {
            backgroundColor: t.raised,
            color: t.textPrimary,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backdropFilter: 'blur(12px)',
            backgroundColor: isLight ? 'rgba(247, 245, 240, 0.88)' : 'rgba(18, 19, 22, 0.88)',
            borderBottom: `1px solid ${t.hairline}`,
            boxShadow: 'none',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            border: 'none',
            borderRight: `1px solid ${t.hairline}`,
            backgroundColor: t.deepest,
            boxShadow: 'none',
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            margin: '2px 8px',
            minHeight: 36,
            transition: 'background-color 140ms cubic-bezier(0.22, 1, 0.36, 1), color 140ms cubic-bezier(0.22, 1, 0.36, 1)',
            '&.Mui-selected': {
              backgroundColor: t.raised,
              color: t.textPrimary,
              boxShadow: isLight ? 'none' : 'inset 0 1px 0 rgba(255,255,255,0.08)',
              '&:hover': { backgroundColor: t.raised },
            },
            '&:hover': { backgroundColor: isLight ? 'rgba(24, 23, 21, 0.04)' : 'rgba(242, 239, 233, 0.04)' },
          },
        },
      },
      MuiListItemText: {
        styleOverrides: {
          primary: { color: t.textPrimary },
          secondary: { color: t.textSecondary },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: {
            backgroundColor: t.raised,
            color: t.textPrimary,
            border: `1px solid ${t.hairline}`,
          },
        },
      },
      MuiBadge: {
        styleOverrides: {
          badge: { backgroundColor: t.accent, color: t.accentText },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            color: t.textMuted,
            '&.Mui-checked': {
              color: t.accent,
              '& + .MuiSwitch-track': { backgroundColor: t.accent, opacity: 0.45 },
            },
          },
          track: { backgroundColor: t.hairlineStrong },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            color: t.textMuted,
            '&.Mui-checked': { color: t.accent },
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: {
          root: { backgroundColor: t.raised },
        },
      },
    },
  });
};

export default getTheme;
