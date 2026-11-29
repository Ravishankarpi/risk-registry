import type { IEvidenceAttachment } from './IRiskItem';

export interface ICommentItem {
  id: string;
  riskId: string;
  author: string;
  authorEmail: string;
  authorRole: string;
  createdAt: string;
  comment: string;
  evidenceAttachments?: IEvidenceAttachment[]; // links and files posted with this update
  evidenceUrl?: string; // legacy, shown as an attachment of this update
  evidenceFileName?: string;
  category?: 'Update' | 'Evidence' | 'Decision' | 'General';
}
