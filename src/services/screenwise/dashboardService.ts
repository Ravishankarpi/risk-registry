import { IRiskItem, RiskRatingType, RiskStatusType } from '../../models';

export interface IDashboardStats {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  inProgress: number;
  accepted: number;
  closed: number;
  transferred: number;
  overdue: number;
  dueSoon: number;
  byDepartment: { name: string; count: number }[];
  byCategory: { name: string; count: number }[];
  byRating: { rating: RiskRatingType; count: number; color: string }[];
  byStatus: { status: RiskStatusType; count: number; color: string }[];
}

export class DashboardService {
  public static getStats(risks: IRiskItem[]): IDashboardStats {
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    let critical = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let inProgress = 0;
    let accepted = 0;
    let closed = 0;
    let transferred = 0;
    let overdue = 0;
    let dueSoon = 0;

    const deptMap: Record<string, number> = {};
    const catMap: Record<string, number> = {};

    risks.forEach((r) => {
      // Rating counts
      if (r.riskRating === 'Critical') critical++;
      else if (r.riskRating === 'High') high++;
      else if (r.riskRating === 'Medium') medium++;
      else if (r.riskRating === 'Low') low++;

      // Status counts
      if (r.status === 'In Progress') inProgress++;
      else if (r.status === 'Accepted') accepted++;
      else if (r.status === 'Closed') closed++;
      else if (r.status === 'Transferred') transferred++;

      // Department breakdown
      const dept = r.riskOwnerDepartment || 'Unassigned';
      deptMap[dept] = (deptMap[dept] || 0) + 1;

      // Category breakdown
      const cat = r.riskCategorization || 'General';
      catMap[cat] = (catMap[cat] || 0) + 1;

      // Target Date analysis (only if not Closed)
      if (r.status !== 'Closed' && r.targetDate) {
        const tDate = new Date(r.targetDate);
        if (!isNaN(tDate.getTime())) {
          if (tDate < now) {
            overdue++;
          } else if (tDate <= thirtyDaysFromNow) {
            dueSoon++;
          }
        }
      }
    });

    const byDepartment = Object.entries(deptMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const byCategory = Object.entries(catMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const byRating: { rating: RiskRatingType; count: number; color: string }[] = [
      { rating: 'Critical', count: critical, color: '#111827' },
      { rating: 'High', count: high, color: '#D32F2F' },
      { rating: 'Medium', count: medium, color: '#ED6C02' },
      { rating: 'Low', count: low, color: '#2E7D32' },
    ];

    const byStatus: { status: RiskStatusType; count: number; color: string }[] = [
      { status: 'In Progress', count: inProgress, color: '#0288D1' },
      { status: 'Accepted', count: accepted, color: '#7B1FA2' },
      { status: 'Transferred', count: transferred, color: '#8A1538' },
      { status: 'Closed', count: closed, color: '#64748B' },
    ];

    return {
      total: risks.length,
      critical,
      high,
      medium,
      low,
      inProgress,
      accepted,
      closed,
      transferred,
      overdue,
      dueSoon,
      byDepartment,
      byCategory,
      byRating,
      byStatus,
    };
  }
}
