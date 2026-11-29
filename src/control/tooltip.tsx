import React from 'react';
import { Tooltip as MuiTooltip, TooltipProps as MuiTooltipProps } from '@mui/material';

export interface ITooltipProps extends MuiTooltipProps {
  // additional props if needed
}

export const Tooltip: React.FC<ITooltipProps> = ({
  children,
  arrow = true,
  placement = 'top',
  ...rest
}) => {
  return (
    <MuiTooltip arrow={arrow} placement={placement} {...rest}>
      {children}
    </MuiTooltip>
  );
};

export default Tooltip;
