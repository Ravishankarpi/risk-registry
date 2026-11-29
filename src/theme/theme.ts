import { createTheme } from '@mui/material/styles';

export const qfTheme = createTheme({
  palette: {
    primary: {
      main: '#034638', // Qatar Foundation Sidra Green
      light: '#0a6350',
      dark: '#022e25',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8A1538', // Qatar Adham Maroon
      light: '#a9224b',
      dark: '#630c26',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#ED6C02', // Medium rating amber
      light: '#ff9800',
      dark: '#b26a00',
    },
    error: {
      main: '#D32F2F', // High rating red
      light: '#ef5350',
      dark: '#c62828',
    },
    success: {
      main: '#2E7D32', // Low rating green
      light: '#4caf50',
      dark: '#1b5e20',
    },
    info: {
      main: '#00BCE7', // Secondary QF cyan
      light: '#33c9eb',
      dark: '#0083a1',
    },
    text: {
      primary: '#1F2937',
      secondary: '#53565A', // Cool Gray 11
    },
    background: {
      default: '#F8FAF9',
      paper: '#FFFFFF',
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: [
      'QF Font',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      'Arial',
      'sans-serif',
    ].join(','),
    fontSize: 12.5,
    h1: { fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#034638' },
    h2: { fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.01em', color: '#034638' },
    h3: { fontSize: '1.15rem', fontWeight: 600, color: '#1F2937' },
    h4: { fontSize: '1.0rem', fontWeight: 600, color: '#1F2937' },
    h5: { fontSize: '0.875rem', fontWeight: 600, color: '#1F2937' },
    h6: { fontSize: '0.8rem', fontWeight: 600, color: '#1F2937' },
    subtitle1: { fontSize: '0.85rem', fontWeight: 500, color: '#53565A' },
    subtitle2: { fontSize: '0.75rem', fontWeight: 500, color: '#53565A' },
    body1: { fontSize: '0.8125rem', lineHeight: 1.4 },
    body2: { fontSize: '0.75rem', lineHeight: 1.35 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '0.775rem' },
  },
  shape: {
    borderRadius: 6,
  },
  components: {
    MuiButton: {
      defaultProps: {
        size: 'small',
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          padding: '4px 12px',
          fontWeight: 600,
          borderRadius: 5,
        },
        contained: {
          backgroundColor: '#034638',
          '&:hover': {
            backgroundColor: '#023329',
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          fontSize: '0.8125rem',
          '& fieldset': {
            borderColor: '#CBD5E1',
          },
          '&:hover fieldset': {
            borderColor: '#034638',
          },
        },
        input: {
          padding: '6px 10px',
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        size: 'small',
      },
      styleOverrides: {
        select: {
          padding: '6px 10px',
          fontSize: '0.8125rem',
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.8rem',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: '10px 14px',
          '&:last-child': {
            paddingBottom: '10px',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '5px 10px',
          fontSize: '0.775rem',
          borderColor: '#F1F5F9',
        },
        head: {
          fontWeight: 700,
          backgroundColor: '#F8FAF9',
          color: '#034638',
          borderBottom: '2px solid #CBD5E1',
          fontSize: '0.75rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: '#F1F7F4 !important',
          },
        },
      },
    },
    MuiChip: {
      defaultProps: {
        size: 'small',
      },
      styleOverrides: {
        root: {
          height: 22,
          fontSize: '0.72rem',
          fontWeight: 600,
          borderRadius: 4,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          padding: '10px 16px',
          fontSize: '0.95rem',
          fontWeight: 700,
          backgroundColor: '#034638',
          color: '#FFFFFF',
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '14px 16px',
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: '8px 16px',
          backgroundColor: '#F8FAF9',
          borderTop: '1px solid #E2E8F0',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: '0.75rem',
          backgroundColor: '#1E293B',
          padding: '4px 8px',
        },
      },
    },
  },
});
