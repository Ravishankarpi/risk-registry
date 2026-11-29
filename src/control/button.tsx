import React from 'react';
import { Button as MuiButton, ButtonProps as MuiButtonProps, CircularProgress } from '@mui/material';

export interface IButtonProps extends MuiButtonProps {
  loading?: boolean;
}

export const Button: React.FC<IButtonProps> = ({
  children,
  loading = false,
  disabled,
  size = 'small',
  variant = 'contained',
  ...rest
}) => {
  return (
    <MuiButton
      size={size}
      variant={variant}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <CircularProgress size={16} color="inherit" sx={{ mr: 1 }} /> : null}
      {children}
    </MuiButton>
  );
};

export default Button;
