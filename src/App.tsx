import React, { useState, useEffect, useCallback } from 'react';
import { ThemeProvider, CssBaseline, Box, Typography } from '@mui/material';
import { qfTheme, themeColor } from './theme/theme';
import { IUser, UserRole, IRiskItem, IMasterData } from './models';
import {
  authService,
  RiskService,
  MasterDataService,
  StorageService,
} from './services';
import { TopRibbon } from './components/TopRibbon/TopRibbon';
import { Sidebar, NavigationView } from './components/Sidebar/Sidebar';
import { DashboardView } from './components/Dashboard/DashboardView';
import { RiskGridView } from './components/RiskRegister/RiskGridView';
import { RiskFormDialog } from './components/RiskForm/RiskFormDialog';
import { MasterDataView } from './components/Admin/MasterDataView';
import { TargetDateAuditView } from './components/Admin/TargetDateAuditView';
import { Dialog, Button, Chip, richTextToPlainText } from './control';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<IUser>(authService.getCurrentUser());
  const [currentRole, setCurrentRole] = useState<UserRole>(authService.getCurrentRole());
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => !window.matchMedia('(max-width: 899.95px)').matches);
  const [currentView, setCurrentView] = useState<NavigationView>('dashboard');

  const [risks, setRisks] = useState<IRiskItem[]>([]);
  const [masterData, setMasterData] = useState<IMasterData>(MasterDataService.getMasterData());

  // Form Modal state
  const [selectedRisk, setSelectedRisk] = useState<IRiskItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [riskFormInitialTab, setRiskFormInitialTab] = useState<'core' | 'comments'>('core');

  // Notification Alerts Dialog
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);

  // Load risks based on active user and role
  const refreshRisks = useCallback(() => {
    const list = RiskService.getRisks(currentUser, currentRole);
    setRisks(list);
  }, [currentUser, currentRole]);

  const refreshMasterData = useCallback(() => {
    setMasterData(MasterDataService.getMasterData());
  }, []);

  // Subscribe to auth persona changes
  useEffect(() => {
    const unsubscribe = authService.subscribe((newUser, newRole) => {
      setCurrentUser(newUser);
      setCurrentRole(newRole);
      // If current view is admin only and new role is not admin, go back to dashboard
      if (
        (currentView === 'admin_masters' ||
          currentView === 'admin_config' ||
          currentView === 'target_date_history' ||
          currentView === 'new_risk') &&
        newRole !== 'admin'
      ) {
        setCurrentView('dashboard');
      }
    });

    return () => unsubscribe();
  }, [currentView]);

  useEffect(() => {
    refreshRisks();
  }, [refreshRisks]);

  // Handle View Selection
  const handleSelectView = (view: NavigationView) => {
    if (view === 'new_risk') {
      setSelectedRisk(null);
      setRiskFormInitialTab('core');
      setIsFormOpen(true);
    } else {
      setCurrentView(view);
    }
  };

  // Open existing risk in form dialog
  const handleOpenRisk = (risk: IRiskItem, initialTab: 'core' | 'comments' = 'core') => {
    setSelectedRisk(risk);
    setRiskFormInitialTab(initialTab);
    setIsFormOpen(true);
  };

  // Create new risk from register
  const handleCreateRisk = () => {
    setSelectedRisk(null);
    setRiskFormInitialTab('core');
    setIsFormOpen(true);
  };

  // Delete risk
  const handleDeleteRisk = (riskId: string) => {
    RiskService.deleteRisk(riskId, currentRole);
    refreshRisks();
  };

  // Reset Demo Data
  const handleResetData = () => {
    StorageService.resetAllData();
    refreshRisks();
    refreshMasterData();
  };

  const overdueOrSoonRisks = risks.filter((r) => {
    if (r.status === 'Closed' || !r.targetDate) return false;
    const d = new Date(r.targetDate);
    const thirtyDays = new Date();
    thirtyDays.setDate(new Date().getDate() + 30);
    return !isNaN(d.getTime()) && d <= thirtyDays;
  });

  return (
    <ThemeProvider theme={qfTheme} defaultMode="light" modeStorageKey="qf_theme_mode_v1" disableTransitionOnChange>
      <CssBaseline enableColorScheme />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
        {/* Top Ribbon with Role Switcher & Branding */}
        <TopRibbon
          currentUser={currentUser}
          currentRole={currentRole}
          onResetData={handleResetData}
          onOpenNotifications={() => setNotificationModalOpen(true)}
          risksCount={risks.length}
        />

        {/* Main Content Area: Sidebar + Screen */}
        <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
          {/* Collapsible Left Navigation Rail */}
          <Sidebar
            currentView={currentView}
            onSelectView={handleSelectView}
            open={sidebarOpen}
            onToggle={() => setSidebarOpen((prev) => !prev)}
            currentRole={currentRole}
            risksCount={risks.length}
          />

          {/* Active Screen View */}
          <Box
            component="main"
            sx={{
              flexGrow: 1,
              minWidth: 0,
              height: '100%',
              overflow: 'hidden',
              backgroundColor: themeColor('#F8FAF9', 'surface'),
            }}
          >
            {currentView === 'dashboard' && (
              <DashboardView
                risks={risks}
                currentUser={currentUser}
                currentRole={currentRole}
                onOpenRisk={handleOpenRisk}
                onNavigateToRegister={() => setCurrentView('register')}
              />
            )}

            {currentView === 'register' && (
              <RiskGridView
                risks={risks}
                currentUser={currentUser}
                currentRole={currentRole}
                masterData={masterData}
                onOpenRisk={handleOpenRisk}
                onOpenUpdates={(risk) => handleOpenRisk(risk, 'comments')}
                onCreateRisk={handleCreateRisk}
                onDeleteRisk={handleDeleteRisk}
              />
            )}

            {currentView === 'admin_masters' && currentRole === 'admin' && (
              <MasterDataView
                masterData={masterData}
                onRefresh={() => {
                  refreshMasterData();
                  refreshRisks();
                }}
                initialTab="dropdowns"
              />
            )}

            {currentView === 'admin_config' && currentRole === 'admin' && (
              <MasterDataView
                masterData={masterData}
                onRefresh={() => {
                  refreshMasterData();
                  refreshRisks();
                }}
                initialTab="reminders"
              />
            )}

            {currentView === 'target_date_history' && currentRole === 'admin' && (
              <TargetDateAuditView risks={StorageService.getRisks()} onOpenRisk={handleOpenRisk} />
            )}
          </Box>
        </Box>

        {/* Comprehensive Risk Form Dialog (Create / Edit / View) */}
        <RiskFormDialog
          open={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          riskItem={selectedRisk}
          initialTab={riskFormInitialTab}
          currentUser={currentUser}
          currentRole={currentRole}
          masterData={masterData}
          onSaveSuccess={() => {
            refreshRisks();
          }}
        />

        {/* Target Date Reminders & Alerts Notification Dialog */}
        <Dialog
          open={notificationModalOpen}
          onClose={() => setNotificationModalOpen(false)}
          title="Target Date Reminders & Alerts"
          subtitle="Approaching deadlines & scheduled notifications"
          maxWidth="sm"
          actions={
            <Button variant="contained" onClick={() => setNotificationModalOpen(false)} sx={{ backgroundColor: themeColor('#034638', 'surface') }}>
              Acknowledge
            </Button>
          }
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="body2" sx={{ color: themeColor('#475569'), mb: 0.5 }}>
              The following risks in your current view have target completion dates within 30 days or require attention:
            </Typography>

            {overdueOrSoonRisks.length === 0 ? (
              <Typography variant="caption" sx={{ color: themeColor('#15803D'), fontStyle: 'italic', py: 1 }}>
                All assigned risks are on track with no upcoming deadline alerts.
              </Typography>
            ) : (
              overdueOrSoonRisks.map((r) => (
                <Box
                  key={r.id}
                  onClick={() => {
                    setNotificationModalOpen(false);
                    handleOpenRisk(r);
                  }}
                  sx={{
                    p: 1,
                    border: themeColor('1px solid #CBD5E1', 'border'),
                    borderRadius: 1.5,
                    backgroundColor: themeColor('#FFFFFF', 'surface'),
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: themeColor('#F1F7F4', 'surface') },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: themeColor('#034638'), fontSize: '0.785rem' }}>
                        {r.riskId}
                      </Typography>
                      <Chip rating={r.riskRating} size="small" />
                      <Chip status={r.status} size="small" />
                    </Box>
                    <Typography variant="caption" sx={{ color: themeColor('#1E293B'), display: 'block', mt: 0.25 }} noWrap>
                      {richTextToPlainText(r.riskDescription || r.controlGap || '')}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: themeColor('#8A1538'), fontSize: '0.75rem', display: 'block' }}>
                      Due: {r.targetDate}
                    </Typography>
                    <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.675rem' }}>
                      Owner: {r.riskOwner}
                    </Typography>
                  </Box>
                </Box>
              ))
            )}
          </Box>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
};

export default App;
