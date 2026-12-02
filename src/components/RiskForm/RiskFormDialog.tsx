import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Alert,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SendIcon from '@mui/icons-material/Send';
import {
  IEvidenceAttachment,
  IRiskItem,
  IUser,
  UserRole,
  IMasterData,
  RiskRatingType,
  RiskStatusType,
} from '../../models';
import { RiskService, authService, calculateRiskRating } from '../../services';
import {
  Dialog,
  Button,
  TextField,
  Dropdown,
  MultiSelect,
  Chip,
  Tabs,
  RichText,
  RichTextView,
  isRichTextEmpty,
} from '../../control';
import { EvidenceSection } from './EvidenceSection';
import { themeColor } from '../../theme/theme';

type RiskFormTab = 'core' | 'ownership' | 'comments' | 'target_date_history';

export interface IRiskFormDialogProps {
  open: boolean;
  onClose: () => void;
  riskItem: IRiskItem | null; // null means create new
  initialTab?: 'core' | 'comments';
  currentUser: IUser;
  currentRole: UserRole;
  masterData: IMasterData;
  onSaveSuccess: () => void;
}

export const RiskFormDialog: React.FC<IRiskFormDialogProps> = ({
  open,
  onClose,
  riskItem,
  initialTab = 'core',
  currentUser,
  currentRole,
  masterData,
  onSaveSuccess,
}) => {
  const isAdmin = currentRole === 'admin';
  const isRiskOwner = currentRole === 'risk_owner';
  const isNew = !riskItem || !riskItem.id;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Active form tab: 'core' | 'ownership' | 'comments' | 'target_date_history'
  const [activeTab, setActiveTab] = useState<RiskFormTab>(initialTab);

  // Form Fields
  const [formData, setFormData] = useState<Partial<IRiskItem>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const users = authService.getUsers();
  const baseUserNames = users.map((u) => u.displayName);
  const extraNames = [
    formData?.riskOwner,
    formData?.secondaryRiskOwner,
    ...(formData?.actionOwners || []),
  ].filter((n): n is string => Boolean(n) && !baseUserNames.includes(n!));
  const userNames = Array.from(new Set([...baseUserNames, ...extraNames]));

  // Target Date Change Workflow State
  const [initialTargetDate, setInitialTargetDate] = useState<string>('');
  const [targetDateReasonDialogOpen, setTargetDateReasonDialogOpen] = useState(false);
  const [targetDateReasonText, setTargetDateReasonText] = useState('');
  const [pendingNewDate, setPendingNewDate] = useState('');

  // New Comment / Update input state
  const [newCommentText, setNewCommentText] = useState('');
  const [newCommentAttachments, setNewCommentAttachments] = useState<IEvidenceAttachment[]>([]);
  const [newCommentCategory, setNewCommentCategory] = useState<'Update' | 'Evidence' | 'Decision'>('Update');

  useEffect(() => {
    if (open) {
      if (riskItem) {
        const fresh = (riskItem.id ? RiskService.getRiskById(riskItem.id) : null) || riskItem;
        setFormData({
          ...fresh,
          actionOwners: RiskService.normalizeActionOwners(fresh.actionOwners),
          targetDateHistory: fresh.targetDateHistory || [],
        });
        setInitialTargetDate(fresh.targetDate || '');
      } else {
        // Default new risk item
        setFormData({
          riskId: RiskService.generateNextRiskId(),
          source: masterData.sources[0] || 'IT Risk Assessment 2025',
          associatedThreats: [],
          controlGap: '',
          riskDescription: '',
          riskCategorization: masterData.categories[0] || 'Technology',
          likelihood: '',
          impact: '',
          riskRating: 'Low', // placeholder until Likelihood and Impact are chosen; shown only once both are set
          actionRequired: 'Mitigate',
          riskTreatmentPlan: '',
          targetDate: new Date().toISOString().split('T')[0],
          riskOwner: currentUser.displayName,
          secondaryRiskOwner: '',
          actionOwners: [],
          riskOwnerDepartment: currentUser.department || masterData.departments[0] || 'ITGSIM',
          residualRiskRating: 'Low',
          status: 'In Progress',
          transferDetails: '',
          comments: [],
          targetDateHistory: [],
        });
        setInitialTargetDate(new Date().toISOString().split('T')[0]);
      }
      setActiveTab(riskItem?.id ? initialTab : 'core');
      setErrors({});
      setNewCommentText('');
    }
  }, [open, riskItem, initialTab, masterData, currentUser]);

  // Determine field editability based on role
  // Admin: full edit
  // Risk Owner: only secondaryRiskOwner and actionOwners
  // Others: read-only
  const canEditCore = isAdmin;
  const canEditOwnership = isAdmin || isRiskOwner;

  const handleFieldChange = (field: keyof IRiskItem, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'likelihood' || field === 'impact') {
        next.riskRating = calculateRiskRating(next.likelihood, next.impact) ?? next.riskRating;
      }
      return next;
    });
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Target Date change interceptor for Admin
  const handleTargetDateChange = (newDate: string) => {
    if (!isNew && newDate !== initialTargetDate) {
      setPendingNewDate(newDate);
      setTargetDateReasonDialogOpen(true);
    } else {
      handleFieldChange('targetDate', newDate);
    }
  };

  const handleConfirmTargetDateChange = () => {
    if (isRichTextEmpty(targetDateReasonText)) {
      alert('Please enter a valid reason for revising the Target Date.');
      return;
    }

    const newHistoryEntry = {
      id: `tdh-${Date.now()}`,
      riskId: formData.riskId || riskItem?.riskId || '',
      previousDate: initialTargetDate || 'Not Set',
      newDate: pendingNewDate,
      changeReason: targetDateReasonText,
      changedBy: currentUser.displayName,
      changedByEmail: currentUser.email,
      changedAt: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    if (riskItem && riskItem.id) {
      RiskService.updateTargetDate(
        riskItem.id,
        pendingNewDate,
        targetDateReasonText,
        currentUser,
        currentRole
      );
    }

    setFormData((prev) => ({
      ...prev,
      targetDate: pendingNewDate,
      targetDateHistory: [newHistoryEntry, ...(prev.targetDateHistory || [])],
    }));

    setInitialTargetDate(pendingNewDate);
    setTargetDateReasonDialogOpen(false);
    setTargetDateReasonText('');
    setPendingNewDate('');
    onSaveSuccess();
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (canEditCore) {
      if (!formData.source) errs.source = 'Source is required';
      if (isRichTextEmpty(formData.riskDescription || '')) errs.riskDescription = 'Risk description is required';
      if (isRichTextEmpty(formData.controlGap || '')) errs.controlGap = 'Control gap is required';
      if (!formData.likelihood) errs.likelihood = 'Likelihood is required';
      if (!formData.impact) errs.impact = 'Impact is required';
      if (!formData.actionRequired) errs.actionRequired = 'Action required is required';
      if (formData.status === 'Transferred' && !formData.transferDetails?.trim()) {
        errs.transferDetails = 'Transfer details & recipient department are required when status is Transferred';
      }
      if (
        formData.associatedThreats?.includes('Other') &&
        !formData.associatedThreatsOther?.trim()
      ) {
        errs.associatedThreatsOther = 'Please specify the other threat';
      }
    }

    if (canEditOwnership) {
      if (!formData.riskOwner) errs.riskOwner = 'Risk Owner is required';
      if (isRiskOwner && (!formData.actionOwners || formData.actionOwners.length === 0)) {
        errs.actionOwners = 'At least one Action Owner is mandatory when updating ownership';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validate()) {
      alert('Please fill all mandatory fields highlighted in red.');
      return;
    }

    const result = RiskService.saveRisk(formData as IRiskItem, currentUser, currentRole);
    if (!result.success) {
      alert(result.message || 'Error saving risk record.');
      return;
    }

    onSaveSuccess();
    onClose();
  };

  // Add Comment / Update Timeline entry. Evidence posted here belongs to this update only.
  // Unsaved new risks keep the entry in the form until Save.
  const canPostUpdate = !isRichTextEmpty(newCommentText) || newCommentAttachments.length > 0;

  const handleAddComment = () => {
    if (!canPostUpdate) return;

    if (isNew) {
      const comment = RiskService.buildComment(
        '',
        newCommentText,
        currentUser,
        currentRole,
        newCommentCategory,
        newCommentAttachments
      );
      setFormData((prev) => ({ ...prev, comments: [comment, ...(prev.comments || [])] }));
      setNewCommentText('');
      setNewCommentAttachments([]);
      return;
    }

    if (!riskItem?.id) return;

    const res = RiskService.addComment(
      riskItem.id,
      newCommentText,
      currentUser,
      currentRole,
      newCommentCategory,
      newCommentAttachments
    );

    if (res.success && res.comment) {
      setFormData((prev) => ({
        ...prev,
        comments: [res.comment!, ...(prev.comments || [])],
      }));
      setNewCommentText('');
      setNewCommentAttachments([]);
      onSaveSuccess();
    }
  };

  // Existing risks persist evidence immediately (like comments); new risks keep it in the form until Save
  const handleEvidenceChange = (attachments: IEvidenceAttachment[]) => {
    if (isNew) {
      setFormData((prev) => ({ ...prev, evidenceAttachments: attachments, evidence: undefined }));
      return;
    }

    const fresh = riskItem?.id ? RiskService.getRiskById(riskItem.id) : null;
    setFormData((prev) => ({
      ...prev,
      evidenceAttachments: attachments,
      evidence: undefined,
      comments: fresh?.comments ?? prev.comments,
    }));
    onSaveSuccess();
  };

  const threatOptions = masterData.associatedThreats;

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullScreen={isMobile}
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: themeColor('#FFFFFF'), fontSize: '0.95rem' }}>
              {isNew ? 'Create New Risk Record' : `Risk: ${formData.riskId || riskItem?.riskId}`}
            </Typography>
            {formData.likelihood && formData.impact && formData.riskRating && <Chip rating={formData.riskRating as RiskRatingType} />}
            {formData.status && <Chip status={formData.status as RiskStatusType} />}
          </Box>
        }
        subtitle={
          isNew
            ? 'ITGS Administrator Risk Creation Form (YYYY-R-XX)'
            : `Viewing as ${currentRole.replace('_', ' ').toUpperCase()} • Department: ${formData.riskOwnerDepartment}`
        }
        actions={
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {!canEditCore && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: themeColor('#64748B') }}>
                  <LockOutlinedIcon sx={{ fontSize: 14 }} />
                  <Typography variant="caption" sx={{ fontSize: '0.72rem' }}>
                    {isRiskOwner
                      ? 'You can only edit Secondary & Action Owners, and add Updates.'
                      : 'Read-only access for assigned action/secondary owners.'}
                  </Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="outlined" onClick={onClose} onMouseDown={(e) => e.preventDefault()}>
                Close
              </Button>
              {(canEditCore || canEditOwnership) && (
                <Button variant="contained" onClick={handleSave} onMouseDown={(e) => e.preventDefault()} sx={{ backgroundColor: themeColor('#034638', 'surface') }}>
                  Save Changes
                </Button>
              )}
            </Box>
          </Box>
        }
      >
        {/* Navigation Tabs for Form Sections */}
        <Box sx={{ mb: 1.5 }}>
          <Tabs
            activeTab={activeTab}
            onChange={(tab) => {
              if (tab === 'core' || tab === 'ownership' || tab === 'comments' || tab === 'target_date_history') {
                setActiveTab(tab);
              }
            }}
            tabs={[
              { key: 'core', label: '1. Core Risk Assessment' },
              { key: 'ownership', label: '2. Ownership & Target Dates' },
              {
                key: 'comments',
                label: '3. Updates & Comments History',
                badge: (
                  <Chip
                    label={formData.comments?.length || 0}
                    size="small"
                    customBg={themeColor("#E8F5E9", 'surface')}
                    customColor={themeColor("#034638")}
                    sx={{ height: 16, fontSize: '0.62rem', px: 0.4 }}
                  />
                ),
              },
              // Admin-only Target Date History tab (strictly hidden from Risk Owner & Action Owner)
              ...(isAdmin
                ? [
                  {
                    key: 'target_date_history',
                    label: '4. Target Date History',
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
                ]
                : []),
            ]}
          />
        </Box>

        {/* TAB 1: CORE RISK ASSESSMENT */}
        {activeTab === 'core' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 2fr 1.5fr' }, gap: 1.25 }}>
              {/* Risk ID */}
              <TextField
                label="Risk ID"
                value={formData.riskId || ''}
                onChange={(e) => handleFieldChange('riskId', e.target.value)}
                disabled={!isAdmin}
                requiredMark
                error={Boolean(errors.riskId)}
                helperText={errors.riskId}
              />

              {/* Source */}
              <Dropdown
                label="Source"
                value={formData.source || ''}
                onChange={(v) => handleFieldChange('source', v)}
                options={masterData.sources}
                disabled={!canEditCore}
                required
                error={Boolean(errors.source)}
                helperText={errors.source}
              />

              {/* Categorization */}
              <Dropdown
                label="Risk Categorization"
                value={formData.riskCategorization || ''}
                onChange={(v) => handleFieldChange('riskCategorization', v)}
                options={masterData.categories}
                disabled={!canEditCore}
                required
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1.25 }}>
              {/* Associated Threats (Multi-select) */}
              <MultiSelect
                label="Associated Threats"
                value={formData.associatedThreats || []}
                onChange={(v) => handleFieldChange('associatedThreats', v)}
                options={threatOptions}
                disabled={!canEditCore}
                required
              />

              {/* Action Required */}
              <Dropdown
                label="Action Required"
                value={formData.actionRequired || 'Mitigate'}
                onChange={(v) => handleFieldChange('actionRequired', v)}
                options={masterData.actionRequired}
                disabled={!canEditCore}
                required
              />
            </Box>

            {/* Other Threat Free-Text (Conditional) */}
            {formData.associatedThreats?.includes('Other') && (
              <TextField
                label="Please specify 'Other' Associated Threat"
                value={formData.associatedThreatsOther || ''}
                onChange={(e) => handleFieldChange('associatedThreatsOther', e.target.value)}
                disabled={!canEditCore}
                requiredMark
                error={Boolean(errors.associatedThreatsOther)}
                helperText={errors.associatedThreatsOther}
                fullWidth
              />
            )}

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25, alignItems: 'start' }}>
            {/* Control Gap */}
            <RichText
              label="Control Gap"
              value={formData.controlGap || ''}
              onChange={(html) => handleFieldChange('controlGap', html)}
              disabled={!canEditCore}
              requiredMark
              error={Boolean(errors.controlGap)}
              helperText={errors.controlGap}
              minHeight={64}
            />

            {/* Risk Description */}
            <RichText
              label="Risk Description"
              value={formData.riskDescription || ''}
              onChange={(html) => handleFieldChange('riskDescription', html)}
              disabled={!canEditCore}
              requiredMark
              error={Boolean(errors.riskDescription)}
              helperText={errors.riskDescription}
              minHeight={64}
            />

            {/* Treatment Plan */}
            <RichText
              label="Risk Treatment Plan"
              value={formData.riskTreatmentPlan || ''}
              onChange={(html) => handleFieldChange('riskTreatmentPlan', html)}
              disabled={!canEditCore}
              minHeight={64}
            />

            {/* ITGS Comments */}
            <RichText
              label="ITGS Administrative Comments"
              value={formData.itgsComments || ''}
              onChange={(html) => handleFieldChange('itgsComments', html)}
              disabled={!isAdmin}
              minHeight={64}
            />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 1.25 }}>
              {/* Likelihood and Impact (mandatory) drive the Inherent Risk Rating */}
              <Dropdown
                label="Likelihood"
                value={formData.likelihood || ''}
                onChange={(v) => handleFieldChange('likelihood', v)}
                options={masterData.likelihoods}
                disabled={!canEditCore}
                error={Boolean(errors.likelihood)}
                helperText={errors.likelihood}
                required
              />

              <Dropdown
                label="Impact"
                value={formData.impact || ''}
                onChange={(v) => handleFieldChange('impact', v)}
                options={masterData.impacts}
                disabled={!canEditCore}
                error={Boolean(errors.impact)}
                helperText={errors.impact}
                required
              />

              {/* Inherent Risk Rating (calculated: Likelihood x Impact, read-only) */}
              <TextField
                label="Inherent Risk Rating (Calculated)"
                value={formData.likelihood && formData.impact ? formData.riskRating : ''}
                disabled
                fullWidth
              />

              {/* Residual Risk Rating */}
              <Dropdown
                label="Residual Risk Rating"
                value={formData.residualRiskRating || 'Low'}
                onChange={(v) => handleFieldChange('residualRiskRating', v)}
                options={['High', 'Medium', 'Low']}
                disabled={!canEditCore}
              />

              {/* Risk Status (Admin only) */}
              <Dropdown
                label="Risk Status (Admin Only)"
                value={formData.status || 'In Progress'}
                onChange={(v) => handleFieldChange('status', v)}
                options={masterData.riskStatuses}
                disabled={!isAdmin}
                required
              />
            </Box>

            {/* Transfer Details (Conditional if Transferred) */}
            {formData.status === 'Transferred' && (
              <Box>
                <Alert severity="warning" sx={{ py: 0.25, mb: 0.5, fontSize: '0.75rem' }}>
                  Status is <strong>Transferred</strong>. Transfer justification and receiving party are mandatory.
                </Alert>
                <RichText
                  label="Transfer Details / ITGS Justification & Recipient"
                  value={formData.transferDetails || ''}
                  onChange={(html) => handleFieldChange('transferDetails', html)}
                  disabled={!isAdmin}
                  requiredMark
                  error={Boolean(errors.transferDetails)}
                  helperText={errors.transferDetails}
                />
              </Box>
            )}

            {/* ITGS Comments moved into the two-column grid above */}
          </Box>
        )}

        {/* TAB 2: OWNERSHIP & TARGET DATES */}
        {activeTab === 'ownership' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            <Alert severity="info" sx={{ py: 0.25, fontSize: '0.75rem' }}>
              Primary Risk Owner is accountable for this risk. Risk Owner can designate Secondary Risk Owner and assign multiple Action Owners.
            </Alert>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25 }}>
              {/* Primary Risk Owner */}
              <Dropdown
                label="Primary Risk Owner"
                value={formData.riskOwner || ''}
                onChange={(v) => handleFieldChange('riskOwner', v)}
                options={userNames}
                disabled={!isAdmin}
                required
                error={Boolean(errors.riskOwner)}
                helperText={errors.riskOwner}
              />

              {/* Secondary Risk Owner (Optional) */}
              <Dropdown
                label="Secondary Risk Owner (Optional)"
                value={formData.secondaryRiskOwner || ''}
                onChange={(v) => handleFieldChange('secondaryRiskOwner', v)}
                options={[
                  { value: '', label: '-- None (No Secondary Owner) --' },
                  ...userNames.map((name) => ({ value: name, label: name })),
                ]}
                disabled={!canEditOwnership}
                placeholder="Select optional secondary owner"
              />
            </Box>

            {/* Action Owner - Multiple User Selection! */}
            <Box>
              <MultiSelect
                label="Action Owners (Multiple Users Allowed)"
                value={formData.actionOwners || []}
                onChange={(v) => handleFieldChange('actionOwners', v)}
                options={userNames}
                disabled={!canEditOwnership}
                required={isRiskOwner}
                error={Boolean(errors.actionOwners)}
                placeholder="Assign one or more action owners..."
              />
              <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.68rem', mt: 0.25, display: 'block' }}>
                * Action Owners will be permitted to access this risk and post execution progress updates and evidence.
              </Typography>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25 }}>
              {/* Risk Owner Department */}
              <Dropdown
                label="Risk Owner Department"
                value={formData.riskOwnerDepartment || ''}
                onChange={(v) => handleFieldChange('riskOwnerDepartment', v)}
                options={masterData.departments}
                disabled={!isAdmin}
                required
              />

              {/* Target Date */}
              <Box>
                <TextField
                  label="Target Completion Date"
                  type="date"
                  value={formData.targetDate || ''}
                  onChange={(e) => handleTargetDateChange(e.target.value)}
                  disabled={!isAdmin}
                  requiredMark
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />
                {!isAdmin ? (
                  <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.68rem' }}>
                    * Only Administrators can modify Target Date.
                  </Typography>
                ) : (
                  <Typography variant="caption" sx={{ color: themeColor('#034638'), fontSize: '0.68rem' }}>
                    * Changing target date logs an audit entry and triggers a notification.
                  </Typography>
                )}
              </Box>

              {/* Completion Date (Conditional on Closed) */}
              <TextField
                label="Actual Completion Date"
                type="date"
                value={formData.completionDate || ''}
                onChange={(e) => handleFieldChange('completionDate', e.target.value)}
                disabled={!isAdmin}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Box>

            {/* Evidence: links and uploaded files */}
            <EvidenceSection
              riskId={isNew ? null : riskItem?.id || null}
              attachments={RiskService.getEvidenceAttachments(formData as IRiskItem)}
              currentUser={currentUser}
              onChange={handleEvidenceChange}
            />
          </Box>
        )}

        {/* TAB 3: COMMENTS & UPDATES TIMELINE (WHO, WHEN, WHAT) */}
        {activeTab === 'comments' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: themeColor('#034638'), fontSize: '0.85rem' }}>
                Updates & Comments Audit Trail
              </Typography>
              <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.7rem' }}>
                Maintains a transparent timeline of Who, When, and What was updated on this risk.
              </Typography>
            </Box>

            {/* Post New Comment / Update Box */}
            <Paper
              elevation={0}
              sx={{
                p: 1.25,
                border: themeColor('1px solid #CBD5E1', 'border'),
                borderRadius: 2,
                backgroundColor: themeColor('#F8FAF9', 'surface'),
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: themeColor('#034638'), fontSize: '0.72rem', display: 'block', mb: 0.5 }}>
                Add New Progress Update / Evidence:
              </Typography>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1, alignItems: 'start' }}>
                <RichText
                  placeholder={`Write an update as ${currentUser.displayName} (${currentRole.replace('_', ' ')})...`}
                  value={newCommentText}
                  onChange={setNewCommentText}
                  minHeight={96}
                />

                <Dropdown
                  label="Update Type"
                  value={newCommentCategory}
                  onChange={(v) => setNewCommentCategory(v as any)}
                  options={['Update', 'Evidence', 'Decision']}
                />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 1 }}>
                <EvidenceSection
                  compact
                  riskId={null}
                  attachments={newCommentAttachments}
                  currentUser={currentUser}
                  onChange={setNewCommentAttachments}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                {/* Keep the toolbar from collapsing and moving the button mid-click. */}
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleAddComment}
                  onMouseDown={(e) => e.preventDefault()}
                  disabled={!canPostUpdate}
                  startIcon={<SendIcon sx={{ fontSize: 14 }} />}
                  sx={{ backgroundColor: themeColor('#034638', 'surface'), fontSize: '0.72rem' }}
                >
                  Post Update
                </Button>
              </Box>
            </Paper>

            {/* Comment Timeline Stream */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 280, overflowY: 'auto', pr: 0.5 }}>
              {(!formData.comments || formData.comments.length === 0) ? (
                <Typography variant="body2" sx={{ color: themeColor('#9CA3AF'), fontStyle: 'italic', textAlign: 'center', py: 2 }}>
                  No progress updates or comments have been recorded yet.
                </Typography>
              ) : (
                formData.comments.map((comm) => (
                  <Paper
                    key={comm.id}
                    elevation={0}
                    sx={{
                      p: 1.25,
                      border: themeColor('1px solid #E2E8F0', 'border'),
                      borderRadius: 1.5,
                      backgroundColor: themeColor('#FFFFFF', 'surface'),
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar
                          sx={{
                            width: 22,
                            height: 22,
                            fontSize: '0.65rem',
                            backgroundColor: themeColor(comm.authorRole === 'Administrator' ? '#8A1538' : '#034638', 'surface'),
                            color: themeColor('#F8FAF9'),
                          }}
                        >
                          {comm.author.slice(0, 2).toUpperCase()}
                        </Avatar>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.785rem', color: themeColor('#1E293B') }}>
                          {comm.author}
                        </Typography>
                        <Chip
                          label={comm.authorRole}
                          size="small"
                          customBg={themeColor("#F1F5F9", 'surface')}
                          customColor={themeColor("#475569")}
                          sx={{ height: 16, fontSize: '0.62rem' }}
                        />
                        {comm.category && (
                          <Chip
                            label={comm.category}
                            size="small"
                            customBg={themeColor("#E0F2FE", 'surface')}
                            customColor={themeColor("#0369A1")}
                            sx={{ height: 16, fontSize: '0.62rem' }}
                          />
                        )}
                      </Box>
                      <Typography variant="caption" sx={{ color: themeColor('#94A3B8'), fontSize: '0.68rem' }}>
                        {comm.createdAt}
                      </Typography>
                    </Box>

                    <Box sx={{ pl: 3.75 }}>
                      <RichTextView value={comm.comment} />
                      {RiskService.getCommentEvidence(comm).length > 0 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5, mt: 1 }}>
                          {RiskService.getCommentEvidence(comm).map((a) => (
                            <Typography
                              key={a.id}
                              component="a"
                              href={a.url}
                              target={a.type === 'link' ? '_blank' : undefined}
                              rel={a.type === 'link' ? 'noopener noreferrer' : undefined}
                              download={a.type === 'file' ? a.name : undefined}
                              variant="caption"
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 0.5,
                                px: 0.75,
                                py: 0.25,
                                maxWidth: '100%',
                                border: themeColor('1px solid #E2E8F0', 'border'),
                                borderRadius: 1,
                                backgroundColor: themeColor('#F8FAF9', 'surface'),
                                color: themeColor('#034638'),
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                textDecoration: 'none',
                                '&:hover': { textDecoration: 'underline' },
                              }}
                            >
                              <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                                {a.type === 'file' ? 'File: ' : 'Link: '}
                                {a.name}
                              </Box>
                            </Typography>
                          ))}
                        </Box>
                      )}
                    </Box>
                  </Paper>
                ))
              )}
            </Box>
          </Box>
        )}

        {/* TAB 4: TARGET DATE CHANGE HISTORY (ADMIN ONLY) */}
        {activeTab === 'target_date_history' && isAdmin && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: themeColor('#8A1538'), fontSize: '0.85rem' }}>
                  Target Date Revision History (Administrator View Only)
                </Typography>
                <Typography variant="caption" sx={{ color: themeColor('#53565A'), fontSize: '0.7rem' }}>
                  Complete audit trail of all target date extensions, reasons, actors, and notification triggers.
                </Typography>
              </Box>
              <Chip label="Admin Exclusive" size="small" customBg={themeColor("#FCE4EC", 'surface')} customColor={themeColor("#8A1538")} />
            </Box>

            <Paper elevation={0} sx={{ border: themeColor('1px solid #E2E8F0', 'border'), borderRadius: 2, overflow: 'hidden' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 110 }}>Previous Date</TableCell>
                    <TableCell sx={{ width: 110 }}>New Date</TableCell>
                    <TableCell>Reason for Revision / Remarks</TableCell>
                    <TableCell sx={{ width: 140 }}>Changed By</TableCell>
                    <TableCell sx={{ width: 130 }}>Date & Time</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(!formData.targetDateHistory || formData.targetDateHistory.length === 0) ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 3, color: themeColor('#94A3B8') }}>
                        No target date revisions have occurred for this risk.
                      </TableCell>
                    </TableRow>
                  ) : (
                    formData.targetDateHistory.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ fontSize: '0.75rem', color: themeColor('#64748B'), textDecoration: 'line-through' }}>
                          {item.previousDate}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: themeColor('#034638') }}>
                          {item.newDate}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', color: themeColor('#1E293B'), fontWeight: 500 }}>
                          <RichTextView value={item.changeReason} />
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.72rem' }}>
                          {item.changedBy}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.7rem', color: themeColor('#64748B') }}>
                          {item.changedAt}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Paper>
          </Box>
        )}
      </Dialog>

      {/* Target Date Change Reason Prompt Dialog */}
      <Dialog
        open={targetDateReasonDialogOpen}
        onClose={() => setTargetDateReasonDialogOpen(false)}
        title="Target Date Revision Required Reason"
        subtitle="Auditable change under QFIT Risk Governance"
        maxWidth="sm"
        actions={
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', width: '100%' }}>
            <Button
              variant="outlined"
              onClick={() => {
                setTargetDateReasonDialogOpen(false);
                setPendingNewDate('');
                setTargetDateReasonText('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleConfirmTargetDateChange}
              sx={{ backgroundColor: themeColor('#034638', 'surface') }}
              disabled={isRichTextEmpty(targetDateReasonText)}
            >
              Confirm Revision
            </Button>
          </Box>
        }
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <Alert severity="warning" sx={{ py: 0.25, fontSize: '0.75rem' }}>
            You are changing the target date from <strong>{initialTargetDate || 'Not set'}</strong> to{' '}
            <strong>{pendingNewDate}</strong>. A documented justification is required.
          </Alert>
          <RichText
            label="Reason / Justification for Target Date Revision"
            value={targetDateReasonText}
            onChange={setTargetDateReasonText}
            placeholder="e.g., Extended due to vendor dependency, budget cycle alignment, technical remediation delay..."
            requiredMark
            minHeight={120}
          />
        </Box>
      </Dialog>
    </>
  );
};

export default RiskFormDialog;
