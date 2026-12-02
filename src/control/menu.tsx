import React from 'react';
import {
  Menu as MuiMenu,
  MenuItem as MuiMenuItem,
  MenuProps as MuiMenuProps,
  MenuItemProps as MuiMenuItemProps,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { themeColor } from '../theme/theme';

export interface IMenuItemOption {
  key: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  divider?: boolean;
  color?: string;
}

export interface IMenuProps extends Omit<MuiMenuProps, 'open'> {
  anchorEl: null | HTMLElement;
  open?: boolean;
  onClose: () => void;
  options?: IMenuItemOption[];
  children?: React.ReactNode;
}

export const Menu: React.FC<IMenuProps> = ({
  anchorEl,
  open,
  onClose,
  options,
  children,
  ...rest
}) => {
  const isOpen = open !== undefined ? open : Boolean(anchorEl);

  return (
    <MuiMenu
      anchorEl={anchorEl}
      open={isOpen}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            minWidth: 160,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: themeColor('1px solid #E2E8F0', 'border'),
            py: 0.5,
          },
        },
      }}
      {...rest}
    >
      {options
        ? options.map((opt) => (
            <MuiMenuItem
              key={opt.key}
              onClick={() => {
                opt.onClick();
                onClose();
              }}
              disabled={opt.disabled}
              divider={opt.divider}
              sx={{
                py: 0.5,
                px: 1.5,
                fontSize: '0.8rem',
                color: themeColor(opt.color || 'inherit'),
              }}
            >
              {opt.icon && <ListItemIcon sx={{ minWidth: 28, color: themeColor(opt.color || 'inherit') }}>{opt.icon}</ListItemIcon>}
              <ListItemText primary={<span style={{ fontSize: '0.8rem' }}>{opt.label}</span>} />
            </MuiMenuItem>
          ))
        : children}
    </MuiMenu>
  );
};

export const MenuItem: React.FC<MuiMenuItemProps> = ({ children, sx, ...rest }) => (
  <MuiMenuItem sx={{ py: 0.5, px: 1.5, fontSize: '0.8rem', ...sx }} {...rest}>
    {children}
  </MuiMenuItem>
);

export default Menu;
