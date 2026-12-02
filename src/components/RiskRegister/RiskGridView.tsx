import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
  IconButton,
  TablePagination,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CommentOutlinedIcon from '@mui/icons-material/CommentOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import { IRiskItem, IUser, UserRole, IMasterData } from '../../models';
import { ExportService } from '../../services';
import { Button, TextField, Dropdown, Chip, Tooltip, Dialog, Menu, richTextToPlainText } from '../../control';
import { themeColor } from '../../theme/theme';

export interface IRiskGridViewProps {
  risks: IRiskItem[];
  currentUser: IUser;
  currentRole: UserRole;
  masterData: IMasterData;
  onOpenRisk: (risk: IRiskItem) => void;
  onOpenUpdates: (risk: IRiskItem) => void;
  onCreateRisk: () => void;
  onDeleteRisk: (riskId: string) => void;
}

export const RiskGridView: React.FC<IRiskGridViewProps> = ({
  risks,
  currentUser,
  currentRole,
  masterData,
  onOpenRisk,
  onOpenUpdates,
  onCreateRisk,
  onDeleteRisk,
}) => {
  const isAdmin = currentRole === 'admin';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterRating, setFilterRating] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [actionMenu, setActionMenu] = useState<{ anchorEl: HTMLElement; risk: IRiskItem } | null>(null);

  const filteredRisks = useMemo(() => {
    return risks.filter((r) => {
      const matchSearch =
        searchTerm === '' ||
        r.riskId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.riskDescription && richTextToPlainText(r.riskDescription).toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.controlGap && richTextToPlainText(r.controlGap).toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.riskOwner?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.riskOwnerDepartment?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchDept = filterDept === 'ALL' || r.riskOwnerDepartment === filterDept;
      const matchRating = filterRating === 'ALL' || r.riskRating === filterRating;
      const matchStatus = filterStatus === 'ALL' || r.status === filterStatus;
      const matchCat = filterCategory === 'ALL' || r.riskCategorization === filterCategory;

      return matchSearch && matchDept && matchRating && matchStatus && matchCat;
    });
  }, [risks, searchTerm, filterDept, filterRating, filterStatus, filterCategory]);

  const pagedRisks = useMemo(() => {
    return filteredRisks.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredRisks, page, rowsPerPage]);

  const handleExport = () => {
    ExportService.exportRisksToCSV(filteredRisks, `QFIT_Risk_Register_${currentRole}.csv`);
  };

  const isOverdue = (dateStr?: string, status?: string) => {
    if (!dateStr || status === 'Closed') return false;
    const d = new Date(dateStr);
    return !isNaN(d.getTime()) && d < new Date();
  };

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1, height: '100%', overflowY: 'auto' }}>
      {/* Action Header & Search Bar */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h2" sx={{ fontSize: '1.15rem', fontWeight: 700, color: themeColor('#034638') }}>
              Risk Register Management
            </Typography>
            {!isAdmin && (
              <Chip
                label={`Queue: ${currentUser.displayName} (${currentRole.replace('_', ' ')})`}
                size="small"
                customBg={themeColor("#E8F5E9", 'surface')}
                customColor={themeColor("#034638")}
                sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
              />
            )}
          </Box>
          <Typography variant="caption" sx={{ color: themeColor('#53565A'), fontSize: '0.72rem' }}>
            {isAdmin
              ? `Displaying all ${filteredRisks.length} organizational risks with full administrative privileges.`
              : `Displaying ${filteredRisks.length} risk(s) where ${currentUser.displayName} is assigned as ${currentRole.replace('_', ' ').toUpperCase()} (or designated team member).`}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isAdmin && (
            <Button
              size="small"
              variant="contained"
              onClick={onCreateRisk}
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              sx={{ backgroundColor: themeColor('#034638', 'surface'), fontSize: '0.75rem', fontWeight: 700 }}
            >
              New Risk Record
            </Button>
          )}

          <Button
            size="small"
            variant="outlined"
            onClick={handleExport}
            startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
            sx={{ borderColor: themeColor('#CBD5E1', 'border'), color: themeColor('#034638'), fontSize: '0.72rem' }}
          >
            Export to Excel
          </Button>
        </Box>
      </Box>

      {/* Filter Bar - Super Compact */}
      <Paper
        elevation={0}
        sx={{
          p: '8px 12px',
          border: themeColor('1px solid #E2E8F0', 'border'),
          borderRadius: 2,
          backgroundColor: themeColor('#FFFFFF', 'surface'),
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Box sx={{ width: { xs: '100%', sm: 220 } }}>
          <TextField
            placeholder="Search Risk ID, title, owner..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 16, color: themeColor('#9CA3AF') }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        <Box sx={{ width: { xs: '100%', sm: 140 } }}>
          <Dropdown
            value={filterDept}
            onChange={(v) => {
              setFilterDept(v);
              setPage(0);
            }}
            options={[{ value: 'ALL', label: 'All Departments' }, ...masterData.departments.map((d) => ({ value: d, label: d }))]}
          />
        </Box>

        <Box sx={{ width: { xs: '100%', sm: 130 } }}>
          <Dropdown
            value={filterRating}
            onChange={(v) => {
              setFilterRating(v);
              setPage(0);
            }}
            options={[{ value: 'ALL', label: 'All Ratings' }, ...masterData.riskRatings.map((r) => ({ value: r, label: r }))]}
          />
        </Box>

        <Box sx={{ width: { xs: '100%', sm: 130 } }}>
          <Dropdown
            value={filterStatus}
            onChange={(v) => {
              setFilterStatus(v);
              setPage(0);
            }}
            options={[{ value: 'ALL', label: 'All Statuses' }, ...masterData.riskStatuses.map((s) => ({ value: s, label: s }))]}
          />
        </Box>

        <Box sx={{ width: { xs: '100%', sm: 130 } }}>
          <Dropdown
            value={filterCategory}
            onChange={(v) => {
              setFilterCategory(v);
              setPage(0);
            }}
            options={[{ value: 'ALL', label: 'All Categories' }, ...masterData.categories.map((c) => ({ value: c, label: c }))]}
          />
        </Box>

        {(searchTerm || filterDept !== 'ALL' || filterRating !== 'ALL' || filterStatus !== 'ALL' || filterCategory !== 'ALL') && (
          <Button
            size="small"
            variant="text"
            onClick={() => {
              setSearchTerm('');
              setFilterDept('ALL');
              setFilterRating('ALL');
              setFilterStatus('ALL');
              setFilterCategory('ALL');
              setPage(0);
            }}
            sx={{ fontSize: '0.72rem', color: themeColor('#D32F2F'), px: 1 }}
          >
            Reset Filters
          </Button>
        )}
      </Paper>

      {/* Mobile card list */}
      {isMobile && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {pagedRisks.length === 0 ? (
            <Paper
              elevation={0}
              sx={{ p: 3, textAlign: 'center', border: themeColor('1px solid #E2E8F0', 'border'), borderRadius: 2, color: themeColor('#64748B') }}
            >
              <Typography variant="body2">No risks match your filter or search criteria.</Typography>
            </Paper>
          ) : (
            pagedRisks.map((risk) => {
              const overdue = isOverdue(risk.targetDate, risk.status);

              return (
                <Paper
                  key={risk.id}
                  elevation={0}
                  onClick={() => onOpenRisk(risk)}
                  sx={{
                    p: 1.5,
                    cursor: 'pointer',
                    border: themeColor('1px solid #E2E8F0', 'border'),
                    borderRadius: 2,
                    backgroundColor: themeColor('#FFFFFF', 'surface'),
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 800, color: themeColor('#034638'), fontSize: '0.8rem' }}>
                        {risk.riskId}
                      </Typography>
                      <Typography
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.78rem',
                          lineHeight: 1.3,
                          color: themeColor('#1E293B'),
                          mt: 0.25,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {richTextToPlainText(risk.riskDescription || risk.controlGap || '')}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      aria-label={`Actions for ${risk.riskId}`}
                      aria-haspopup="menu"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActionMenu({ anchorEl: e.currentTarget, risk });
                      }}
                      sx={{ p: 0.5, color: themeColor('#034638'), flexShrink: 0 }}
                    >
                      <MoreVertIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, mt: 1 }}>
                    <Chip rating={risk.riskRating} />
                    <Chip status={risk.status} />
                  </Box>

                  <Box sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 1.5, rowGap: 0.5, mt: 1, fontSize: '0.72rem' }}>
                    <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: 'inherit' }}>Target Date</Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontSize: 'inherit', fontWeight: overdue ? 700 : 500, color: themeColor(overdue ? '#8A1538' : '#334155') }}
                    >
                      {risk.targetDate || 'None'}
                      {overdue && ' (overdue)'}
                    </Typography>

                    <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: 'inherit' }}>Risk Owner</Typography>
                    <Typography variant="caption" sx={{ fontSize: 'inherit', fontWeight: 600, color: themeColor('#1E293B') }}>
                      {risk.riskOwner || 'None'}
                      {risk.secondaryRiskOwner && ` (2nd: ${risk.secondaryRiskOwner})`}
                    </Typography>

                    <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: 'inherit' }}>Action Owners</Typography>
                    <Typography variant="caption" sx={{ fontSize: 'inherit', color: themeColor('#334155') }}>
                      {risk.actionOwners && risk.actionOwners.length > 0 ? risk.actionOwners.join(', ') : 'None'}
                    </Typography>

                    <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: 'inherit' }}>Department</Typography>
                    <Typography variant="caption" sx={{ fontSize: 'inherit', color: themeColor('#475569') }}>
                      {risk.riskOwnerDepartment || 'None'}
                    </Typography>
                  </Box>
                </Paper>
              );
            })
          )}
        </Box>
      )}

      {/* Main Dense Table */}
      {!isMobile && (
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: themeColor('1px solid #E2E8F0', 'border'),
          borderRadius: 2,
          flexGrow: 1,
          maxHeight: 'calc(100vh - 220px)',
          overflowY: 'auto',
        }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 95 }}>Risk ID</TableCell>
              <TableCell sx={{ minWidth: 220 }}>Description & Control Gap</TableCell>
              <TableCell sx={{ width: 90 }}>Rating</TableCell>
              <TableCell sx={{ width: 100 }}>Status</TableCell>
              <TableCell sx={{ width: 100 }}>Target Date</TableCell>
              <TableCell sx={{ width: 130 }}>Risk Owner</TableCell>
              <TableCell sx={{ minWidth: 160 }}>Action Owners (Multiple)</TableCell>
              <TableCell sx={{ width: 110 }}>Department</TableCell>
              <TableCell sx={{ width: 95 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedRisks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 4, color: themeColor('#64748B') }}>
                  No risks match your filter or search criteria.
                </TableCell>
              </TableRow>
            ) : (
              pagedRisks.map((risk) => {
                const overdue = isOverdue(risk.targetDate, risk.status);

                return (
                  <TableRow
                    key={risk.id}
                    hover
                    onClick={() => onOpenRisk(risk)}
                    sx={{ cursor: 'pointer' }}
                  >
                    {/* Risk ID */}
                    <TableCell sx={{ fontWeight: 800, color: themeColor('#034638'), fontSize: '0.75rem' }}>
                      {risk.riskId}
                    </TableCell>

                    {/* Description */}
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.75rem', lineHeight: 1.25, color: themeColor('#1E293B') }}>
                        {richTextToPlainText(risk.riskDescription || risk.controlGap || '')}
                      </Typography>
                      {risk.controlGap && risk.riskDescription && (
                        <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.675rem', display: 'block', mt: 0.25 }} noWrap>
                          Gap: {richTextToPlainText(risk.controlGap)}
                        </Typography>
                      )}
                    </TableCell>

                    {/* Rating */}
                    <TableCell>
                      <Chip rating={risk.riskRating} />
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Chip status={risk.status} />
                    </TableCell>

                    {/* Target Date */}
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {overdue && (
                          <Tooltip title="Target Date has passed and risk remains open">
                            <EventBusyOutlinedIcon sx={{ fontSize: 14, color: themeColor('#8A1538') }} />
                          </Tooltip>
                        )}
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: overdue ? 700 : 500,
                            color: themeColor(overdue ? '#8A1538' : '#334155'),
                            fontSize: '0.72rem',
                          }}
                        >
                          {risk.targetDate || 'None'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Risk Owner */}
                    <TableCell sx={{ fontSize: '0.75rem', color: themeColor('#1E293B'), fontWeight: 600 }}>
                      <Box>
                        <span>{risk.riskOwner}</span>
                        {risk.secondaryRiskOwner && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: themeColor('#7B1FA2'),
                              display: 'block',
                              fontSize: '0.675rem',
                              fontWeight: 600,
                              lineHeight: 1.1,
                              mt: 0.25,
                            }}
                          >
                            2nd: {risk.secondaryRiskOwner}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>

                    {/* Action Owners - Multi User Support */}
                    <TableCell>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.25 }}>
                        {risk.actionOwners && risk.actionOwners.length > 0 ? (
                          risk.actionOwners.map((ao) => (
                            <Chip
                              key={ao}
                              label={ao}
                              size="small"
                              customBg={themeColor("#E8F5E9", 'surface')}
                              customColor={themeColor("#034638")}
                              sx={{ height: 18, fontSize: '0.65rem' }}
                            />
                          ))
                        ) : (
                          <Typography variant="caption" sx={{ color: themeColor('#9CA3AF') }}>None</Typography>
                        )}
                      </Box>
                    </TableCell>

                    {/* Department */}
                    <TableCell sx={{ fontSize: '0.72rem', color: themeColor('#475569') }}>
                      {risk.riskOwnerDepartment}
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="Actions">
                        <IconButton
                          size="small"
                          aria-label={`Actions for ${risk.riskId}`}
                          aria-haspopup="menu"
                          aria-controls={actionMenu?.risk.id === risk.id ? 'risk-actions-menu' : undefined}
                          aria-expanded={actionMenu?.risk.id === risk.id ? 'true' : undefined}
                          onClick={(e) => setActionMenu({ anchorEl: e.currentTarget, risk })}
                          sx={{ p: 0.5, color: themeColor('#034638') }}
                        >
                          <MoreVertIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      )}

      <Menu
        id="risk-actions-menu"
        anchorEl={actionMenu?.anchorEl ?? null}
        onClose={() => setActionMenu(null)}
        options={actionMenu ? [
          {
            key: 'edit',
            label: isAdmin ? 'Edit' : 'View',
            icon: isAdmin ? <EditOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />,
            onClick: () => onOpenRisk(actionMenu.risk),
          },
          ...(isAdmin ? [{
            key: 'delete',
            label: 'Delete',
            icon: <DeleteIcon fontSize="small" />,
            color: themeColor('#D32F2F'),
            onClick: () => setDeleteId(actionMenu.risk.id),
          }] : []),
          {
            key: 'updates',
            label: `Updates (${actionMenu.risk.comments?.length ?? 0})`,
            icon: <CommentOutlinedIcon fontSize="small" />,
            onClick: () => onOpenUpdates(actionMenu.risk),
          },
        ] : []}
      />

      {/* Pagination */}
      <TablePagination
        component="div"
        count={filteredRisks.length}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[5, 10, 25, 50]}
        sx={{
          borderTop: themeColor('1px solid #E2E8F0', 'border'),
          py: 0,
          '& .MuiTablePagination-toolbar': { minHeight: 36 },
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': { fontSize: '0.75rem' },
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Confirm Deletion"
        subtitle="This action cannot be undone"
        maxWidth="xs"
        sx={{
          '& .MuiDialogTitle-root': {
            p: '14px 20px',
            backgroundColor: themeColor('#FEE2E2', 'surface'),
            color: themeColor('#991B1B'),
            border: themeColor('1px solid #B91C1C', 'border'),
            '& .MuiTypography-root, & .MuiIconButton-root': { color: themeColor('#991B1B') },
            '& .MuiIconButton-root:hover': { backgroundColor: themeColor('#FECACA', 'surface') },
          },
          '& .MuiDialogContent-root': { p: 3 },
          '& .MuiDialogActions-root': { p: '14px 24px' },
        }}
        actions={
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 1.5, justifyContent: 'flex-end', width: '100%' }}>
            <Button variant="outlined" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="outlined"
              color="error"
              sx={{
                backgroundColor: themeColor('#FEE2E2', 'surface'),
                color: themeColor('#991B1B'),
                border: themeColor('1px solid #B91C1C', 'border'),
                '&:hover': { backgroundColor: themeColor('#FECACA', 'surface'), borderColor: themeColor('#991B1B', 'border') },
              }}
              onClick={() => {
                if (deleteId) {
                  onDeleteRisk(deleteId);
                  setDeleteId(null);
                }
              }}
            >
              Confirm Delete
            </Button>
          </Box>
        }
      >
        <Typography variant="body2" sx={{ color: themeColor('#374151') }}>
          Are you sure you want to permanently delete this risk record from the QFIT Risk Register?
        </Typography>
      </Dialog>
    </Box>
  );
};

export default RiskGridView;
