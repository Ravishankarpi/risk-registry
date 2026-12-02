import React from 'react';
import {
  Dialog as MuiDialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  DialogProps as MuiDialogProps,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { themeColor } from '../theme/theme';

export interface IDialogProps extends Omit<MuiDialogProps, 'title'> {
  title: React.ReactNode;
  subtitle?: string;
  open: boolean;
  onClose: () => void;
  actions?: React.ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
}

export const Dialog: React.FC<IDialogProps> = ({
  title,
  subtitle,
  open,
  onClose,
  actions,
  children,
  maxWidth = 'md',
  fullWidth = true,
  ...rest
}) => {
  return (
    <MuiDialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 2,
            border: themeColor('1px solid #E2E8F0', 'border'),
            overflow: 'hidden',
          },
        },
      }}
      {...rest}
    >
      <DialogTitle
        sx={{
          m: 0,
          p: '8px 14px',
          backgroundColor: themeColor('#034638', 'surface'),
          color: themeColor('#FFFFFF'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: themeColor('#FFFFFF'), lineHeight: 1.2 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.7rem' }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <IconButton
          aria-label="close"
          onClick={onClose}
          onMouseDown={(e) => e.preventDefault()}
          size="small"
          sx={{
            color: themeColor('#FFFFFF'),
            p: 0.5,
            '&:hover': { backgroundColor: 'rgba(255,255,255,0.15)' },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 2 }}>
        {children}
      </DialogContent>
      {actions && <DialogActions sx={{ p: '8px 16px', backgroundColor: themeColor('#F8FAF9', 'surface') }}>{actions}</DialogActions>}
    </MuiDialog>
  );
};

export default Dialog;
