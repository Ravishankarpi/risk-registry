import { ICommentItem } from './ICommentItem';
import { ITargetDateHistory } from './ITargetDateHistory';

export type RiskRatingType = 'Critical' | 'High' | 'Medium' | 'Low';
export type RiskStatusType = 'In Progress' | 'Accepted' | 'Closed' | 'Transferred';
export type ActionRequiredType = 'Mitigate' | 'Accept' | 'Transfer';

export interface IEvidenceAttachment {
  id: string;
  type: 'link' | 'file';
  name: string;
  url: string; // web link, or data URL for uploaded files (max 1 MB)
  addedBy: string;
  addedAt: string;
}

export interface IRiskItem {
  id: string; // internal unique key
  riskId: string; // e.g. 2021-R11, 2026-R01
  source: string;
  associatedThreats: string[];
  associatedThreatsOther?: string;
  controlGap: string;
  riskDescription: string;
  riskCategorization: string; // e.g. Process, Technology
  likelihood: string; // master option, e.g. "4 - High"
  impact: string; // master option, e.g. "5 - Critical"
  riskRating: RiskRatingType; // derived from likelihood x impact
  actionRequired: ActionRequiredType;
  riskTreatmentPlan: string;
  targetDate: string; // current active target date (YYYY-MM-DD or DD/MM/YYYY)
  completionDate?: string;
  riskOwner: string; // primary accountable person
  secondaryRiskOwner?: string; // optional secondary owner
  actionOwners: string[]; // multi-user support: "Action Owner allow multiple user"
  riskOwnerDepartment: string;
  residualRiskRating: 'High' | 'Medium' | 'Low';
  status: RiskStatusType;
  transferDetails?: string; // mandatory if status is Transferred
  itgsComments?: string;
  evidenceAttachments?: IEvidenceAttachment[];
  evidence?: string; // legacy single evidence URL, migrated into evidenceAttachments
  treatmentDate?: string;
  comments: ICommentItem[];
  targetDateHistory: ITargetDateHistory[]; // strictly Admin-visible only!
  createdAt: string;
  updatedAt: string;
}
