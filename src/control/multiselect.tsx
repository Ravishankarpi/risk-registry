import React from 'react';
import {
  FormControl,
  Select as MuiSelect,
  MenuItem,
  Typography,
  Box,
  Chip,
  Checkbox,
  ListItemText,
  SelectChangeEvent,
  OutlinedInput,
} from '@mui/material';
import { themeColor } from '../theme/theme';

export interface IMultiSelectProps {
  label?: string;
  value: string[];
  onChange: (values: string[]) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  error?: boolean;
}

export const MultiSelect: React.FC<IMultiSelectProps> = ({
  label,
  value = [],
  onChange,
  options,
  placeholder = 'Select one or more...',
  required = false,
  disabled = false,
  fullWidth = true,
  error = false,
}) => {
  const safeValue: string[] = Array.isArray(value)
    ? value
    : typeof value === 'string' && value
    ? (value as string).split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const handleChange = (event: SelectChangeEvent<string[]>) => {
    const val = event.target.value;
    const arrayVal = Array.isArray(val)
      ? val
      : typeof val === 'string'
      ? (val as string).split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    onChange(arrayVal);
  };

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
      <FormControl fullWidth={fullWidth} size="small" error={error} disabled={disabled}>
        <MuiSelect
          multiple
          value={safeValue}
          onChange={handleChange}
          input={<OutlinedInput />}
          displayEmpty
          renderValue={(selected) => {
            const list = Array.isArray(selected) ? selected : [];
            if (list.length === 0) {
              return <em style={{ color: themeColor('#9CA3AF'), fontSize: '0.8rem' }}>{placeholder}</em>;
            }
            return (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {list.map((val) => (
                  <Chip
                    key={val}
                    label={val}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.7rem',
                      backgroundColor: themeColor('#E8F5E9', 'surface'),
                      color: themeColor('#034638'),
                      fontWeight: 600,
                    }}
                  />
                ))}
              </Box>
            );
          }}
          sx={{
            fontSize: '0.8125rem',
            backgroundColor: themeColor(disabled ? '#F8FAF9' : '#FFFFFF', 'surface'),
          }}
        >
          {options.map((opt) => {
            const isChecked = safeValue.includes(opt);
            return (
              <MenuItem key={opt} value={opt} sx={{ py: 0.25, px: 1, fontSize: '0.8rem' }}>
                <Checkbox checked={isChecked} size="small" sx={{ p: 0.5 }} />
                <ListItemText primary={<span style={{ fontSize: '0.8rem' }}>{opt}</span>} />
              </MenuItem>
            );
          })}
        </MuiSelect>
      </FormControl>
    </Box>
  );
};

export default MultiSelect;
