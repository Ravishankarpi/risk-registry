import React from 'react';
import { Tabs as MuiTabs, Tab as MuiTab, TabsProps as MuiTabsProps, TabProps as MuiTabProps, Box } from '@mui/material';
import { themeColor } from '../theme/theme';

export interface ITabItem {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactElement;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface ITabsProps extends Omit<MuiTabsProps, 'onChange'> {
  activeTab: string;
  onChange: (tabKey: string) => void;
  tabs: ITabItem[];
}

export const Tabs: React.FC<ITabsProps> = ({
  activeTab,
  onChange,
  tabs,
  sx,
  ...rest
}) => {
  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '100%' }}>
      <MuiTabs
        value={activeTab}
        onChange={(_, val) => onChange(val)}
        sx={{
          minHeight: 36,
          '& .MuiTabs-indicator': {
            backgroundColor: themeColor('#034638'),
            height: 2.5,
          },
          ...sx,
        }}
        {...rest}
      >
        {tabs.map((tab) => (
          <MuiTab
            key={tab.key}
            value={tab.key}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <span>{tab.label}</span>
                {tab.badge}
              </Box>
            }
            icon={tab.icon}
            iconPosition="start"
            disabled={tab.disabled}
            sx={{
              minHeight: 36,
              py: 0.5,
              px: 1.5,
              fontSize: '0.8rem',
              fontWeight: 600,
              textTransform: 'none',
              color: themeColor('#64748B'),
              '&.Mui-selected': {
                color: themeColor('#034638'),
              },
            }}
          />
        ))}
      </MuiTabs>
    </Box>
  );
};

export const Tab = MuiTab;
export default Tabs;
