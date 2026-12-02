import { createTheme, type PaletteOptions } from '@mui/material/styles';

type ThemeColorRole = 'text' | 'surface' | 'border';
type ThemeColorPalette = Record<ThemeColorRole, Record<string, string>>;

declare module '@mui/material/styles' {
  interface Palette {
    appColors: ThemeColorPalette;
  }
  interface PaletteOptions {
    appColors?: ThemeColorPalette;
  }
}

const darkColors: ThemeColorPalette = {
  text: {
    '0288d1': '#7DD3FC',
    '034638': '#6EE7B7',
    '0369a1': '#7DD3FC',
    '0b5d3b': '#6EE7B7',
    '111827': '#F3F4F6',
    '15803d': '#86EFAC',
    '1a202c': '#E5E7EB',
    '1d4ed8': '#93C5FD',
    '1e293b': '#E2E8F0',
    '1f2937': '#E5E7EB',
    '2e7d32': '#86EFAC',
    '334155': '#D1D5DB',
    '374151': '#D1D5DB',
    '475569': '#BFC9D8',
    '53565a': '#B4B8C0',
    '64748b': '#AEBACB',
    '6b7280': '#A9B4C6',
    '6d28d9': '#C4B5FD',
    '7b1fa2': '#D8B4FE',
    '8a1538': '#FDA4AF',
    '94a3b8': '#94A3B8',
    '991b1b': '#FCA5A5',
    '9ca3af': '#9CA3AF',
    '9d174d': '#F9A8D4',
    'b45309': '#FCD34D',
    'b91c1c': '#FCA5A5',
    'c2410c': '#FDBA74',
    'd32f2f': '#FCA5A5',
    'ed6c02': '#FDBA74',
    'f8faf9': '#FFFFFF',
    'ffffff': '#FFFFFF',
  },
  surface: {
    '0288d1': '#075985',
    '034638': '#034638',
    '0b7a63': '#0B7A63',
    '111827': '#111827',
    '14b8a6': '#14B8A6',
    '1d4ed8': '#60A5FA',
    '1e293b': '#262626',
    '2e7d32': '#14532D',
    '6d28d9': '#A78BFA',
    '7b1fa2': '#C4B5FD',
    '8a1538': '#8A1538',
    'b91c1c': '#F87171',
    'bfdbfe': '#22334E',
    'c1c1c1': '#4C4C4C',
    'c2410c': '#FB923C',
    'd1ebdd': '#1C3A30',
    'dbeafe': '#17243A',
    'dcfce7': '#143322',
    'ddd6fe': '#352747',
    'e0f2fe': '#152D3C',
    'e2e8f0': '#292929',
    'e6f4ec': '#14352B',
    'e8f5e9': '#14332B',
    'ede9fe': '#281D3C',
    'eff6ff': '#101B2B',
    'f0fdfa': '#14332B',
    'f1f1f1': '#161616',
    'f1f5f9': '#202020',
    'f1f7f4': '#14302A',
    'f3f4f6': '#222222',
    'f5f3ff': '#1D142E',
    'f8faf9': '#000000',
    'f9fafb': '#1C1C1C',
    'fce4ec': '#331A25',
    'fce7f3': '#331B2A',
    'fecaca': '#4A2020',
    'fed7aa': '#4B2D16',
    'fee2e2': '#361919',
    'fef3c7': '#382C14',
    'ffedd5': '#342111',
    'fff7ed': '#24160D',
    'ffffff': '#121212',
    'a8a8a8': '#6B6B6B',
  },
  border: {
    '000000': '#4B5563',
    '034638': '#6EE7B7',
    '0b5d3b': '#6EE7B7',
    '1d4ed8': '#60A5FA',
    '6d28d9': '#A78BFA',
    '7b1fa2': '#C4B5FD',
    '8a1538': '#FDA4AF',
    '86efac': '#225A38',
    '991b1b': '#FCA5A5',
    'b91c1c': '#F87171',
    'bae6fd': '#28516B',
    'c2410c': '#FB923C',
    'cbd5e1': '#525252',
    'cce5de': '#285046',
    'd1d5db': '#454545',
    'd32f2f': '#FCA5A5',
    'ddd6fe': '#51406B',
    'e2e8f0': '#383838',
    'e5e7eb': '#383838',
    'edf2f7': '#333333',
    'f1f5f9': '#292929',
    'fbcfe8': '#6B2D4B',
    'fca5a5': '#713232',
    'fcd34d': '#705322',
    'ffffff': '#121212',
  },
};

const originalColors = (colors: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.keys(colors).map((hex) => [hex, `#${hex}`]));

const lightColors: ThemeColorPalette = {
  text: originalColors(darkColors.text),
  surface: originalColors(darkColors.surface),
  border: originalColors(darkColors.border),
};

// Resolve existing colors by their UI role so light mode stays unchanged.
export const themeColor = (value: string, role: ThemeColorRole = 'text'): string =>
  value.replace(/#([0-9a-f]{6})([0-9a-f]{2})?(?![0-9a-f])/gi, (original, hex: string, opacity?: string) => {
    const key = hex.toLowerCase();
    if (darkColors[role][key] === undefined) return original;
    const color = `var(--qf-palette-appColors-${role}-${key})`;
    return opacity
      ? `color-mix(in srgb, ${color} ${(parseInt(opacity, 16) / 255) * 100}%, transparent)`
      : color;
  });

const lightPalette: PaletteOptions = {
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
    appColors: lightColors,
};

export const qfTheme = createTheme({
  cssVariables: { cssVarPrefix: 'qf', colorSchemeSelector: 'class' },
  colorSchemes: {
    light: { palette: lightPalette },
    dark: {
      palette: {
        ...lightPalette,
        primary: { main: '#6EE7B7', light: '#A7F3D0', dark: '#34D399', contrastText: '#121212' },
        warning: { main: '#FDBA74', contrastText: '#121212' },
        error: { main: '#FCA5A5', contrastText: '#121212' },
        success: { main: '#86EFAC', contrastText: '#121212' },
        info: { main: '#7DD3FC', contrastText: '#121212' },
        text: { primary: '#E5E7EB', secondary: '#B4B8C0' },
        background: { default: '#000000', paper: '#121212' },
        divider: '#383838',
        appColors: darkColors,
      },
    },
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
    h1: { fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', color: themeColor('#034638') },
    h2: { fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.01em', color: themeColor('#034638') },
    h3: { fontSize: '1.15rem', fontWeight: 600, color: themeColor('#1F2937') },
    h4: { fontSize: '1.0rem', fontWeight: 600, color: themeColor('#1F2937') },
    h5: { fontSize: '0.875rem', fontWeight: 600, color: themeColor('#1F2937') },
    h6: { fontSize: '0.8rem', fontWeight: 600, color: themeColor('#1F2937') },
    subtitle1: { fontSize: '0.85rem', fontWeight: 500, color: themeColor('#53565A') },
    subtitle2: { fontSize: '0.75rem', fontWeight: 500, color: themeColor('#53565A') },
    body1: { fontSize: '0.8125rem', lineHeight: 1.4 },
    body2: { fontSize: '0.75rem', lineHeight: 1.35 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '0.775rem' },
  },
  shape: {
    borderRadius: 6,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => theme.applyStyles('dark', { backgroundImage: 'none' }),
      },
    },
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
        contained: ({ theme }) => ({
          backgroundColor: themeColor('#034638', 'surface'),
          '&:hover': {
            backgroundColor: themeColor('#023329', 'surface'),
          },
          ...theme.applyStyles('dark', { color: themeColor('#FFFFFF') }),
        }),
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
            borderColor: themeColor('#CBD5E1', 'border'),
          },
          '&:hover fieldset': {
            borderColor: themeColor('#034638', 'border'),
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
          border: themeColor('1px solid #E2E8F0', 'border'),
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
          borderColor: themeColor('#F1F5F9', 'border'),
        },
        head: {
          fontWeight: 700,
          backgroundColor: themeColor('#F8FAF9', 'surface'),
          color: themeColor('#034638'),
          borderBottom: themeColor('2px solid #CBD5E1', 'border'),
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
            backgroundColor: themeColor('#F1F7F4 !important', 'surface'),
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
          backgroundColor: themeColor('#034638', 'surface'),
          color: themeColor('#FFFFFF'),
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
          backgroundColor: themeColor('#F8FAF9', 'surface'),
          borderTop: themeColor('1px solid #E2E8F0', 'border'),
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: '0.75rem',
          backgroundColor: themeColor('#1E293B', 'surface'),
          padding: '4px 8px',
        },
      },
    },
  },
});
