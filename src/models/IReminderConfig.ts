export interface IEmailTemplate {
  subject: string;
  body: string;
  toRoles: string[];
  ccRoles: string[];
}

export interface IReminderConfig {
  intervalsInDays: number[]; // e.g. [90, 30, 14] for 3 months, 1 month, 2 weeks
  emailNotificationsEnabled: boolean;
  templates: {
    targetDateChanged: IEmailTemplate;
    deadlineReminder: IEmailTemplate;
    consolidatedAdminSummary: IEmailTemplate;
  };
  applicableSettings: {
    autoRiskIdPrefix: string;
    allowOverdueReminders: boolean;
    requireEvidenceForClosure: boolean;
  };
}
