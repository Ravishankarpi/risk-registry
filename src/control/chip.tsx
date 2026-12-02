import React from 'react';
import { Chip as MuiChip, ChipProps as MuiChipProps } from '@mui/material';
import { RiskRatingType, RiskStatusType } from '../models';
import { themeColor } from '../theme/theme';

export interface IChipProps extends Omit<MuiChipProps, 'color'> {
  rating?: RiskRatingType;
  status?: RiskStatusType;
  customColor?: string;
  customBg?: string;
}

export const Chip: React.FC<IChipProps> = ({
  rating,
  status,
  customColor,
  customBg,
  label,
  size = 'small',
  sx,
  ...rest
}) => {
  let bg = '#F1F5F9';
  let color = '#334155';
  let border = '1px solid transparent';

  if (rating) {
    switch (rating) {
      case 'Critical':
        bg = '#111827';
        color = '#FFFFFF';
        border = '1px solid #000000';
        break;
      case 'High':
        bg = '#FEE2E2';
        color = '#B91C1C';
        border = '1px solid #FCA5A5';
        break;
      case 'Medium':
        bg = '#FEF3C7';
        color = '#B45309';
        border = '1px solid #FCD34D';
        break;
      case 'Low':
        bg = '#DCFCE7';
        color = '#15803D';
        border = '1px solid #86EFAC';
        break;
    }
  } else if (status) {
    switch (status) {
      case 'In Progress':
        bg = '#E0F2FE';
        color = '#0369A1';
        border = '1px solid #BAE6FD';
        break;
      case 'Accepted':
        bg = '#EDE9FE';
        color = '#6D28D9';
        border = '1px solid #DDD6FE';
        break;
      case 'Closed':
        bg = '#F1F5F9';
        color = '#475569';
        border = '1px solid #CBD5E1';
        break;
      case 'Transferred':
        bg = '#FCE7F3';
        color = '#9D174D';
        border = '1px solid #FBCFE8';
        break;
    }
  } else if (customBg && customColor) {
    bg = customBg;
    color = customColor;
  }

  return (
    <MuiChip
      size={size}
      label={label || rating || status}
      sx={{
        backgroundColor: themeColor(bg, 'surface'),
        color: themeColor(color),
        border: themeColor(border, 'border'),
        fontWeight: 600,
        fontSize: '0.72rem',
        height: 22,
        ...sx,
      }}
      {...rest}
    />
  );
};

export default Chip;
