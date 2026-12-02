import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Alert,
  Switch,
  FormControlLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { IMasterData, IReminderConfig } from '../../models';
import { MasterDataService, ConfigService } from '../../services';
import { Button, TextField, Tabs, Chip, Dropdown, Card, RichText } from '../../control';
import { themeColor } from '../../theme/theme';

export interface IMasterDataViewProps {
  masterData: IMasterData;
  onRefresh: () => void;
  initialTab?: 'dropdowns' | 'reminders' | 'configurations';
}

type DropdownMasterKey =
  | 'sources'
  | 'categories'
  | 'departments'
  | 'associatedThreats'
  | 'likelihoods'
  | 'impacts'
  | 'actionRequired'
  | 'riskStatuses';

export const MasterDataView: React.FC<IMasterDataViewProps> = ({
  masterData,
  onRefresh,
  initialTab = 'dropdowns',
}) => {
  // Main Top-Level Tabs: Dropdown Masters | Reminder Settings | Configurations
  const [mainTab, setMainTab] = useState<'dropdowns' | 'reminders' | 'configurations'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setMainTab(initialTab);
    }
  }, [initialTab]);

  // ----------------------------------------------------------------------
  // TAB 1: DROPDOWN MASTERS STATE & HANDLERS
  // ----------------------------------------------------------------------
  const [activeDropdownKey, setActiveDropdownKey] = useState<DropdownMasterKey>('sources');
  const [newOptionValue, setNewOptionValue] = useState('');
  const [editingOldValue, setEditingOldValue] = useState<string | null>(null);
  const [editingNewValue, setEditingNewValue] = useState('');

  const dropdownMetaMap: Record<DropdownMasterKey, { title: string; desc: string }> = {
    sources: {
      title: 'Sources Master',
      desc: '',
    },
    categories: {
      title: 'Risk Categorization Master',
      desc: '',
    },
    departments: {
      title: 'Departments Master',
      desc: '',
    },
    associatedThreats: {
      title: 'Associated Threats Master',
      desc: '',
    },
    likelihoods: {
      title: 'Likelihood Master',
      desc: 'Format "<score 1-5> - <label>" (e.g. "4 - High"). The score drives the calculated Risk Rating.',
    },
    impacts: {
      title: 'Impact Master',
      desc: 'Format "<score 1-5> - <label>" (e.g. "5 - Critical"). The score drives the calculated Risk Rating.',
    },
    actionRequired: {
      title: 'Action Types Master',
      desc: '',
    },
    riskStatuses: {
      title: 'Risk Statuses Master',
      desc: '',
    },
  };

  const currentList: string[] = (masterData[activeDropdownKey] as string[]) || [];

  const handleAddOption = () => {
    if (!newOptionValue.trim()) return;
    const ok = MasterDataService.addItem(activeDropdownKey, newOptionValue.trim());
    if (ok) {
      setNewOptionValue('');
      onRefresh();
    } else {
      alert('Value already exists or could not be added.');
    }
  };

  const handleStartEdit = (val: string) => {
    setEditingOldValue(val);
    setEditingNewValue(val);
  };

  const handleSaveEdit = () => {
    if (editingOldValue && editingNewValue.trim()) {
      const ok = MasterDataService.updateItem(activeDropdownKey, editingOldValue, editingNewValue.trim());
      if (ok) {
        setEditingOldValue(null);
        setEditingNewValue('');
        onRefresh();
      } else {
        alert('Could not update value.');
      }
    }
  };

  const handleDeleteOption = (val: string) => {
    if (window.confirm(`Are you sure you want to remove "${val}" from ${dropdownMetaMap[activeDropdownKey].title}?`)) {
      MasterDataService.removeItem(activeDropdownKey, val);
      onRefresh();
    }
  };

  // ----------------------------------------------------------------------
  // TAB 2: REMINDERS STATE & HANDLERS
  // ----------------------------------------------------------------------
  const [config, setConfig] = useState<IReminderConfig>(ConfigService.getConfig());
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<
    'targetDateChanged' | 'deadlineReminder' | 'consolidatedAdminSummary'
  >('targetDateChanged');
  const [reminderSavedSuccess, setReminderSavedSuccess] = useState(false);

  const handleIntervalChange = (idx: number, days: number) => {
    const updated = [...config.intervalsInDays];
    updated[idx] = days;
    setConfig((prev) => ({ ...prev, intervalsInDays: updated }));
  };

  const handleTemplateChange = (field: 'subject' | 'body', value: string) => {
    setConfig((prev) => ({
      ...prev,
      templates: {
        ...prev.templates,
        [selectedTemplateKey]: {
          ...prev.templates[selectedTemplateKey],
          [field]: value,
        },
      },
    }));
  };

  const handleSaveReminders = () => {
    ConfigService.saveConfig(config);
    setReminderSavedSuccess(true);
    setTimeout(() => setReminderSavedSuccess(false), 3000);
    onRefresh();
  };

  const activeTemplate = config.templates[selectedTemplateKey];

  // ----------------------------------------------------------------------
  // TAB 3: CONFIGURATIONS STATE & HANDLERS
  // ----------------------------------------------------------------------
  const [configSavedSuccess, setConfigSavedSuccess] = useState(false);

  const handleSaveConfigurations = () => {
    ConfigService.saveConfig(config);
    setConfigSavedSuccess(true);
    setTimeout(() => setConfigSavedSuccess(false), 3000);
    onRefresh();
  };

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.25, height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h2" sx={{ fontSize: '1.15rem', fontWeight: 700, color: themeColor('#034638') }}>
            Master Data & System Configurations
          </Typography>
          <Typography variant="caption" sx={{ color: themeColor('#53565A'), fontSize: '0.72rem' }}>
            ITGS Administrators can configure dropdown options, target date reminders, and system rules.
          </Typography>
        </Box>
        <Chip label="Admin Controlled" customBg={themeColor("#FCE4EC", 'surface')} customColor={themeColor("#8A1538")} size="small" />
      </Box>

      {/* Primary Navigation Tabs */}
      <Tabs
        activeTab={mainTab}
        onChange={(val) => setMainTab(val as any)}
        tabs={[
          {
            key: 'dropdowns',
            label: '1. Dropdown Masters',
            badge: (
              <Chip
                label={
                  masterData.sources.length +
                  masterData.categories.length +
                  masterData.departments.length +
                  masterData.associatedThreats.length +
                  masterData.likelihoods.length +
                  masterData.impacts.length +
                  masterData.actionRequired.length +
                  masterData.riskStatuses.length
                }
                size="small"
                customBg={themeColor("#E8F5E9", 'surface')}
                customColor={themeColor("#034638")}
                sx={{ height: 16, fontSize: '0.62rem' }}
              />
            ),
          },
          {
            key: 'reminders',
            label: '2. Reminder Settings',
            badge: (
              <Chip
                label={`${config.intervalsInDays.length} Stages`}
                size="small"
                customBg={themeColor("#E0F2FE", 'surface')}
                customColor={themeColor("#0288D1")}
                sx={{ height: 16, fontSize: '0.62rem' }}
              />
            ),
          },
          {
            key: 'configurations',
            label: '3. System Configurations',
            badge: (
              <Chip
                label="Rules"
                size="small"
                customBg={themeColor("#FEF3C7", 'surface')}
                customColor={themeColor("#B45309")}
                sx={{ height: 16, fontSize: '0.62rem' }}
              />
            ),
          },
        ]}
      />

      {/* ==================================================================== */}
      {/* TAB 1: DROPDOWN MASTERS */}
      {/* ==================================================================== */}
      {mainTab === 'dropdowns' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {/* Sub Tabs for each dropdown field */}
          <Tabs
            activeTab={activeDropdownKey}
            onChange={(t) => {
              setActiveDropdownKey(t as DropdownMasterKey);
              setEditingOldValue(null);
              setNewOptionValue('');
            }}
            tabs={[
              { key: 'sources', label: 'Sources', badge: <Chip label={masterData.sources.length} size="small" /> },
              { key: 'categories', label: 'Categories', badge: <Chip label={masterData.categories.length} size="small" /> },
              { key: 'departments', label: 'Departments', badge: <Chip label={masterData.departments.length} size="small" /> },
              { key: 'associatedThreats', label: 'Threats', badge: <Chip label={masterData.associatedThreats.length} size="small" /> },
              { key: 'likelihoods', label: 'Likelihood', badge: <Chip label={masterData.likelihoods.length} size="small" /> },
              { key: 'impacts', label: 'Impact', badge: <Chip label={masterData.impacts.length} size="small" /> },
              { key: 'actionRequired', label: 'Action Types', badge: <Chip label={masterData.actionRequired.length} size="small" /> },
              { key: 'riskStatuses', label: 'Risk Statuses', badge: <Chip label={masterData.riskStatuses.length} size="small" /> },
            ]}
          />

          {/* Add Option Card */}
          <Paper elevation={0} sx={{ p: 1.25, border: themeColor('1px solid #E2E8F0', 'border'), borderRadius: 2, backgroundColor: themeColor('#FFFFFF', 'surface') }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: themeColor('#034638'), fontSize: '0.8rem', mb: 0.25 }}>
              {dropdownMetaMap[activeDropdownKey].title}
            </Typography>
            <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.7rem', display: 'block', mb: 1 }}>
              {dropdownMetaMap[activeDropdownKey].desc}
            </Typography>

            <Box sx={{ display: 'flex', gap: 1, maxWidth: 500 }}>
              <TextField
                placeholder={`Enter new ${dropdownMetaMap[activeDropdownKey].title.toLowerCase()} option...`}
                value={newOptionValue}
                onChange={(e) => setNewOptionValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddOption();
                }}
              />
              <Button
                size="small"
                variant="contained"
                onClick={handleAddOption}
                disabled={!newOptionValue.trim()}
                startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                sx={{ backgroundColor: themeColor('#034638', 'surface'), whiteSpace: 'nowrap' }}
              >
                Add Option
              </Button>
            </Box>
          </Paper>

          {/* Master List Table */}
          <TableContainer component={Paper} elevation={0} sx={{ border: themeColor('1px solid #E2E8F0', 'border'), borderRadius: 2, flexGrow: 1 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 60 }}>#</TableCell>
                  <TableCell>Option Value</TableCell>
                  <TableCell sx={{ width: 120 }}>Status</TableCell>
                  <TableCell sx={{ width: 120 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {currentList.map((val, idx) => {
                  const isEditing = editingOldValue === val;

                  return (
                    <TableRow key={val} hover>
                      <TableCell sx={{ color: themeColor('#64748B'), fontSize: '0.72rem' }}>{idx + 1}</TableCell>
                      <TableCell>
                        {isEditing ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, maxWidth: 400 }}>
                            <TextField
                              value={editingNewValue}
                              onChange={(e) => setEditingNewValue(e.target.value)}
                              autoFocus
                            />
                            <IconButton size="small" onClick={handleSaveEdit} sx={{ color: themeColor('#2E7D32') }}>
                              <CheckIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                            <IconButton size="small" onClick={() => setEditingOldValue(null)} sx={{ color: themeColor('#D32F2F') }}>
                              <CloseIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Box>
                        ) : (
                          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.785rem', color: themeColor('#1E293B') }}>
                            {val}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label="Active" size="small" customBg={themeColor("#DCFCE7", 'surface')} customColor={themeColor("#15803D")} />
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleStartEdit(val)}
                            sx={{ color: themeColor('#034638'), p: 0.5 }}
                          >
                            <EditOutlinedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteOption(val)}
                            sx={{ color: themeColor('#D32F2F'), p: 0.5 }}
                          >
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: REMINDER SETTINGS */}
      {/* ==================================================================== */}
      {mainTab === 'reminders' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {/* Header Action Bar */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: themeColor('#034638'), fontSize: '0.85rem' }}>
              Target Date Reminders & Automated Email Notification Settings
            </Typography>
            <Button
              size="small"
              variant="contained"
              onClick={handleSaveReminders}
              startIcon={<SaveOutlinedIcon sx={{ fontSize: 16 }} />}
              sx={{ backgroundColor: themeColor('#034638', 'surface'), fontSize: '0.75rem' }}
            >
              Save Reminder Settings
            </Button>
          </Box>

          {reminderSavedSuccess && (
            <Alert severity="success" sx={{ py: 0.25, fontSize: '0.75rem' }}>
              Reminder intervals and email templates successfully updated and saved.
            </Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' }, gap: 1.25 }}>
            {/* Reminder Intervals Card */}
            <Card
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <AccessTimeOutlinedIcon sx={{ fontSize: 18, color: themeColor('#034638') }} />
                  <span>Target Date Reminder Schedule</span>
                </Box>
              }
              subtitle="Configurable automated alerts sent to Risk Owners prior to Target Date"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <Alert severity="info" sx={{ py: 0.25, fontSize: '0.72rem' }}>
                  Agreed schedule: 3 months (90 days), 1 month (30 days), and 2 weeks (14 days) before Target Date.
                </Alert>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.785rem' }}>
                      1st Reminder (Long Range):
                    </Typography>
                    <Box sx={{ width: { xs: 120, sm: 140 } }}>
                      <TextField
                        type="number"
                        value={config.intervalsInDays[0] || 90}
                        onChange={(e) => handleIntervalChange(0, parseInt(e.target.value, 10))}
                        placeholder="Days before"
                      />
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.785rem' }}>
                      2nd Reminder (Medium Range):
                    </Typography>
                    <Box sx={{ width: { xs: 120, sm: 140 } }}>
                      <TextField
                        type="number"
                        value={config.intervalsInDays[1] || 30}
                        onChange={(e) => handleIntervalChange(1, parseInt(e.target.value, 10))}
                        placeholder="Days before"
                      />
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.785rem' }}>
                      3rd Reminder (Final Urgent):
                    </Typography>
                    <Box sx={{ width: { xs: 120, sm: 140 } }}>
                      <TextField
                        type="number"
                        value={config.intervalsInDays[2] || 14}
                        onChange={(e) => handleIntervalChange(2, parseInt(e.target.value, 10))}
                        placeholder="Days before"
                      />
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ mt: 1, pt: 1, borderTop: themeColor('1px solid #EDF2F7', 'border') }}>
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={config.emailNotificationsEnabled}
                        onChange={(e) => setConfig((prev) => ({ ...prev, emailNotificationsEnabled: e.target.checked }))}
                        color="primary"
                      />
                    }
                    label={<Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>Enable automated email reminder service</Typography>}
                  />
                </Box>
              </Box>
            </Card>

            {/* Email Notification Templates Card */}
            <Card
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <MarkEmailReadOutlinedIcon sx={{ fontSize: 18, color: themeColor('#034638') }} />
                  <span>Automated Email Notification Templates</span>
                </Box>
              }
              subtitle="Configure recipient roles, subject lines, and body text"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <Dropdown
                  label="Notification Scenario"
                  value={selectedTemplateKey}
                  onChange={(v) => setSelectedTemplateKey(v as any)}
                  options={[
                    { value: 'targetDateChanged', label: '1. Target Date Changed (Alert to Risk Owner)' },
                    { value: 'deadlineReminder', label: '2. Configured Deadline Reminder (To Owner & Action Owners)' },
                    { value: 'consolidatedAdminSummary', label: '3. Consolidated Administrator Digest' },
                  ]}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.72rem', color: themeColor('#374151') }}>
                    Recipients (To):
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {activeTemplate.toRoles.map((r) => (
                      <Chip key={r} label={r} size="small" customBg={themeColor("#E8F5E9", 'surface')} customColor={themeColor("#034638")} />
                    ))}
                  </Box>
                  {activeTemplate.ccRoles.length > 0 && (
                    <>
                      <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.72rem', color: themeColor('#374151'), ml: 1 }}>
                        CC:
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {activeTemplate.ccRoles.map((r) => (
                          <Chip key={r} label={r} size="small" customBg={themeColor("#F1F5F9", 'surface')} customColor={themeColor("#475569")} />
                        ))}
                      </Box>
                    </>
                  )}
                </Box>

                <TextField
                  label="Email Subject"
                  value={activeTemplate.subject}
                  onChange={(e) => handleTemplateChange('subject', e.target.value)}
                  fullWidth
                />

                <RichText
                  label="Email Template Body"
                  value={activeTemplate.body}
                  onChange={(html) => handleTemplateChange('body', html)}
                  minHeight={140}
                />

                <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.68rem' }}>
                  Tokens supported: {'{Risk ID}'}, {'{Risk Owner}'}, {'{Old Date}'}, {'{New Date}'}, {'{Changed By}'},{' '}
                  {'{Change Reason}'}, {'{Target Date}'}, {'{Interval}'}.
                </Typography>
              </Box>
            </Card>
          </Box>
        </Box>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: SYSTEM CONFIGURATIONS */}
      {/* ==================================================================== */}
      {mainTab === 'configurations' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {/* Header Action Bar */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: themeColor('#034638'), fontSize: '0.85rem' }}>
              System Rules, Risk ID Sequencing, and Governance Policies
            </Typography>
            <Button
              size="small"
              variant="contained"
              onClick={handleSaveConfigurations}
              startIcon={<SaveOutlinedIcon sx={{ fontSize: 16 }} />}
              sx={{ backgroundColor: themeColor('#034638', 'surface'), fontSize: '0.75rem' }}
            >
              Save Configurations
            </Button>
          </Box>

          {configSavedSuccess && (
            <Alert severity="success" sx={{ py: 0.25, fontSize: '0.75rem' }}>
              System configuration rules and policies successfully saved.
            </Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.25 }}>
            {/* System Identifiers & Auto-generation */}
            <Card
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <SettingsOutlinedIcon sx={{ fontSize: 18, color: themeColor('#034638') }} />
                  <span>Risk ID Format & Prefix Rules</span>
                </Box>
              }
              subtitle="Running ID pattern generated when creating new risks"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <TextField
                  label="Risk ID Running Prefix"
                  value={config.applicableSettings.autoRiskIdPrefix || '2026-R'}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      applicableSettings: {
                        ...prev.applicableSettings,
                        autoRiskIdPrefix: e.target.value,
                      },
                    }))
                  }
                  helperText="Example: '2026-R' generates '2026-R01', '2026-R02', etc."
                />

                <Paper elevation={0} sx={{ p: 1, backgroundColor: themeColor('#F8FAF9', 'surface'), border: themeColor('1px solid #E2E8F0', 'border'), borderRadius: 1.5 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: themeColor('#034638'), display: 'block', mb: 0.25 }}>
                    Format Specification:
                  </Typography>
                  <Typography variant="caption" sx={{ color: themeColor('#475569'), fontSize: '0.72rem' }}>
                    Next auto-assigned identifier will follow the annual format: <strong>YYYY-R-XX</strong> as per QFIT ITGS standards.
                  </Typography>
                </Paper>
              </Box>
            </Card>

            {/* Workflow & Compliance Rules */}
            <Card
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <TuneOutlinedIcon sx={{ fontSize: 18, color: themeColor('#034638') }} />
                  <span>Workflow & Compliance Rules</span>
                </Box>
              }
              subtitle="Mandatory checkpoints before saving or closing risks"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={config.applicableSettings.requireEvidenceForClosure}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          applicableSettings: {
                            ...prev.applicableSettings,
                            requireEvidenceForClosure: e.target.checked,
                          },
                        }))
                      }
                      color="primary"
                    />
                  }
                  label={
                    <Box>
                      <Typography sx={{ fontSize: '0.785rem', fontWeight: 600 }}>
                        Require Evidence Document for Risk Closure
                      </Typography>
                      <Typography sx={{ fontSize: '0.68rem', color: themeColor('#64748B') }}>
                        Prevents marking status as 'Closed' unless a SharePoint evidence URL or document is attached.
                      </Typography>
                    </Box>
                  }
                />

                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={config.applicableSettings.allowOverdueReminders}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          applicableSettings: {
                            ...prev.applicableSettings,
                            allowOverdueReminders: e.target.checked,
                          },
                        }))
                      }
                      color="primary"
                    />
                  }
                  label={
                    <Box>
                      <Typography sx={{ fontSize: '0.785rem', fontWeight: 600 }}>
                        Send Overdue Escalation Reminders
                      </Typography>
                      <Typography sx={{ fontSize: '0.68rem', color: themeColor('#64748B') }}>
                        Automatically triggers weekly overdue escalation digests to Risk Owners and ITGS Administrators.
                      </Typography>
                    </Box>
                  }
                />
              </Box>
            </Card>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default MasterDataView;
