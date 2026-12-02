import React, { useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  IconButton,
  Divider,
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import SecurityIcon from '@mui/icons-material/Security';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import PersonOutlineIcon from '@mui/icons-material/Person';
import BuildCircleOutlinedIcon from '@mui/icons-material/BuildCircleOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircle';
import { authService } from '../../services';
import { IUser, UserRole } from '../../models';
import { Button, Chip, Tooltip, Dialog, Dropdown } from '../../control';
import { themeColor } from '../../theme/theme';

export interface ITopRibbonProps {
  currentUser: IUser;
  currentRole: UserRole;
  onResetData: () => void;
  onOpenNotifications?: () => void;
  risksCount: number;
}

export const TopRibbon: React.FC<ITopRibbonProps> = ({
  currentUser,
  currentRole,
  onResetData,
  onOpenNotifications,
  risksCount,
}) => {
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const { mode, setMode } = useColorScheme();
  const users = authService.getUsers();

  const handleUserSelect = (selectedUserId: string) => {
    const user = users.find((u) => u.id === selectedUserId);
    if (user) {
      authService.setCurrentUser(user);
    }
  };

  const handleRoleSelect = (role: string) => {
    authService.setViewRole(role as UserRole);
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return <SecurityIcon sx={{ fontSize: 16, color: themeColor('#FFFFFF') }} />;
      case 'risk_owner':
        return <SupervisorAccountIcon sx={{ fontSize: 16, color: themeColor('#FFFFFF') }} />;
      case 'secondary_owner':
        return <PersonOutlineIcon sx={{ fontSize: 16, color: themeColor('#FFFFFF') }} />;
      case 'action_owner':
        return <BuildCircleOutlinedIcon sx={{ fontSize: 16, color: themeColor('#FFFFFF') }} />;
    }
  };

  const roleLabelMap: Record<UserRole, string> = {
    admin: 'ITGS Administrator',
    risk_owner: 'Risk Owner',
    secondary_owner: 'Secondary Risk Owner',
    action_owner: 'Action Owner',
  };

  const roleColorMap: Record<UserRole, string> = {
    admin: '#8A1538', // Qatar Adham maroon for Admin
    risk_owner: '#0288D1',
    secondary_owner: '#7B1FA2',
    action_owner: '#ED6C02',
  };

  return (
    <Box
      sx={{
        minHeight: 50,
        flexShrink: 0,
        backgroundColor: themeColor('#FFFFFF', 'surface'), // Clean White ribbon
        color: themeColor('#1E293B'),
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
        px: { xs: 1, md: 1.5 },
        py: { xs: 1, md: 0 },
        borderBottom: themeColor('1px solid #E2E8F0', 'border'),
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        zIndex: 1100,
        position: 'relative',
      }}
    >
      {/* Brand & Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
        {/* Sidra Tree Icon Representation */}
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            backgroundColor: themeColor('#034638', 'surface'), // QF Sidra Green circle
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 1px 3px rgba(3,70,56,0.25)',
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: '0.85rem',
              color: themeColor('#FFFFFF'),
              letterSpacing: '-0.5px',
            }}
          >
            QF
          </Typography>
        </Box>

        <Box>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 700,
              fontSize: '0.875rem',
              color: themeColor('#034638'), // QF Sidra Green
              letterSpacing: 0.1,
              lineHeight: 1.15,
            }}
          >
            QFIT Risk Register Management
          </Typography>
          <Typography
            variant="caption"
            sx={{
              display: { xs: 'none', sm: 'block' },
              fontSize: '0.675rem',
              color: themeColor('#53565A'), // QF Cool Gray 11
              lineHeight: 1,
            }}
          >
            Qatar Foundation Information Technology
          </Typography>
        </Box>
      </Box>

      {/* Right Controls: "View As" Persona Switcher & Actions */}
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, width: { xs: '100%', md: 'auto' } }}>
        {/* Role & Persona Selector Box */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
            alignItems: 'center',
            gap: 0.75,
            flexGrow: { xs: 1, md: 0 },
            backgroundColor: themeColor('#F8FAF9', 'surface'),
            borderRadius: 1.5,
            p: '3px 8px',
            border: themeColor('1px solid #E2E8F0', 'border'),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: { xs: 'none', sm: 'block' },
              fontSize: '0.72rem',
              fontWeight: 700,
              color: themeColor('#034638'),
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            View As:
          </Typography>

          {/* Quick Role Dropdown */}
          <Box sx={{ width: { xs: '100%', sm: 145 }, flexGrow: { xs: 1, sm: 0 } }}>
            <Dropdown
              value={currentRole}
              onChange={handleRoleSelect}
              options={[
                { value: 'admin', label: '👑 Admin (ITGS)' },
                { value: 'risk_owner', label: '👤 Risk Owner' },
                { value: 'secondary_owner', label: '👥 Secondary Owner' },
                { value: 'action_owner', label: '🛠️ Action Owner' },
              ]}
              size="small"
            />
          </Box>

          {/* User Persona Dropdown */}
          <Box sx={{ width: { xs: '100%', sm: 235 }, flexGrow: { xs: 1, sm: 0 } }}>
            <Dropdown
              value={currentUser.id}
              onChange={handleUserSelect}
              options={users.map((u) => ({
                value: u.id,
                label: `${u.displayName} [${roleLabelMap[u.defaultRole]}]`,
              }))}
              size="small"
            />
          </Box>

          {/* Active Role Chip */}
          <Chip
            icon={getRoleIcon(currentRole)}
            label={roleLabelMap[currentRole]}
            customBg={themeColor(roleColorMap[currentRole], 'surface')}
            customColor={themeColor("#FFFFFF")}
            size="small"
            sx={{ height: 22, fontSize: '0.7rem', fontWeight: 700, display: { xs: 'none', sm: 'inline-flex' } }}
          />
        </Box>

        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' }, borderColor: themeColor('#E2E8F0', 'border'), my: 0.75 }} />

        {/* User Identity Avatar */}
        <Tooltip title={`${currentUser.displayName} • ${currentUser.jobTitle} (${currentUser.department})`}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, cursor: 'pointer' }}>
            <Avatar
              sx={{
                width: 28,
                height: 28,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: themeColor('#8A1538', 'surface'),
                color: themeColor('#F8FAF9'),
                border: themeColor('1.5px solid #E2E8F0', 'border'),
              }}
            >
              {currentUser.avatar || currentUser.displayName.slice(0, 2).toUpperCase()}
            </Avatar>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600, color: themeColor('#1E293B'), lineHeight: 1.1 }}>
                {currentUser.displayName}
              </Typography>
              <Typography variant="caption" sx={{ fontSize: '0.65rem', color: themeColor('#64748B'), lineHeight: 1 }}>
                {risksCount} {risksCount === 1 ? 'Risk' : 'Risks'} in View
              </Typography>
            </Box>
          </Box>
        </Tooltip>

        {/* Notification Bell */}
        {onOpenNotifications && (
          <Tooltip title="View Target Date Reminders & Alerts">
            <IconButton
              size="small"
              onClick={onOpenNotifications}
              sx={{
                color: themeColor('#034638'),
                backgroundColor: themeColor('#F1F5F9', 'surface'),
                p: 0.6,
                '&:hover': { backgroundColor: themeColor('#E2E8F0', 'surface') },
              }}
            >
              <NotificationsActiveOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}

        <Tooltip title={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          <IconButton
            size="small"
            aria-label={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
            sx={{
              color: themeColor('#034638'),
              backgroundColor: themeColor('#F1F5F9', 'surface'),
              p: 0.6,
              '&:hover': { backgroundColor: themeColor('#E2E8F0', 'surface') },
            }}
          >
            {mode === 'dark' ? <LightModeOutlinedIcon sx={{ fontSize: 18 }} /> : <DarkModeOutlinedIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        </Tooltip>

        {/* Reset Demo Data Button */}
        <Tooltip title="Reset all changes back to initial Excel sample data">
          <Button
            size="small"
            variant="outlined"
            aria-label="Reset Demo Data"
            onClick={() => setResetDialogOpen(true)}
            startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
            sx={{
              color: themeColor('#034638'),
              borderColor: themeColor('#CBD5E1', 'border'),
              backgroundColor: themeColor('#FFFFFF', 'surface'),
              fontSize: '0.72rem',
              py: 0.3,
              px: { xs: 0.75, sm: 1 },
              minWidth: { xs: 0, sm: 64 },
              '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 } },
              '&:hover': {
                borderColor: themeColor('#034638', 'border'),
                backgroundColor: themeColor('#F1F7F4', 'surface'),
                color: themeColor('#034638'),
              },
            }}
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Reset Demo Data</Box>
          </Button>
        </Tooltip>
      </Box>

      {/* Confirmation Dialog for Reset */}
      <Dialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        title="Reset Demo Data to Initial State"
        subtitle="Qatar Foundation Risk Register Prototype"
        maxWidth="xs"
        actions={
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', width: '100%' }}>
            <Button variant="outlined" onClick={() => setResetDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                onResetData();
                setResetDialogOpen(false);
              }}
            >
              Reset Data
            </Button>
          </Box>
        }
      >
        <Typography variant="body2" sx={{ color: themeColor('#374151') }}>
          Are you sure you want to restore the risk register and configurations back to the initial sample data from the
          Excel sheet? Any test risks, comments, or master modifications you made will be refreshed.
        </Typography>
      </Dialog>
    </Box>
  );
};

export default TopRibbon;
