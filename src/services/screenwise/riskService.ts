import { IRiskItem, IUser, UserRole, ICommentItem, ITargetDateHistory, IEvidenceAttachment } from '../../models';
import { isRichTextEmpty } from '../../control/richTextUtils';
import { StorageService } from '../common/storageService';
import { calculateRiskRating } from './riskRatingService';

export class RiskService {
  /**
   * Normalizes a user string (name or email) for case-insensitive, trimmed comparison
   */
  private static cleanStr(str?: string | null): string {
    return (str || '').toLowerCase().trim();
  }

  /**
   * Converts any format of actionOwners (string, comma-separated, array, null) into clean string array
   */
  public static normalizeActionOwners(raw: any): string[] {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      return raw.map((s) => String(s).trim()).filter(Boolean);
    }
    if (typeof raw === 'string') {
      return raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  }

  /**
   * Retrieves risks filtered by current role-based access control (RBAC):
   * - Admin: sees all risks
   * - Risk Owner: sees risks where they are the primary owner (or assigned)
   * - Secondary Owner: sees risks assigned to them as secondary owner (or action owner)
   * - Action Owner: sees risks where they are assigned as action owner (or secondary owner)
   */
  public static getRisks(user: IUser, role: UserRole): IRiskItem[] {
    const all = StorageService.getRisks();
    if (role === 'admin') {
      return all;
    }

    const userName = this.cleanStr(user.displayName);
    const userEmail = this.cleanStr(user.email);

    return all.filter((r) => {
      // 1. Primary Risk Owner match
      const roName = this.cleanStr(r.riskOwner);
      const roMatch =
        roName === userName ||
        (userEmail && roName === userEmail) ||
        (userName && roName.includes(userName)) ||
        (userName && userName.includes(roName));

      // 2. Secondary Risk Owner match
      const sroName = this.cleanStr(r.secondaryRiskOwner);
      const sroMatch =
        Boolean(sroName) &&
        (sroName === userName ||
          (userEmail && sroName === userEmail) ||
          (userName && sroName.includes(userName)) ||
          (userName && userName.includes(sroName)));

      // 3. Action Owner match (supports multiple users)
      const aoList = this.normalizeActionOwners(r.actionOwners);
      const aoMatch = aoList.some((ao) => {
        const cleanAo = this.cleanStr(ao);
        return (
          cleanAo === userName ||
          (userEmail && cleanAo === userEmail) ||
          (userName && cleanAo.includes(userName)) ||
          (userName && userName.includes(cleanAo))
        );
      });

      // Role specific filtering:
      // Any assigned business user (Risk Owner, Secondary Owner, or Action Owner)
      // will see all risks where they are designated as Risk Owner, Secondary Owner, or Action Owner.
      if (role === 'risk_owner') {
        return roMatch || sroMatch || aoMatch;
      }
      if (role === 'secondary_owner') {
        return sroMatch || aoMatch || roMatch;
      }
      if (role === 'action_owner') {
        return aoMatch || sroMatch || roMatch;
      }

      // Default fallback for any assigned business user
      return roMatch || sroMatch || aoMatch;
    });
  }

  public static getRiskById(id: string): IRiskItem | undefined {
    const all = StorageService.getRisks();
    return all.find((r) => r.id === id || r.riskId === id);
  }

  /**
   * Generates a new running Risk ID format: YYYY-R-XX (e.g. 2026-R01)
   */
  public static generateNextRiskId(): string {
    const all = StorageService.getRisks();
    const currentYear = new Date().getFullYear();
    const prefix = `${currentYear}-R`;
    const yearRisks = all.filter((r) => r.riskId?.startsWith(prefix));

    let highestNum = 0;
    yearRisks.forEach((r) => {
      const match = r.riskId.match(/-R(\d+)/);
      if (match && match[1]) {
        const n = parseInt(match[1], 10);
        if (n > highestNum) highestNum = n;
      }
    });

    const nextNum = highestNum + 1;
    return `${prefix}${nextNum < 10 ? '0' : ''}${nextNum}`;
  }

  /**
   * Creates or updates a risk item with role-based field restrictions:
   * - Only Admin can create new risks (BRD Table 6.2)
   * - Risk Owner can only edit Secondary Owner, Action Owners, and add updates/evidence
   * - Preserves and merges targetDateHistory properly so revisions are never lost
   */
  public static saveRisk(risk: IRiskItem, _user: IUser, role: UserRole): { success: boolean; message?: string } {
    const all = StorageService.getRisks();
    const isNew = !risk.id || !all.some((r) => r.id === risk.id);

    // Inherent Risk Rating is always derived from Likelihood x Impact
    const derivedRating = calculateRiskRating(risk.likelihood, risk.impact);
    if (derivedRating) {
      risk = { ...risk, riskRating: derivedRating };
    }

    // Normalize actionOwners to ensure clean array of strings
    const cleanActionOwners = this.normalizeActionOwners(risk.actionOwners);

    if (isNew) {
      if (role !== 'admin') {
        return { success: false, message: 'Only Administrators have permission to create new risks.' };
      }
      const newId = `risk-${Date.now()}`;
      const newRisk: IRiskItem = {
        ...risk,
        actionOwners: cleanActionOwners,
        id: newId,
        riskId: risk.riskId || this.generateNextRiskId(),
        // Updates posted before the first save were built without the record id
        comments: (risk.comments || []).map((c) => ({ ...c, riskId: newId })),
        targetDateHistory: risk.targetDateHistory || [],
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
      };
      all.unshift(newRisk);
      StorageService.saveRisks(all);
      return { success: true };
    }

    // Existing risk update
    const index = all.findIndex((r) => r.id === risk.id);
    if (index === -1) {
      return { success: false, message: 'Risk record not found.' };
    }

    const existing = all[index];

    // Safely merge target date histories so newly added entries in either risk or existing are kept
    const mergedHistoryMap = new Map<string, ITargetDateHistory>();
    (existing.targetDateHistory || []).forEach((h) => mergedHistoryMap.set(h.id, h));
    (risk.targetDateHistory || []).forEach((h) => mergedHistoryMap.set(h.id, h));
    const mergedHistory = Array.from(mergedHistoryMap.values()).sort((a, b) => b.id.localeCompare(a.id));

    if (role === 'admin') {
      // Admin has full edit privileges
      all[index] = {
        ...existing,
        ...risk,
        actionOwners: cleanActionOwners,
        targetDateHistory: mergedHistory,
        updatedAt: new Date().toISOString().split('T')[0],
      };
    } else if (role === 'risk_owner') {
      // Risk Owner can only modify Secondary Risk Owner and Action Owners
      all[index] = {
        ...existing,
        secondaryRiskOwner: risk.secondaryRiskOwner,
        actionOwners: cleanActionOwners,
        targetDateHistory: mergedHistory,
        updatedAt: new Date().toISOString().split('T')[0],
      };
    } else {
      return { success: false, message: 'You do not have permission to edit core risk details.' };
    }

    StorageService.saveRisks(all);
    return { success: true };
  }

  public static deleteRisk(id: string, role: UserRole): { success: boolean; message?: string } {
    if (role !== 'admin') {
      return { success: false, message: 'Only Administrators can delete risk records.' };
    }
    const all = StorageService.getRisks();
    const filtered = all.filter((r) => r.id !== id);
    StorageService.saveRisks(filtered);
    return { success: true };
  }

  /**
   * Adds an update/comment entry. Replaces ambiguous comments with structured
   * Who, When, What + Evidence attachment history.
   * Visible to everyone who has access to that risk.
   */
  public static addComment(
    riskId: string,
    commentText: string,
    user: IUser,
    role: UserRole,
    category: 'Update' | 'Evidence' | 'Decision' | 'General' = 'Update',
    evidenceAttachments: IEvidenceAttachment[] = []
  ): { success: boolean; comment?: ICommentItem } {
    const all = StorageService.getRisks();
    const risk = all.find((r) => r.id === riskId);
    if (!risk) return { success: false };

    const newComment = this.buildComment(riskId, commentText, user, role, category, evidenceAttachments);
    risk.comments = [newComment, ...(risk.comments || [])];
    risk.updatedAt = new Date().toISOString().split('T')[0];

    StorageService.saveRisks(all);
    return { success: true, comment: newComment };
  }

  /** Builds a Who/When/What update entry without saving it (used for unsaved new risks too). */
  public static buildComment(
    riskId: string,
    commentText: string,
    user: IUser,
    role: UserRole,
    category: 'Update' | 'Evidence' | 'Decision' | 'General' = 'Update',
    evidenceAttachments: IEvidenceAttachment[] = []
  ): ICommentItem {
    const roleLabelMap: Record<UserRole, string> = {
      admin: 'Administrator',
      risk_owner: 'Risk Owner',
      secondary_owner: 'Secondary Risk Owner',
      action_owner: 'Action Owner',
    };

    return {
      id: `comm-${Date.now()}`,
      riskId,
      author: user.displayName,
      authorEmail: user.email,
      authorRole: roleLabelMap[role],
      createdAt: this.timestamp(),
      comment: commentText,
      category,
      evidenceAttachments,
    };
  }

  private static timestamp(): string {
    return new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  /**
   * Risk-level evidence (Ownership tab). Includes the legacy single evidence URL on the risk.
   * Attachments posted with an update belong to that update; see getCommentEvidence.
   */
  public static getEvidenceAttachments(risk: IRiskItem): IEvidenceAttachment[] {
    const list = [...(risk.evidenceAttachments || [])];

    if (risk.evidence && !list.some((a) => a.url === risk.evidence)) {
      list.push({
        id: `ev-legacy-${risk.id}`,
        type: 'link',
        name: 'Primary Evidence Document',
        url: risk.evidence,
        addedBy: '',
        addedAt: risk.createdAt || '',
      });
    }

    return list;
  }

  /** Attachments posted with a specific update, including the legacy single URL on that update. */
  public static getCommentEvidence(comment: ICommentItem): IEvidenceAttachment[] {
    const list = [...(comment.evidenceAttachments || [])];

    if (comment.evidenceUrl && !list.some((a) => a.url === comment.evidenceUrl)) {
      list.push({
        id: `ev-legacy-${comment.id}`,
        type: 'link',
        name: comment.evidenceFileName || 'Attached Evidence Document',
        url: comment.evidenceUrl,
        addedBy: comment.author,
        addedAt: comment.createdAt,
      });
    }

    return list;
  }

  public static addEvidence(
    riskId: string,
    attachment: Pick<IEvidenceAttachment, 'type' | 'name' | 'url'>,
    user: IUser
  ): { success: boolean; attachments?: IEvidenceAttachment[] } {
    const all = StorageService.getRisks();
    const risk = all.find((r) => r.id === riskId);
    if (!risk) return { success: false };

    const newAttachment = this.buildEvidenceAttachment(attachment, user);
    return this.storeEvidence(all, risk, [...this.getEvidenceAttachments(risk), newAttachment]);
  }

  /** Builds an evidence attachment without saving it (used for unsaved new risks too). */
  public static buildEvidenceAttachment(
    attachment: Pick<IEvidenceAttachment, 'type' | 'name' | 'url'>,
    user: IUser
  ): IEvidenceAttachment {
    return {
      ...attachment,
      id: `ev-${Date.now()}`,
      addedBy: user.displayName,
      addedAt: this.timestamp(),
    };
  }

  public static removeEvidence(
    riskId: string,
    attachmentId: string
  ): { success: boolean; attachments?: IEvidenceAttachment[] } {
    const all = StorageService.getRisks();
    const risk = all.find((r) => r.id === riskId);
    if (!risk) return { success: false };

    const remaining = this.getEvidenceAttachments(risk).filter((a) => a.id !== attachmentId);
    return this.storeEvidence(all, risk, remaining);
  }

  /** Writes the full risk-level attachment list and clears the legacy single URL so it is migrated once. */
  private static storeEvidence(
    all: IRiskItem[],
    risk: IRiskItem,
    attachments: IEvidenceAttachment[]
  ): { success: boolean; attachments: IEvidenceAttachment[] } {
    risk.evidenceAttachments = attachments;
    risk.evidence = undefined;
    risk.updatedAt = new Date().toISOString().split('T')[0];
    StorageService.saveRisks(all);
    return { success: true, attachments };
  }


  /**
   * Target Date Change workflow:
   * Only Administrator can change target date.
   * Prompts and records previous date, new date, change reason, actor, and timestamp.
   * Strictly visible ONLY to Admin.
   */
  public static updateTargetDate(
    riskId: string,
    newDate: string,
    changeReason: string,
    user: IUser,
    role: UserRole
  ): { success: boolean; message?: string; historyEntry?: ITargetDateHistory } {
    if (role !== 'admin') {
      return { success: false, message: 'Target Date can only be modified by an ITGS Administrator.' };
    }

    if (!changeReason || isRichTextEmpty(changeReason)) {
      return { success: false, message: 'A reason/remarks for changing the Target Date is mandatory.' };
    }

    const all = StorageService.getRisks();
    const risk = all.find((r) => r.id === riskId);
    if (!risk) return { success: false, message: 'Risk record not found.' };

    const previousDate = risk.targetDate || 'Not Set';
    const historyEntry: ITargetDateHistory = {
      id: `tdh-${Date.now()}`,
      riskId,
      previousDate,
      newDate,
      changeReason: changeReason.trim(),
      changedBy: user.displayName,
      changedByEmail: user.email,
      changedAt: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    risk.targetDate = newDate;
    risk.targetDateHistory = [historyEntry, ...(risk.targetDateHistory || [])];
    risk.updatedAt = new Date().toISOString().split('T')[0];

    StorageService.saveRisks(all);
    return { success: true, historyEntry };
  }
}
