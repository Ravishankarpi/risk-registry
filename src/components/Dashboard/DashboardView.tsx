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
  LinearProgress,
  IconButton,
} from '@mui/material';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { IRiskItem, IUser, UserRole, RiskRatingType, RiskStatusType } from '../../models';
import { DashboardService, ExportService } from '../../services';
import { Button, Card, Chip, Tooltip, richTextToPlainText } from '../../control';

export interface IDashboardViewProps {
  risks: IRiskItem[];
  currentUser: IUser;
  currentRole: UserRole;
  onOpenRisk: (risk: IRiskItem) => void;
  onNavigateToRegister: () => void;
}

export const DashboardView: React.FC<IDashboardViewProps> = ({
  risks,
  currentUser,
  currentRole,
  onOpenRisk,
  onNavigateToRegister,
}) => {
  const isAdmin = currentRole === 'admin';
  const stats = useMemo(() => DashboardService.getStats(risks), [risks]);

  // Active filter state from clicking chart segments or KPI cards
  const [selectedRating, setSelectedRating] = useState<RiskRatingType | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<RiskStatusType | null>(null);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [targetDateFilter, setTargetDateFilter] = useState<'overdue' | 'dueSoon' | null>(null);

  // Compute filtered risks for drill-down table
  const filteredRisks = useMemo(() => {
    let result = [...risks];
    const now = new Date();
    const thirtyDays = new Date();
    thirtyDays.setDate(now.getDate() + 30);

    if (selectedRating) {
      result = result.filter((r) => r.riskRating === selectedRating);
    }
    if (selectedStatus) {
      result = result.filter((r) => r.status === selectedStatus);
    }
    if (selectedDept) {
      result = result.filter((r) => r.riskOwnerDepartment === selectedDept);
    }
    if (targetDateFilter === 'overdue') {
      result = result.filter((r) => {
        if (r.status === 'Closed' || !r.targetDate) return false;
        const d = new Date(r.targetDate);
        return !isNaN(d.getTime()) && d < now;
      });
    } else if (targetDateFilter === 'dueSoon') {
      result = result.filter((r) => {
        if (r.status === 'Closed' || !r.targetDate) return false;
        const d = new Date(r.targetDate);
        return !isNaN(d.getTime()) && d >= now && d <= thirtyDays;
      });
    }

    return result;
  }, [risks, selectedRating, selectedStatus, selectedDept, targetDateFilter]);

  const hasActiveFilter = Boolean(selectedRating || selectedStatus || selectedDept || targetDateFilter);

  const clearFilters = () => {
    setSelectedRating(null);
    setSelectedStatus(null);
    setSelectedDept(null);
    setTargetDateFilter(null);
  };

  const handleExport = () => {
    ExportService.exportRisksToCSV(filteredRisks, `QFIT_Risks_${currentRole}.csv`);
  };

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.25, height: '100%', overflowY: 'auto' }}>
      {/* Top Banner & Context */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h2" sx={{ fontSize: '1.15rem', fontWeight: 700, color: '#034638', display: 'flex', alignItems: 'center', gap: 1 }}>
            {isAdmin ? 'QFIT Risk Governance Dashboard' : `My Assigned Risks Dashboard (${currentUser.displayName})`}
          </Typography>
          <Typography variant="caption" sx={{ color: '#53565A', fontSize: '0.72rem' }}>
            {isAdmin
              ? 'Real-time overview of all enterprise, operational, and technology risks across Qatar Foundation IT.'
              : `Showing risk records where you are assigned as ${currentRole.replace('_', ' ').toUpperCase()}. Click any metric to drill down.`}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFilter && (
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={clearFilters}
              startIcon={<FilterAltOffOutlinedIcon sx={{ fontSize: 16 }} />}
              sx={{ borderColor: '#CBD5E1', fontSize: '0.72rem' }}
            >
              Clear Drill-down
            </Button>
          )}
          <Button
            size="small"
            variant="contained"
            onClick={handleExport}
            startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
            sx={{ backgroundColor: '#034638', fontSize: '0.72rem' }}
          >
            Export to Excel
          </Button>
        </Box>
      </Box>

      {/* KPI Metric Cards Row - Super Compact */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 1 }}>
        {/* Total Risks */}
        <Box
          onClick={clearFilters}
          sx={{
            p: '8px 12px',
            backgroundColor: !hasActiveFilter ? '#E8F5E9' : '#FFFFFF',
            border: !hasActiveFilter ? '1.5px solid #034638' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
          }}
        >
          <Typography variant="caption" sx={{ color: '#034638', fontWeight: 600, fontSize: '0.7rem' }}>
            Total In View
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 0.25 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#034638', fontSize: '1.35rem' }}>
              {stats.total}
            </Typography>
            <TrendingUpIcon sx={{ fontSize: 18, color: '#034638' }} />
          </Box>
        </Box>

        {/* Critical Rating Card */}
        <Box
          onClick={() => {
            setSelectedRating(selectedRating === 'Critical' ? null : 'Critical');
            setSelectedStatus(null);
            setTargetDateFilter(null);
          }}
          sx={{
            p: '8px 12px',
            backgroundColor: selectedRating === 'Critical' ? '#111827' : '#FFFFFF',
            color: selectedRating === 'Critical' ? '#FFFFFF' : '#111827',
            border: selectedRating === 'Critical' ? '1.5px solid #000000' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.08)' },
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.7rem' }}>
            Critical
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 0.25 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, fontSize: '1.35rem' }}>
              {stats.critical}
            </Typography>
            <Chip
              label="P0"
              size="small"
              customBg={selectedRating === 'Critical' ? 'rgba(255,255,255,0.2)' : '#111827'}
              customColor="#FFFFFF"
              sx={{ height: 16, fontSize: '0.6rem' }}
            />
          </Box>
        </Box>

        {/* High Rating Card */}
        <Box
          onClick={() => {
            setSelectedRating(selectedRating === 'High' ? null : 'High');
            setSelectedStatus(null);
            setTargetDateFilter(null);
          }}
          sx={{
            p: '8px 12px',
            backgroundColor: selectedRating === 'High' ? '#FEE2E2' : '#FFFFFF',
            border: selectedRating === 'High' ? '1.5px solid #D32F2F' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
          }}
        >
          <Typography variant="caption" sx={{ color: '#D32F2F', fontWeight: 700, fontSize: '0.7rem' }}>
            High Rating
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 0.25 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#D32F2F', fontSize: '1.35rem' }}>
              {stats.high}
            </Typography>
            <WarningAmberOutlinedIcon sx={{ fontSize: 18, color: '#D32F2F' }} />
          </Box>
        </Box>

        {/* Medium Rating Card */}
        <Box
          onClick={() => {
            setSelectedRating(selectedRating === 'Medium' ? null : 'Medium');
            setSelectedStatus(null);
            setTargetDateFilter(null);
          }}
          sx={{
            p: '8px 12px',
            backgroundColor: selectedRating === 'Medium' ? '#FEF3C7' : '#FFFFFF',
            border: selectedRating === 'Medium' ? '1.5px solid #ED6C02' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
          }}
        >
          <Typography variant="caption" sx={{ color: '#B45309', fontWeight: 700, fontSize: '0.7rem' }}>
            Medium
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 0.25 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#B45309', fontSize: '1.35rem' }}>
              {stats.medium}
            </Typography>
            <Chip label="Med" size="small" rating="Medium" sx={{ height: 16, fontSize: '0.6rem' }} />
          </Box>
        </Box>

        {/* Low Rating Card */}
        <Box
          onClick={() => {
            setSelectedRating(selectedRating === 'Low' ? null : 'Low');
            setSelectedStatus(null);
            setTargetDateFilter(null);
          }}
          sx={{
            p: '8px 12px',
            backgroundColor: selectedRating === 'Low' ? '#DCFCE7' : '#FFFFFF',
            border: selectedRating === 'Low' ? '1.5px solid #2E7D32' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
          }}
        >
          <Typography variant="caption" sx={{ color: '#15803D', fontWeight: 700, fontSize: '0.7rem' }}>
            Low Rating
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 0.25 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#15803D', fontSize: '1.35rem' }}>
              {stats.low}
            </Typography>
            <CheckCircleOutlinedIcon sx={{ fontSize: 18, color: '#15803D' }} />
          </Box>
        </Box>

        {/* In Progress Status */}
        <Box
          onClick={() => {
            setSelectedStatus(selectedStatus === 'In Progress' ? null : 'In Progress');
            setSelectedRating(null);
            setTargetDateFilter(null);
          }}
          sx={{
            p: '8px 12px',
            backgroundColor: selectedStatus === 'In Progress' ? '#E0F2FE' : '#FFFFFF',
            border: selectedStatus === 'In Progress' ? '1.5px solid #0288D1' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
          }}
        >
          <Typography variant="caption" sx={{ color: '#0369A1', fontWeight: 700, fontSize: '0.7rem' }}>
            In Progress
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#0369A1', fontSize: '1.35rem', mt: 0.25 }}>
            {stats.inProgress}
          </Typography>
        </Box>

        {/* Overdue / Target Date Warning Card */}
        <Box
          onClick={() => {
            setTargetDateFilter(targetDateFilter === 'overdue' ? null : 'overdue');
            setSelectedRating(null);
            setSelectedStatus(null);
          }}
          sx={{
            p: '8px 12px',
            backgroundColor: targetDateFilter === 'overdue' ? '#FEE2E2' : '#FFFFFF',
            border: targetDateFilter === 'overdue' ? '1.5px solid #8A1538' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="caption" sx={{ color: '#8A1538', fontWeight: 700, fontSize: '0.7rem' }}>
              Overdue Dates
            </Typography>
            <EventBusyOutlinedIcon sx={{ fontSize: 16, color: '#8A1538' }} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#8A1538', fontSize: '1.35rem', mt: 0.25 }}>
            {stats.overdue}
          </Typography>
        </Box>

        {/* Near Due Date Card (target date within the next 30 days) */}
        <Box
          onClick={() => {
            setTargetDateFilter(targetDateFilter === 'dueSoon' ? null : 'dueSoon');
            setSelectedRating(null);
            setSelectedStatus(null);
          }}
          sx={{
            p: '8px 12px',
            backgroundColor: targetDateFilter === 'dueSoon' ? '#FEF3C7' : '#FFFFFF',
            border: targetDateFilter === 'dueSoon' ? '1.5px solid #B45309' : '1px solid #E2E8F0',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="caption" sx={{ color: '#B45309', fontWeight: 700, fontSize: '0.7rem' }}>
              Near Due Dates
            </Typography>
            <AccessTimeOutlinedIcon sx={{ fontSize: 16, color: '#B45309' }} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#B45309', fontSize: '1.35rem', mt: 0.25 }}>
            {stats.dueSoon}
          </Typography>
        </Box>
      </Box>

      {/* Interactive Charts & Breakdown Grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1.2fr' }, gap: 1.25 }}>
        {/* Risk Rating Distribution Card */}
        <Card title="Risk Rating" subtitle="Click any rating bar to filter table below">
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {stats.byRating.map((item) => {
              const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
              const isSelected = selectedRating === item.rating;

              return (
                <Box
                  key={item.rating}
                  onClick={() => setSelectedRating(isSelected ? null : item.rating)}
                  sx={{
                    p: 0.5,
                    borderRadius: 1,
                    backgroundColor: isSelected ? 'rgba(3, 70, 56, 0.08)' : 'transparent',
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: '#F8FAF9' },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.25 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: item.color }} />
                      <Typography variant="body2" sx={{ fontWeight: isSelected ? 700 : 600, fontSize: '0.75rem' }}>
                        {item.rating}
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                      {item.count} ({pct}%)
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={pct}
                    sx={{
                      height: 5,
                      borderRadius: 2,
                      backgroundColor: '#E2E8F0',
                      '& .MuiLinearProgress-bar': { backgroundColor: item.color },
                    }}
                  />
                </Box>
              );
            })}
          </Box>
        </Card>

        {/* Risk Status Distribution */}
        <Card title="Risk Status" subtitle="Click any status to filter records">
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {stats.byStatus.map((item) => {
              const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
              const isSelected = selectedStatus === item.status;

              return (
                <Box
                  key={item.status}
                  onClick={() => setSelectedStatus(isSelected ? null : item.status)}
                  sx={{
                    p: 0.5,
                    borderRadius: 1,
                    backgroundColor: isSelected ? 'rgba(3, 70, 56, 0.08)' : 'transparent',
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: '#F8FAF9' },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.25 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: item.color }} />
                      <Typography variant="body2" sx={{ fontWeight: isSelected ? 700 : 600, fontSize: '0.75rem' }}>
                        {item.status}
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                      {item.count} ({pct}%)
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={pct}
                    sx={{
                      height: 5,
                      borderRadius: 2,
                      backgroundColor: '#E2E8F0',
                      '& .MuiLinearProgress-bar': { backgroundColor: item.color },
                    }}
                  />
                </Box>
              );
            })}
          </Box>
        </Card>

        {/* Department Breakdown */}
        <Card title="Department" subtitle="Click department to isolate risks">
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, maxHeight: 155, overflowY: 'auto' }}>
            {stats.byDepartment.map((item) => {
              const isSelected = selectedDept === item.name;
              return (
                <Box
                  key={item.name}
                  onClick={() => setSelectedDept(isSelected ? null : item.name)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: '3px 6px',
                    borderRadius: 1,
                    backgroundColor: isSelected ? '#E8F5E9' : 'transparent',
                    border: isSelected ? '1px solid #034638' : '1px solid transparent',
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: '#F1F7F4' },
                  }}
                >
                  <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: isSelected ? 700 : 500 }}>
                    {item.name}
                  </Typography>
                  <Chip
                    label={`${item.count} risks`}
                    size="small"
                    customBg={isSelected ? '#034638' : '#F1F5F9'}
                    customColor={isSelected ? '#FFFFFF' : '#334155'}
                    sx={{ height: 18, fontSize: '0.65rem' }}
                  />
                </Box>
              );
            })}
          </Box>
        </Card>
      </Box>

      {/* Drill-Down Risk Table Section (BRD 329: "Selecting a chart value or filter SHALL display the corresponding risk records in a list beneath the chart area") */}
      <Card
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span>Filtered Risks Drill-Down</span>
            <Chip
              label={`${filteredRisks.length} records`}
              size="small"
              customBg="#034638"
              customColor="#FFFFFF"
              sx={{ height: 18, fontSize: '0.65rem' }}
            />
            {hasActiveFilter && (
              <Typography variant="caption" sx={{ color: '#8A1538', fontWeight: 600, fontSize: '0.72rem' }}>
                (Filtered by: {[selectedRating, selectedStatus, selectedDept, targetDateFilter].filter(Boolean).join(', ')})
              </Typography>
            )}
          </Box>
        }
        action={
          <Button
            size="small"
            variant="text"
            onClick={onNavigateToRegister}
            endIcon={<OpenInNewOutlinedIcon sx={{ fontSize: 14 }} />}
            sx={{ fontSize: '0.72rem', color: '#034638' }}
          >
            Open Full Register
          </Button>
        }
        noPadding
      >
        <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 250, overflowY: 'auto' }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 90 }}>Risk ID</TableCell>
                <TableCell>Description & Control Gap</TableCell>
                <TableCell sx={{ width: 100 }}>Rating</TableCell>
                <TableCell sx={{ width: 100 }}>Status</TableCell>
                <TableCell sx={{ width: 130 }}>Risk Owner</TableCell>
                <TableCell sx={{ width: 160 }}>Action Owners</TableCell>
                <TableCell sx={{ width: 100 }}>Target Date</TableCell>
                <TableCell sx={{ width: 80 }} align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRisks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 3, color: '#64748B' }}>
                    No risk records match the active drill-down filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRisks.map((risk) => (
                  <TableRow
                    key={risk.id}
                    hover
                    onClick={() => onOpenRisk(risk)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell sx={{ fontWeight: 700, color: '#034638', fontSize: '0.75rem' }}>
                      {risk.riskId}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.75rem', lineHeight: 1.2 }}>
                        {richTextToPlainText(risk.riskDescription || risk.controlGap || '')}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.675rem', display: 'block' }}>
                        Dept: {risk.riskOwnerDepartment} • Cat: {risk.riskCategorization}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip rating={risk.riskRating} />
                    </TableCell>
                    <TableCell>
                      <Chip status={risk.status} />
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }}>
                      {risk.riskOwner}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.25 }}>
                        {risk.actionOwners && risk.actionOwners.length > 0 ? (
                          risk.actionOwners.map((ao) => (
                            <Chip
                              key={ao}
                              label={ao}
                              size="small"
                              customBg="#F1F5F9"
                              customColor="#334155"
                              sx={{ height: 18, fontSize: '0.65rem' }}
                            />
                          ))
                        ) : (
                          <Typography variant="caption" sx={{ color: '#9CA3AF' }}>Unassigned</Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.72rem', whiteSpace: 'nowrap' }}>
                      {risk.targetDate || 'None'}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="View / Edit Risk Details">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenRisk(risk);
                          }}
                          sx={{ p: 0.5, color: '#034638' }}
                        >
                          <OpenInNewOutlinedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default DashboardView;
