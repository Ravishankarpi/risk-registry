import React, { useState, useMemo } from 'react';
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
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { IRiskItem, ITargetDateHistory } from '../../models';
import { Button, TextField, Chip, RichTextView, richTextToPlainText } from '../../control';
import { themeColor } from '../../theme/theme';

export interface ITargetDateAuditViewProps {
  risks: IRiskItem[];
  onOpenRisk: (risk: IRiskItem) => void;
}

export const TargetDateAuditView: React.FC<ITargetDateAuditViewProps> = ({ risks, onOpenRisk }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Flatten all target date histories across all risks
  const auditEntries = useMemo(() => {
    const list: (ITargetDateHistory & { riskDescription: string; riskOwner: string; department: string; riskObj: IRiskItem })[] = [];

    risks.forEach((r) => {
      if (r.targetDateHistory && r.targetDateHistory.length > 0) {
        r.targetDateHistory.forEach((h) => {
          list.push({
            ...h,
            riskDescription: richTextToPlainText(r.riskDescription || r.controlGap || ''),
            riskOwner: r.riskOwner,
            department: r.riskOwnerDepartment,
            riskObj: r,
          });
        });
      }
    });

    // Sort newest first
    return list.sort((a, b) => b.id.localeCompare(a.id));
  }, [risks]);

  const filtered = useMemo(() => {
    return auditEntries.filter((item) => {
      const match =
        searchTerm === '' ||
        item.riskId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        richTextToPlainText(item.changeReason || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.changedBy?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.department?.toLowerCase().includes(searchTerm.toLowerCase());
      return match;
    });
  }, [auditEntries, searchTerm]);

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.25, height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h2" sx={{ fontSize: '1.15rem', fontWeight: 700, color: themeColor('#8A1538') }}>
              Target Date Revision Audit Trail
            </Typography>
            <Chip label="Admin Only" customBg={themeColor("#FCE4EC", 'surface')} customColor={themeColor("#8A1538")} size="small" />
          </Box>
          <Typography variant="caption" sx={{ color: themeColor('#53565A'), fontSize: '0.72rem' }}>
            Consolidated history of all Target Date revisions, old/new dates, reasons, and actors across the entire QFIT Risk Register.
          </Typography>
        </Box>
      </Box>

      {/* Filter / Search Bar */}
      <Paper elevation={0} sx={{ p: 1, border: themeColor('1px solid #E2E8F0', 'border'), borderRadius: 2, display: 'flex', gap: 1, alignItems: 'center' }}>
        <Box sx={{ width: { xs: '100%', sm: 300 } }}>
          <TextField
            placeholder="Search by Risk ID, reason, changed by..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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
        <Chip
          label={`${filtered.length} Revisions Recorded`}
          size="small"
          customBg={themeColor("#E8F5E9", 'surface')}
          customColor={themeColor("#034638")}
        />
      </Paper>

      {/* Audit Log Table */}
      <TableContainer component={Paper} elevation={0} sx={{ border: themeColor('1px solid #E2E8F0', 'border'), borderRadius: 2, flexGrow: 1 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 100 }}>Risk ID</TableCell>
              <TableCell sx={{ width: 110 }}>Previous Date</TableCell>
              <TableCell sx={{ width: 110 }}>New Date</TableCell>
              <TableCell sx={{ minWidth: 250 }}>Revision Reason / Remarks</TableCell>
              <TableCell sx={{ width: 150 }}>Changed By</TableCell>
              <TableCell sx={{ width: 140 }}>Changed Date & Time</TableCell>
              <TableCell sx={{ width: 110 }}>Department</TableCell>
              <TableCell sx={{ width: 80 }} align="center">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4, color: themeColor('#94A3B8') }}>
                  No target date revisions match your search.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => (
                <TableRow
                  key={item.id}
                  hover
                  onClick={() => onOpenRisk(item.riskObj)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell sx={{ fontWeight: 800, color: themeColor('#034638'), fontSize: '0.75rem' }}>
                    {item.riskId}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.75rem', color: themeColor('#64748B'), textDecoration: 'line-through' }}>
                    {item.previousDate}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: themeColor('#034638') }}>
                    {item.newDate}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.75rem', color: themeColor('#1E293B'), fontWeight: 500 }}>
                    <RichTextView value={item.changeReason} />
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.72rem', color: themeColor('#334155') }}>
                    {item.changedBy}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.7rem', color: themeColor('#64748B') }}>
                    {item.changedAt}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.72rem', color: themeColor('#475569') }}>
                    {item.department}
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      variant="text"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenRisk(item.riskObj);
                      }}
                      sx={{ fontSize: '0.7rem', color: themeColor('#034638') }}
                    >
                      View Risk
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default TargetDateAuditView;
