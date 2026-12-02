import React from 'react';
import {
  TextField as MuiTextField,
  TextFieldProps as MuiTextFieldProps,
  Typography,
  Box,
} from '@mui/material';
import { themeColor } from '../theme/theme';

export interface ITextFieldProps extends Omit<MuiTextFieldProps, 'size'> {
  label?: string;
  size?: 'small' | 'medium';
  requiredMark?: boolean;
}

export const TextField: React.FC<ITextFieldProps> = ({
  label,
  requiredMark,
  size = 'small',
  sx,
  ...rest
}) => {
  return (
    <Box sx={{ width: rest.fullWidth ? '100%' : 'auto' }}>
      {label && (
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mb: 0.25,
            fontWeight: 600,
            color: themeColor('#374151'),
            fontSize: '0.75rem',
          }}
        >
          {label}
          {requiredMark && <span style={{ color: themeColor('#D32F2F'), marginLeft: 2 }}>*</span>}
        </Typography>
      )}
      <MuiTextField
        size={size}
        placeholder={rest.placeholder || (label ? `Enter ${label.toLowerCase()}` : undefined)}
        sx={{
          '& .MuiInputBase-root': {
            fontSize: '0.8125rem',
            backgroundColor: themeColor(rest.disabled ? '#F8FAF9' : '#FFFFFF', 'surface'),
          },
          ...sx,
        }}
        {...rest}
        label="" // hide floating MUI label since we provide compact external caption
      />
    </Box>
  );
};

export default TextField;
