import { RiskRatingType } from '../../models';

/**
 * Reads the 1-5 score from a Likelihood/Impact master option, e.g. "4 - High" -> 4.
 */
export const parseRiskScore = (option?: string | null): number | null => {
  const match = /^\s*([1-5])\s*-/.exec(option || '');
  return match ? Number(match[1]) : null;
};

/**
 * Inherent Risk Rating = Likelihood x Impact (COO-IT-PRO-011 Rev 05).
 * Bands on the 1-25 score: Low 1-5, Medium 6-10, High 11-16, Critical 17-25.
 * Returns null when either option has no valid score.
 */
export const calculateRiskRating = (likelihood?: string | null, impact?: string | null): RiskRatingType | null => {
  const l = parseRiskScore(likelihood);
  const i = parseRiskScore(impact);
  if (l === null || i === null) return null;

  const score = l * i;
  if (score >= 17) return 'Critical';
  if (score >= 11) return 'High';
  if (score >= 6) return 'Medium';
  return 'Low';
};
