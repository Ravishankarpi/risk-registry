import React from 'react';
import {
  FormControl,
  Select as MuiSelect,
  MenuItem,
  Typography,
  Box,
  SelectChangeEvent,
  FormHelperText,
} from '@mui/material';
import { themeColor } from '../theme/theme';

export interface IDropdownOption {
  value: string;
  label: string;
  color?: string;
}

export interface IDropdownProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: (string | IDropdownOption)[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  error?: boolean;
  helperText?: string;
  size?: 'small' | 'medium';
}

export const Dropdown: React.FC<IDropdownProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  required = false,
  disabled = false,
  fullWidth = true,
  error = false,
  helperText,
  size = 'small',
}) => {
  const handleChange = (e: SelectChangeEvent<unknown>) => {
    onChange(e.target.value as string);
  };

  const normalizedOptions: IDropdownOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  return (
    <Box sx={{ width: fullWidth ? '100%' : 'auto' }}>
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
          {required && <span style={{ color: themeColor('#D32F2F'), marginLeft: 2 }}>*</span>}
        </Typography>
      )}
      <FormControl fullWidth={fullWidth} size={size} error={error} disabled={disabled}>
        <MuiSelect
          value={value || ''}
          displayEmpty
          onChange={handleChange}
          sx={{
            fontSize: '0.8125rem',
            backgroundColor: themeColor(disabled ? '#F8FAF9' : '#FFFFFF', 'surface'),
          }}
        >
          {placeholder && !normalizedOptions.some((o) => o.value === '') && (
            <MenuItem value="" disabled sx={{ fontSize: '0.8rem', color: themeColor('#9CA3AF') }}>
              <em>{placeholder}</em>
            </MenuItem>
          )}
          {normalizedOptions.map((opt) => (
            <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: '0.8rem' }}>
              {opt.color ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: themeColor(opt.color),
                    }}
                  />
                  <span>{opt.label}</span>
                </Box>
              ) : (
                opt.label
              )}
            </MenuItem>
          ))}
        </MuiSelect>
        {helperText && <FormHelperText sx={{ fontSize: '0.7rem' }}>{helperText}</FormHelperText>}
      </FormControl>
    </Box>
  );
};

export default Dropdown;
