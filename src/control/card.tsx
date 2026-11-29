import React from 'react';
import {
  Card as MuiCard,
  CardHeader as MuiCardHeader,
  CardContent as MuiCardContent,
  CardProps as MuiCardProps,
  Typography,
  Box,
} from '@mui/material';

export interface ICardProps extends Omit<MuiCardProps, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  headerBg?: string;
  noPadding?: boolean;
}

export const Card: React.FC<ICardProps> = ({
  title,
  subtitle,
  action,
  headerBg,
  noPadding = false,
  children,
  sx,
  ...rest
}) => {
  return (
    <MuiCard
      sx={{
        border: '1px solid #E2E8F0',
        borderRadius: 2,
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        overflow: 'hidden',
        ...sx,
      }}
      {...rest}
    >
      {(title || action) && (
        <MuiCardHeader
          title={
            typeof title === 'string' ? (
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#034638', fontSize: '0.85rem' }}>
                {title}
              </Typography>
            ) : (
              title
            )
          }
          subheader={
            typeof subtitle === 'string' ? (
              <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.7rem' }}>
                {subtitle}
              </Typography>
            ) : (
              subtitle
            )
          }
          action={action}
          sx={{
            py: 1,
            px: 1.5,
            backgroundColor: headerBg || '#F8FAF9',
            borderBottom: '1px solid #EDF2F7',
          }}
        />
      )}
      <MuiCardContent
        sx={{
          p: noPadding ? 0 : 1.5,
          '&:last-child': { pb: noPadding ? 0 : 1.5 },
        }}
      >
        {children}
      </MuiCardContent>
    </MuiCard>
  );
};

export default Card;
