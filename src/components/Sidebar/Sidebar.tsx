import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircle';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import MenuIcon from '@mui/icons-material/Menu';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { UserRole } from '../../models';
import { Tooltip, Chip } from '../../control';
import { themeColor } from '../../theme/theme';

export type NavigationView =
  | 'dashboard'
  | 'register'
  | 'new_risk'
  | 'admin_masters'
  | 'admin_config'
  | 'target_date_history';

export interface ISidebarProps {
  currentView: NavigationView;
  onSelectView: (view: NavigationView) => void;
  open: boolean;
  onToggle: () => void;
  currentRole: UserRole;
  risksCount: number;
}

export const Sidebar: React.FC<ISidebarProps> = ({
  currentView,
  onSelectView,
  open,
  onToggle,
  currentRole,
  risksCount,
}) => {
  const isAdmin = currentRole === 'admin';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleSelect = (view: NavigationView) => {
    onSelectView(view);
    if (isMobile && open) onToggle();
  };
  interface INavItem {
    id: NavigationView;
    title: string;
    icon: React.ReactNode;
    adminOnly?: boolean;
    badge?: React.ReactNode;
  }

  const navItems: INavItem[] = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: <DashboardOutlinedIcon sx={{ fontSize: 20 }} />,
    },
    {
      id: 'register',
      title: 'Risk Register',
      icon: <TableChartOutlinedIcon sx={{ fontSize: 20 }} />,
      badge: (
        <Chip
          label={risksCount}
          size="small"
          customBg={themeColor("#E8F5E9", 'surface')}
          customColor={themeColor("#034638")}
          sx={{ height: 18, fontSize: '0.65rem', minWidth: 22, px: 0.5 }}
        />
      ),
    },
    {
      id: 'new_risk',
      title: 'New Risk',
      icon: <AddCircleOutlineIcon sx={{ fontSize: 20, color: themeColor(isAdmin ? '#034638' : '#9CA3AF') }} />,
      adminOnly: true,
    },
    {
      id: 'admin_masters',
      title: 'Master Data',
      icon: <TuneOutlinedIcon sx={{ fontSize: 20 }} />,
      adminOnly: true,
    },
    {
      id: 'target_date_history',
      title: 'Target Date History',
      icon: <HistoryOutlinedIcon sx={{ fontSize: 20 }} />,
      adminOnly: true,
      badge: (
        <Chip
          label="Admin Only"
          size="small"
          customBg={themeColor("#FCE4EC", 'surface')}
          customColor={themeColor("#8A1538")}
          sx={{ height: 16, fontSize: '0.6rem' }}
        />
      ),
    },
  ];

  const sidebarWidth = open ? 210 : 56;
  const isOverlay = isMobile && open;

  return (
    <>
      {isOverlay && (
        <Box
          onClick={onToggle}
          sx={{ position: 'absolute', inset: 0, zIndex: 999, backgroundColor: 'rgba(15,23,42,0.35)' }}
        />
      )}
    <Box
      sx={{
        width: sidebarWidth,
        minWidth: sidebarWidth,
        maxWidth: sidebarWidth,
        backgroundColor: themeColor('#FFFFFF', 'surface'),
        borderRight: themeColor('1px solid #E2E8F0', 'border'),
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        overflowX: 'hidden',
        overflowY: 'auto',
        userSelect: 'none',
        zIndex: 1000,
        ...(isOverlay && {
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          boxShadow: '4px 0 16px rgba(15,23,42,0.18)',
        }),
      }}
    >
      {/* Sidebar Header with Toggle */}
      <Box
        sx={{
          height: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'space-between' : 'center',
          px: open ? 1.5 : 1,
          borderBottom: themeColor('1px solid #EDF2F7', 'border'),
        }}
      >
        {open && (
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: themeColor('#034638'),
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              fontSize: '0.72rem',
            }}
          >
            Navigation
          </Typography>
        )}
        <Tooltip title={open ? 'Collapse Menu' : 'Expand Menu'} placement="right">
          <IconButton
            size="small"
            onClick={onToggle}
            sx={{
              color: themeColor('#53565A'),
              p: 0.5,
              '&:hover': { backgroundColor: themeColor('#F1F5F9', 'surface'), color: themeColor('#034638') },
            }}
          >
            {open ? <MenuOpenIcon sx={{ fontSize: 20 }} /> : <MenuIcon sx={{ fontSize: 20 }} />}
          </IconButton>
        </Tooltip>
      </Box>

      {/* Navigation Links */}
      <List sx={{ py: 0.75, px: 0.75 }}>
        {navItems.map((item) => {
          const isSelected = currentView === item.id;
          const isDisabled = item.adminOnly && !isAdmin;

          const buttonContent = (
            <ListItemButton
              disabled={isDisabled}
              onClick={() => !isDisabled && handleSelect(item.id)}
              sx={{
                minHeight: 38,
                borderRadius: 1.5,
                px: open ? 1.25 : 1,
                py: 0.5,
                mb: 0.5,
                justifyContent: open ? 'initial' : 'center',
                backgroundColor: themeColor(isSelected ? '#E8F5E9' : 'transparent', 'surface'),
                color: themeColor(isSelected ? '#034638' : isDisabled ? '#9CA3AF' : '#334155'),
                borderLeft: themeColor(isSelected ? '3px solid #034638' : '3px solid transparent', 'border'),
                '&:hover': {
                  backgroundColor: themeColor(isSelected ? '#E8F5E9' : '#F8FAF9', 'surface'),
                  color: themeColor(isSelected ? '#034638' : '#1E293B'),
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: open ? 32 : 'auto',
                  color: themeColor(isSelected ? '#034638' : isDisabled ? '#9CA3AF' : '#64748B'),
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </ListItemIcon>

              {open && (
                <>
                  <ListItemText
                    sx={{ flex: 1, minWidth: 0, mr: 0.5 }}
                    primary={
                      <Typography
                        sx={{
                          fontSize: '0.785rem',
                          fontWeight: isSelected ? 700 : 500,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.title}
                      </Typography>
                    }
                  />
                  {isDisabled ? (
                    <Tooltip title="Admin role required" placement="left">
                      <LockOutlinedIcon sx={{ fontSize: 14, color: themeColor('#9CA3AF'), ml: 0.5, flexShrink: 0 }} />
                    </Tooltip>
                  ) : (
                    <Box sx={{ flexShrink: 0, display: 'flex' }}>{item.badge}</Box>
                  )}
                </>
              )}
            </ListItemButton>
          );

          return (
            <ListItem key={item.id} disablePadding sx={{ display: 'block' }}>
              {!open ? (
                <Tooltip
                  title={isDisabled ? `${item.title} (Admin Only)` : item.title}
                  placement="right"
                  arrow
                >
                  <Box>{buttonContent}</Box>
                </Tooltip>
              ) : (
                buttonContent
              )}
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      {/* Footer / Role Indicator */}
      {open && (
        <Box sx={{ p: 1.5, borderTop: themeColor('1px solid #EDF2F7', 'border'), backgroundColor: themeColor('#F8FAF9', 'surface') }}>
          <Typography variant="caption" sx={{ fontSize: '0.675rem', color: themeColor('#64748B'), display: 'block', mb: 0.25 }}>
            Access Level:
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: themeColor(isAdmin ? '#2E7D32' : '#0288D1'),
              }}
            />
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.72rem', color: themeColor('#034638') }}>
              {isAdmin ? 'Full ITGS Admin' : 'Assigned User View'}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
    </>
  );
};

export default Sidebar;
