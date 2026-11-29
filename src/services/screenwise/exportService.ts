import { IRiskItem } from '../../models';
import { richTextToPlainText } from '../../control/richTextUtils';

export class ExportService {
  public static exportRisksToCSV(risks: IRiskItem[], filename = 'QFIT_Risk_Register.csv'): void {
    if (!risks || risks.length === 0) {
      alert('No risk records to export.');
      return;
    }

    const headers = [
      'Risk ID',
      'Source',
      'Associated Threats',
      'Control Gap',
      'Risk Description',
      'Categorization',
      'Likelihood',
      'Impact',
      'Risk Rating',
      'Action Required',
      'Risk Treatment Plan',
      'Target Date',
      'Completion Date',
      'Risk Owner',
      'Secondary Risk Owner',
      'Action Owners',
      'Department',
      'Residual Rating',
      'Status',
      'Transfer Details / ITGS Comments',
      'Latest Updates/Comments Count',
    ];

    const escapeCsv = (str: string | undefined | null): string => {
      if (str === undefined || str === null) return '""';
      const clean = String(str).replace(/"/g, '""').replace(/\r?\n/g, ' ');
      return `"${clean}"`;
    };

    const rows = risks.map((r) => [
      escapeCsv(r.riskId),
      escapeCsv(r.source),
      escapeCsv(r.associatedThreats?.join('; ') || ''),
      escapeCsv(richTextToPlainText(r.controlGap || '')),
      escapeCsv(richTextToPlainText(r.riskDescription || '')),
      escapeCsv(r.riskCategorization),
      escapeCsv(r.likelihood),
      escapeCsv(r.impact),
      escapeCsv(r.riskRating),
      escapeCsv(r.actionRequired),
      escapeCsv(richTextToPlainText(r.riskTreatmentPlan || '')),
      escapeCsv(r.targetDate),
      escapeCsv(r.completionDate || ''),
      escapeCsv(r.riskOwner),
      escapeCsv(r.secondaryRiskOwner || ''),
      escapeCsv(r.actionOwners?.join(', ') || ''),
      escapeCsv(r.riskOwnerDepartment),
      escapeCsv(r.residualRiskRating),
      escapeCsv(r.status),
      escapeCsv(richTextToPlainText(r.status === 'Transferred' ? r.transferDetails || '' : r.itgsComments || '')),
      escapeCsv(r.comments?.length ? `${r.comments.length} comments` : 'None'),
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
