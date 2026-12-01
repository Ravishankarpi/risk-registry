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
  IconButton,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WhatshotOutlinedIcon from '@mui/icons-material/WhatshotOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutlineOutlined';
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

interface ITrendRow {
  key: string;
  label: string;
  color: string;
  count: number;
  counts: number[];
  selected: boolean;
  onClick: () => void;
}

type TrendPeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';

const TREND_PERIODS: { value: TrendPeriod; label: string; count: number }[] = [
  { value: 'day', label: 'Day', count: 14 },
  { value: 'week', label: 'Week', count: 8 },
  { value: 'month', label: 'Month', count: 12 },
  { value: 'quarter', label: 'Quarter', count: 8 },
  { value: 'year', label: 'Year', count: 5 },
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// All period helpers work in UTC so that bucket keys match the date-only createdAt values.
const startOfPeriod = (d: Date, period: TrendPeriod): Date => {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const day = d.getUTCDate();
  switch (period) {
    case 'day':
      return new Date(Date.UTC(y, m, day));
    case 'week':
      return new Date(Date.UTC(y, m, day - ((d.getUTCDay() + 6) % 7)));
    case 'month':
      return new Date(Date.UTC(y, m, 1));
    case 'quarter':
      return new Date(Date.UTC(y, Math.floor(m / 3) * 3, 1));
    case 'year':
      return new Date(Date.UTC(y, 0, 1));
  }
};

const shiftPeriod = (d: Date, period: TrendPeriod, n: number): Date => {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const day = d.getUTCDate();
  switch (period) {
    case 'day':
      return new Date(Date.UTC(y, m, day + n));
    case 'week':
      return new Date(Date.UTC(y, m, day + 7 * n));
    case 'month':
      return new Date(Date.UTC(y, m + n, 1));
    case 'quarter':
      return new Date(Date.UTC(y, m + 3 * n, 1));
    case 'year':
      return new Date(Date.UTC(y + n, 0, 1));
  }
};

const periodLabel = (d: Date, period: TrendPeriod): string => {
  const mon = MONTH_NAMES[d.getUTCMonth()];
  switch (period) {
    case 'day':
      return String(d.getUTCDate());
    case 'week':
      return `${d.getUTCDate()} ${mon}`;
    case 'month':
      return mon;
    case 'quarter':
      return `Q${Math.floor(d.getUTCMonth() / 3) + 1} '${String(d.getUTCFullYear()).slice(2)}`;
    case 'year':
      return String(d.getUTCFullYear());
  }
};

const ROW_PLOT_HEIGHT = 40;
const ROW_LABEL_GAP = 16;

const TrendRows: React.FC<{ rows: ITrendRow[]; labels: string[] }> = ({ rows, labels }) => {
  const anySelected = rows.some((r) => r.selected);
  const max = Math.max(1, ...rows.flatMap((r) => r.counts));
  const n = labels.length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      {rows.map((row) => {
        const points = row.counts.map((v, i) => ({
          x: ((i + 0.5) / n) * 100,
          y: 100 - (v / max) * 100,
          v,
          label: labels[i],
        }));
        const line = points.map((p) => `${p.x},${p.y}`).join(' ');

        return (
          <Box
            key={row.key}
            onClick={row.onClick}
            sx={{
              display: 'grid',
              gridTemplateColumns: '96px 1fr',
              alignItems: 'center',
              gap: 1,
              cursor: 'pointer',
              opacity: anySelected && !row.selected ? 0.4 : 1,
              transition: 'opacity 0.2s ease',
              '&:hover': { opacity: 1 },
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontSize: '0.7rem', fontWeight: row.selected ? 800 : 700, color: '#1E293B' }}>
                {row.label}
              </Typography>
              <Typography sx={{ fontSize: '0.6rem', color: '#64748B' }}>{row.count} risks</Typography>
            </Box>
            <Box sx={{ position: 'relative', height: ROW_LABEL_GAP + ROW_PLOT_HEIGHT }}>
              <Box sx={{ position: 'absolute', left: 0, right: 0, top: ROW_LABEL_GAP, bottom: 0 }}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
                  <polygon points={`0,100 ${line} 100,100`} fill={row.color} fillOpacity={0.18} />
                  <polyline
                    points={line}
                    fill="none"
                    stroke={row.color}
                    strokeOpacity={0.65}
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                {points.map((p) => (
                  <React.Fragment key={p.x}>
                    <Box
                      title={`${p.label}: ${p.v}`}
                      sx={{
                        position: 'absolute',
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: row.color,
                        opacity: 0.75,
                        border: '1.5px solid #FFFFFF',
                        transform: 'translate(-50%, -50%)',
                      }}
                    />
                    <Typography
                      sx={{
                        position: 'absolute',
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        transform: 'translate(-50%, -140%)',
                        fontSize: '0.55rem',
                        fontWeight: 700,
                        color: row.color,
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {p.v}
                    </Typography>
                  </React.Fragment>
                ))}
              </Box>
            </Box>
          </Box>
        );
      })}
      <Box sx={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 1 }}>
        <Box />
        <Box sx={{ display: 'flex' }}>
          {labels.map((label, i) => (
            <Typography key={`${label}-${i}`} sx={{ flex: 1, textAlign: 'center', fontSize: '0.55rem', color: '#64748B', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {label}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );

};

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
  const [trendPeriod, setTrendPeriod] = useState<TrendPeriod>('month');
  const [rangeStart, setRangeStart] = useState(() => `${new Date().getFullYear()}-01-01`);
  const [rangeEnd, setRangeEnd] = useState(() => new Date().toISOString().slice(0, 10));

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

  const pctOf = (n: number) => (stats.total > 0 ? Math.round((n / stats.total) * 100) : 0);

  // Every period from the date range start to end, keeping only the most recent ones that fit the period's view.
  const trendBuckets = useMemo(() => {
    const cap = TREND_PERIODS.find((p) => p.value === trendPeriod)?.count ?? 12;
    const start = startOfPeriod(new Date(`${rangeStart}T00:00:00Z`), trendPeriod);
    const end = startOfPeriod(new Date(`${rangeEnd}T00:00:00Z`), trendPeriod);
    const buckets: Date[] = [];
    for (let b = start; !isNaN(end.getTime()) && b.getTime() <= end.getTime(); b = shiftPeriod(b, trendPeriod, 1)) {
      buckets.push(b);
    }
    return buckets.slice(-cap);
  }, [rangeStart, rangeEnd, trendPeriod]);

  const trendLabels = useMemo(() => trendBuckets.map((b) => periodLabel(b, trendPeriod)), [trendBuckets, trendPeriod]);

  const bucketCounts = (list: IRiskItem[]) => {
    const counts = new Map<string, number>();
    list.forEach((r) => {
      const d = new Date(`${(r.createdAt ?? '').slice(0, 10)}T00:00:00Z`);
      if (isNaN(d.getTime())) return;
      const key = startOfPeriod(d, trendPeriod).toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return trendBuckets.map((b) => counts.get(b.toISOString().slice(0, 10)) ?? 0);
  };

  const kpiTiles = [
    {
      key: 'critical',
      label: 'Critical',
      hint: 'P0 priority',
      value: stats.critical,
      color: '#111827',
      icon: <WhatshotOutlinedIcon />,
      active: selectedRating === 'Critical',
      onClick: () => {
        setSelectedRating(selectedRating === 'Critical' ? null : 'Critical');
        setSelectedStatus(null);
        setTargetDateFilter(null);
      },
    },
    {
      key: 'high',
      label: 'High Rating',
      hint: 'Escalate',
      value: stats.high,
      color: '#D32F2F',
      icon: <WarningAmberOutlinedIcon />,
      active: selectedRating === 'High',
      onClick: () => {
        setSelectedRating(selectedRating === 'High' ? null : 'High');
        setSelectedStatus(null);
        setTargetDateFilter(null);
      },
    },
    {
      key: 'medium',
      label: 'Medium',
      hint: 'Monitor closely',
      value: stats.medium,
      color: '#B45309',
      icon: <RemoveCircleOutlineIcon />,
      active: selectedRating === 'Medium',
      onClick: () => {
        setSelectedRating(selectedRating === 'Medium' ? null : 'Medium');
        setSelectedStatus(null);
        setTargetDateFilter(null);
      },
    },
    {
      key: 'low',
      label: 'Low Rating',
      hint: 'Under control',
      value: stats.low,
      color: '#15803D',
      icon: <CheckCircleOutlinedIcon />,
      active: selectedRating === 'Low',
      onClick: () => {
        setSelectedRating(selectedRating === 'Low' ? null : 'Low');
        setSelectedStatus(null);
        setTargetDateFilter(null);
      },
    },
    {
      key: 'inProgress',
      label: 'In Progress',
      hint: 'Mitigation active',
      value: stats.inProgress,
      color: '#0369A1',
      icon: <AutorenewIcon />,
      active: selectedStatus === 'In Progress',
      onClick: () => {
        setSelectedStatus(selectedStatus === 'In Progress' ? null : 'In Progress');
        setSelectedRating(null);
        setTargetDateFilter(null);
      },
    },
    {
      key: 'overdue',
      label: 'Overdue',
      hint: 'Target date passed',
      value: stats.overdue,
      color: '#8A1538',
      icon: <EventBusyOutlinedIcon />,
      active: targetDateFilter === 'overdue',
      onClick: () => {
        setTargetDateFilter(targetDateFilter === 'overdue' ? null : 'overdue');
        setSelectedRating(null);
        setSelectedStatus(null);
      },
    },
    {
      key: 'dueSoon',
      label: 'Due in 30 Days',
      hint: 'Approaching target date',
      value: stats.dueSoon,
      color: '#D97706',
      icon: <AccessTimeOutlinedIcon />,
      active: targetDateFilter === 'dueSoon',
      onClick: () => {
        setTargetDateFilter(targetDateFilter === 'dueSoon' ? null : 'dueSoon');
        setSelectedRating(null);
        setSelectedStatus(null);
      },
    },
  ];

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

      {/* KPI Overview - bento layout: hero summary + metric tiles */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(150px, 0.7fr) 3fr' }, gap: 1.25 }}>
        <Box
          onClick={clearFilters}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            borderRadius: 3,
            color: '#FFFFFF',
            background: 'linear-gradient(135deg, #034638 0%, #0B7A63 60%, #14B8A6 100%)',
            boxShadow: !hasActiveFilter ? '0 10px 24px rgba(3,70,56,0.28)' : '0 2px 6px rgba(3,70,56,0.15)',
            cursor: 'pointer',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 12px 28px rgba(3,70,56,0.3)' },
            '&::after': {
              content: '""',
              position: 'absolute',
              right: -36,
              top: -36,
              width: 130,
              height: 130,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 70%)',
            },
          }}
        >
          <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', opacity: 0.85 }}>
            Total In View
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, mt: 0.5 }}>
            <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1 }}>{stats.total}</Typography>
            <TrendingUpIcon sx={{ fontSize: 18, mb: 0.25, opacity: 0.9 }} />
          </Box>
          <Typography sx={{ fontSize: '0.65rem', opacity: 0.8, mt: 0.75 }}>
            {hasActiveFilter ? 'Filtered view · click to reset' : 'All risks · click to filter'}
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1 }}>
          {kpiTiles.map((t) => (
            <Box
              key={t.key}
              onClick={t.onClick}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                p: '11px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                borderRadius: 3,
                background: t.active ? `linear-gradient(160deg, ${t.color}1A 0%, #FFFFFF 75%)` : '#FFFFFF',
                border: `1px solid ${t.active ? t.color : '#E2E8F0'}`,
                boxShadow: t.active ? `0 8px 20px ${t.color}26` : '0 1px 2px rgba(15,23,42,0.04)',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 10px 20px ${t.color}1F` },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 12,
                  bottom: 12,
                  width: 3,
                  borderRadius: 2,
                  backgroundColor: t.color,
                },
              }}
            >
              <Box
                sx={{
                  width: 26,
                  height: 26,
                  flexShrink: 0,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: `${t.color}14`,
                  color: t.color,
                  '& svg': { fontSize: 14 },
                }}
              >
                {t.icon}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.2 }}>{t.label}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
                  <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: t.color, lineHeight: 1.2 }}>{t.value}</Typography>
                  <Typography noWrap sx={{ fontSize: '0.6rem', color: '#64748B' }}>{t.hint}</Typography>
                </Box>
              </Box>
              <Typography
                sx={{ fontSize: '0.6rem', fontWeight: 700, color: t.color, backgroundColor: `${t.color}14`, px: 0.6, py: 0.2, borderRadius: 1, alignSelf: 'flex-start' }}
              >
                {pctOf(t.value)}%
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Interactive Charts & Breakdown Grid */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TextField
            type="date"
            size="small"
            label="From"
            value={rangeStart}
            onChange={(e) => e.target.value && setRangeStart(e.target.value)}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: rangeEnd } }}
            sx={{ '& .MuiInputBase-input': { fontSize: '0.75rem', py: 0.75 } }}
          />
          <TextField
            type="date"
            size="small"
            label="To"
            value={rangeEnd}
            onChange={(e) => e.target.value && setRangeEnd(e.target.value)}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: rangeStart } }}
            sx={{ '& .MuiInputBase-input': { fontSize: '0.75rem', py: 0.75 } }}
          />
        </Box>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={trendPeriod}
          onChange={(_, value: TrendPeriod | null) => {
            if (value) setTrendPeriod(value);
          }}
          sx={{
            '& .MuiToggleButton-root': {
              textTransform: 'none',
              fontSize: '0.7rem',
              fontWeight: 600,
              px: 1.25,
              py: 0.25,
              color: '#475569',
              borderColor: '#E2E8F0',
              '&.Mui-selected': { backgroundColor: '#E0F2FE', color: '#0369A1' },
            },
          }}
        >
          {TREND_PERIODS.map((p) => (
            <ToggleButton key={p.value} value={p.value}>
              {p.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.5fr 1.5fr 1fr' }, gap: 1.25 }}>
        {/* Risk Rating Distribution Card */}
        <Card title="Risk Rating" subtitle="Click a row to filter table below">
          <TrendRows
            labels={trendLabels}
            rows={stats.byRating.map((item) => ({
              key: item.rating,
              label: item.rating,
              color: item.color,
              count: item.count,
              counts: bucketCounts(risks.filter((r) => r.riskRating === item.rating)),
              selected: selectedRating === item.rating,
              onClick: () => setSelectedRating(selectedRating === item.rating ? null : item.rating),
            }))}
          />
        </Card>

        {/* Risk Status Distribution */}
        <Card title="Risk Status" subtitle="Click a row to filter records">
          <TrendRows
            labels={trendLabels}
            rows={stats.byStatus.map((item) => ({
              key: item.status,
              label: item.status,
              color: item.color,
              count: item.count,
              counts: bucketCounts(risks.filter((r) => r.status === item.status)),
              selected: selectedStatus === item.status,
              onClick: () => setSelectedStatus(selectedStatus === item.status ? null : item.status),
            }))}
          />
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
