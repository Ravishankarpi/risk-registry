import { IUser, IMasterData, IReminderConfig, IRiskItem } from '../models';

export const MOCK_RISK_LIMIT = 500;
export const GENERATED_MOCK_PREFIX = 'risk-mock-';

export const INITIAL_USERS: IUser[] = [
  {
    id: 'user-admin',
    displayName: 'ITGS Administrator',
    email: 'itgs-admin@qf.org.qa',
    department: 'ITGSIM',
    jobTitle: 'Lead IT Governance & Security Specialist',
    defaultRole: 'admin',
    avatar: 'AD',
  },
  {
    id: 'user-ro-1',
    displayName: 'Abdulla Al-Emadi',
    email: 'aemadi@qf.org.qa',
    department: 'ITGSIM',
    jobTitle: 'Head of Enterprise Applications',
    defaultRole: 'risk_owner',
    avatar: 'AE',
  },
  {
    id: 'user-ro-2',
    displayName: 'Kaltham Al Thani',
    email: 'kaltham@qf.org.qa',
    department: 'ITS&S',
    jobTitle: 'Senior Systems Manager',
    defaultRole: 'risk_owner',
    avatar: 'KT',
  },
  {
    id: 'user-sro-1',
    displayName: 'Noura Al Sada',
    email: 'nsada@qf.org.qa',
    department: 'ITGSIM',
    jobTitle: 'Information Security Specialist',
    defaultRole: 'secondary_owner',
    avatar: 'NS',
  },
  {
    id: 'user-ao-1',
    displayName: 'Sekar Thangavel',
    email: 'sthangavel@qf.org.qa',
    department: 'ITGSIM',
    jobTitle: 'Senior Solution Analyst',
    defaultRole: 'action_owner',
    avatar: 'ST',
  },
  {
    id: 'user-ao-2',
    displayName: 'Fahad Al-Kuwari',
    email: 'fkuwari@qf.org.qa',
    department: 'CO-Security',
    jobTitle: 'Cyber Defense Analyst',
    defaultRole: 'action_owner',
    avatar: 'FK',
  },
  {
    id: 'user-ao-3',
    displayName: 'Oluwagbemiga T. Asaolu',
    email: 'oasaolu@qf.org.qa',
    department: 'ITGSIM',
    jobTitle: 'Senior IT Governance & Security Specialist',
    defaultRole: 'action_owner',
    avatar: 'OA',
  },
];

export const INITIAL_MASTER_DATA: IMasterData = {
  sources: [
    'IT Risk Assessment 2021',
    'IT Risk Assessment 2023',
    'Periodic Risk Assessment 2025',
    'External Audit 2025',
    'Internal Security Review',
    'Cloud Security Assessment',
  ],
  categories: ['Process', 'Technology', 'People & Governance', 'Third-Party / Vendor'],
  departments: [
    'ITGSIM',
    'ITS&S',
    'CPD',
    'CO-Security',
    'Enterprise Architecture',
    'Infrastructure & Cloud Operations',
    'Digital Solutions',
  ],
  associatedThreats: [
    'Malicious Code & Hacking',
    'Disgruntled, terminated employee & Hacking',
    'Ransomware Attack',
    'Data Breach / Unauthorized Data Disclosure',
    'System Outage / Service Interruption',
    'Inadequate Access Control / Privilege Creep',
    'Phishing & Social Engineering',
    'Other',
  ],
  riskRatings: ['Critical', 'High', 'Medium', 'Low'],
  likelihoods: ['1 - Almost Impossible', '2 - Low', '3 - Medium', '4 - High', '5 - Almost Certain'],
  impacts: ['1 - Low', '2 - Minor', '3 - Moderate', '4 - Major', '5 - Critical'],
  actionRequired: ['Mitigate', 'Accept', 'Transfer'],
  riskStatuses: ['In Progress', 'Accepted', 'Closed', 'Transferred'],
};

export const INITIAL_REMINDER_CONFIG: IReminderConfig = {
  intervalsInDays: [90, 30, 14], // 3 months, 1 month, 2 weeks before target date
  emailNotificationsEnabled: true,
  templates: {
    targetDateChanged: {
      subject: 'Risk [{Risk ID}] - Target Date Updated',
      body: 'Dear {Risk Owner},\n\nPlease be informed that the Target Date for Risk [{Risk ID}] has been revised from {Old Date} to {New Date} by {Changed By}.\n\nReason: {Change Reason}\n\nPlease click the link below to review details.',
      toRoles: ['Risk Owner'],
      ccRoles: ['Administrator', 'Secondary Risk Owner'],
    },
    deadlineReminder: {
      subject: 'Risk [{Risk ID}] - Target Date Reminder ({Interval})',
      body: 'Dear {Risk Owner} and Assigned Team,\n\nThis is a reminder that Risk [{Risk ID}] is approaching its target completion date on {Target Date}.\n\nTitle: {Risk Description}\nStatus: {Status}\n\nPlease update the risk progress and upload required evidence.',
      toRoles: ['Risk Owner', 'Action Owner'],
      ccRoles: ['Administrator'],
    },
    consolidatedAdminSummary: {
      subject: 'Risk Register - Upcoming Target Dates (Consolidated)',
      body: 'Attention ITGS Administrators,\n\nThe following risks are due within the next {Interval} across QFIT departments.\nTotal upcoming risks: {Count}.\n\nPlease inspect the admin dashboard for details.',
      toRoles: ['Administrator'],
      ccRoles: [],
    },
  },
  applicableSettings: {
    autoRiskIdPrefix: '2026-R',
    allowOverdueReminders: true,
    requireEvidenceForClosure: true,
  },
};

const SAMPLE_RISKS: IRiskItem[] = [
  {
    id: 'risk-1',
    riskId: '2021-R11',
    source: 'IT Risk Assessment 2021',
    associatedThreats: ['Malicious Code & Hacking'],
    controlGap: 'Application logs are not monitored by the SIEM tool while the integration of SIEM with ERP for application log monitoring is in progress.',
    riskDescription: 'Security incidents may go unnoticed or QF IT may not be able to conduct a Root Cause Analysis (RCA) for any suspicious activity.',
    riskCategorization: 'Technology',
    likelihood: '4 - High',
    impact: '4 - Major',
    riskRating: 'High',
    actionRequired: 'Mitigate',
    riskTreatmentPlan: "It is recommended to integrate all of the QF IT applications' logs with the SIEM solution.",
    targetDate: '2026-12-31',
    completionDate: '',
    riskOwner: 'Abdulla Al-Emadi',
    secondaryRiskOwner: 'Noura Al Sada',
    actionOwners: ['Sekar Thangavel', 'Fahad Al-Kuwari'],
    riskOwnerDepartment: 'ITGSIM',
    residualRiskRating: 'Low',
    status: 'Accepted',
    transferDetails: '',
    itgsComments: 'ED accepted the risk and changed the risk rating to medium pending next budget cycle.',
    evidence: 'https://qf.sharepoint.com/sites/it/evidence/siem-integration-plan.pdf',
    treatmentDate: '2024-01-17',
    comments: [
      {
        id: 'c1-1',
        riskId: '2021-R11',
        author: 'Abdulla Al-Emadi',
        authorEmail: 'aemadi@qf.org.qa',
        authorRole: 'Risk Owner',
        createdAt: '2022-03-01 10:15',
        comment: 'Plan in place for 5 below given critical applications: FAS, Powerschool, Hyperion, ECM, and Maktabi.',
        category: 'Update',
      },
      {
        id: 'c1-2',
        riskId: '2021-R11',
        author: 'Sekar Thangavel',
        authorEmail: 'sthangavel@qf.org.qa',
        authorRole: 'Action Owner',
        createdAt: '2022-10-30 14:20',
        comment: 'The project is in Progress. WAF logs are monitored by SOC. Audit logs and DB logs to be onboarded.',
        category: 'Update',
      },
      {
        id: 'c1-3',
        riskId: '2021-R11',
        author: 'ITGS Administrator',
        authorEmail: 'itgs-admin@qf.org.qa',
        authorRole: 'Administrator',
        createdAt: '2024-01-17 09:30',
        comment: 'All relevant logs related to applications, from Host, WAF, AD, and IDAM cover threats. To have application-specific monitoring, budget was requested. ED accepted residual risk.',
        evidenceUrl: 'https://qf.sharepoint.com/sites/it/evidence/ed-approval.pdf',
        evidenceFileName: 'ed-approval.pdf',
        category: 'Decision',
      },
    ],
    targetDateHistory: [
      {
        id: 'tdh-1-1',
        riskId: '2021-R11',
        previousDate: '2022-12-01',
        newDate: '2023-03-31',
        changeReason: 'Vendor onboarding delayed due to procurement contract renewals.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2022-11-20 11:00',
      },
      {
        id: 'tdh-1-2',
        riskId: '2021-R11',
        previousDate: '2023-03-31',
        newDate: '2023-06-30',
        changeReason: 'SIEM connector upgrade required before ERP ingestion.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2023-03-15 15:45',
      },
      {
        id: 'tdh-1-3',
        riskId: '2021-R11',
        previousDate: '2023-06-30',
        newDate: '2026-12-31',
        changeReason: 'Extended as per Executive Director risk acceptance and next financial year roadmap.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2024-01-17 10:12',
      },
    ],
    createdAt: '2021-11-15',
    updatedAt: '2026-01-17',
  },
  {
    id: 'risk-2',
    riskId: '2021-R31',
    source: 'IT Risk Assessment 2021',
    associatedThreats: ['Inadequate Access Control / Privilege Creep'],
    controlGap: 'Privileged user access reviews for core infrastructure were conducted semi-annually rather than quarterly.',
    riskDescription: 'Unintended access privileges might remain active after employee role transition.',
    riskCategorization: 'Process',
    likelihood: '3 - Medium',
    impact: '3 - Moderate',
    riskRating: 'Medium',
    actionRequired: 'Mitigate',
    riskTreatmentPlan: 'Automate quarterly access certification through Entra ID Identity Governance.',
    targetDate: '2025-12-30',
    completionDate: '2025-11-10',
    riskOwner: 'Abdulla Al-Emadi',
    secondaryRiskOwner: '',
    actionOwners: ['Sekar Thangavel'],
    riskOwnerDepartment: 'CPD',
    residualRiskRating: 'Low',
    status: 'Closed',
    transferDetails: '',
    itgsComments: 'Validated with quarterly Entra ID certification reports.',
    evidence: 'https://qf.sharepoint.com/sites/it/audit/access-review-q3.pdf',
    treatmentDate: '2025-11-10',
    comments: [
      {
        id: 'c2-1',
        riskId: '2021-R31',
        author: 'Sekar Thangavel',
        authorEmail: 'sthangavel@qf.org.qa',
        authorRole: 'Action Owner',
        createdAt: '2025-11-05 16:00',
        comment: 'Access review campaign completed. 100% certified by department heads.',
        evidenceUrl: 'https://qf.sharepoint.com/sites/it/audit/access-review-q3.pdf',
        category: 'Evidence',
      },
      {
        id: 'c2-2',
        riskId: '2021-R31',
        author: 'ITGS Administrator',
        authorEmail: 'itgs-admin@qf.org.qa',
        authorRole: 'Administrator',
        createdAt: '2025-11-10 11:30',
        comment: 'Evidence verified by ITGS. Risk marked Closed.',
        category: 'Decision',
      },
    ],
    targetDateHistory: [
      {
        id: 'tdh-2-1',
        riskId: '2021-R31',
        previousDate: '2023-12-31',
        newDate: '2024-12-31',
        changeReason: 'Tool implementation shifted to align with Microsoft E5 tenant migration.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2023-12-01 10:00',
      },
      {
        id: 'tdh-2-2',
        riskId: '2021-R31',
        previousDate: '2024-12-31',
        newDate: '2025-12-30',
        changeReason: 'Phased rollout across second wave entities.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2024-11-15 09:30',
      },
    ],
    createdAt: '2021-11-15',
    updatedAt: '2025-11-10',
  },
  {
    id: 'risk-3',
    riskId: '2021-R33',
    source: 'IT Risk Assessment 2021',
    associatedThreats: ['System Outage / Service Interruption'],
    controlGap: 'Disaster Recovery (DR) testing for secondary ERP database instance not executed in current fiscal cycle.',
    riskDescription: 'Failover time during unplanned primary database degradation could exceed the 4-hour RTO threshold.',
    riskCategorization: 'Process',
    likelihood: '3 - Medium',
    impact: '3 - Moderate',
    riskRating: 'Medium',
    actionRequired: 'Mitigate',
    riskTreatmentPlan: 'Perform comprehensive failover simulation drill in staging and update runbooks.',
    targetDate: '2026-09-30',
    completionDate: '',
    riskOwner: 'Abdulla Al-Emadi',
    secondaryRiskOwner: 'Noura Al Sada',
    actionOwners: ['Oluwagbemiga T. Asaolu', 'Fahad Al-Kuwari'],
    riskOwnerDepartment: 'ITGSIM',
    residualRiskRating: 'Low',
    status: 'In Progress',
    transferDetails: '',
    itgsComments: 'Drill scheduled for Q3 maintenance window.',
    treatmentDate: '',
    comments: [
      {
        id: 'c3-1',
        riskId: '2021-R33',
        author: 'Oluwagbemiga T. Asaolu',
        authorEmail: 'oasaolu@qf.org.qa',
        authorRole: 'Action Owner',
        createdAt: '2026-02-14 09:00',
        comment: 'Initial DR simulation script tested on staging cluster with 2.5 hour failover.',
        category: 'Update',
      },
    ],
    targetDateHistory: [
      {
        id: 'tdh-3-1',
        riskId: '2021-R33',
        previousDate: '2021-12-31',
        newDate: '2023-12-31',
        changeReason: 'Staging environment hardware refresh.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2021-12-05 14:00',
      },
      {
        id: 'tdh-3-2',
        riskId: '2021-R33',
        previousDate: '2023-12-31',
        newDate: '2024-12-31',
        changeReason: 'Data center migration window dependency.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2023-11-20 16:30',
      },
      {
        id: 'tdh-3-3',
        riskId: '2021-R33',
        previousDate: '2024-12-31',
        newDate: '2026-09-30',
        changeReason: 'Aligned with new Azure secondary region setup.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2024-12-10 10:15',
      },
    ],
    createdAt: '2021-11-15',
    updatedAt: '2026-02-14',
  },
  {
    id: 'risk-4',
    riskId: '2021-R36',
    source: 'IT Risk Assessment 2021',
    associatedThreats: ['Disgruntled, terminated employee & Hacking'],
    controlGap: 'Personal emails (e.g. Gmail, Yahoo, etc.) is accessible from the QF network.',
    riskDescription: 'Lack of security controls implemented for restricting access to personal emails may lead to information exchange without authorization of QF IT. This may further lead to loss of information.',
    riskCategorization: 'Process',
    likelihood: '3 - Medium',
    impact: '3 - Moderate',
    riskRating: 'Medium',
    actionRequired: 'Mitigate',
    riskTreatmentPlan: 'It is recommended to restrict/block the usage of the personal email of the employees on the QF IT user systems.',
    targetDate: '2026-11-30',
    completionDate: '',
    riskOwner: 'Kaltham Al Thani',
    secondaryRiskOwner: '',
    actionOwners: ['Sekar Thangavel'],
    riskOwnerDepartment: 'ITS&S',
    residualRiskRating: 'Low',
    status: 'Accepted',
    transferDetails: '',
    itgsComments: 'Assessing possibilities to restrict partially, excluding PUE.',
    treatmentDate: '2022-01-31',
    comments: [
      {
        id: 'c4-1',
        riskId: '2021-R36',
        author: 'Kaltham Al Thani',
        authorEmail: 'kaltham@qf.org.qa',
        authorRole: 'Risk Owner',
        createdAt: '2021-10-27 15:00',
        comment: 'Assessing and finding a solution for possibilities to restrict this partially, for example excluding PUE. If yes, what solution to be put in place.',
        category: 'Update',
      },
      {
        id: 'c4-2',
        riskId: '2021-R36',
        author: 'ITGS Administrator',
        authorEmail: 'itgs-admin@qf.org.qa',
        authorRole: 'Administrator',
        createdAt: '2022-01-31 11:20',
        comment: 'This is formally accepted by ED-IT pending technical policy updates across campus.',
        category: 'Decision',
      },
    ],
    targetDateHistory: [
      {
        id: 'tdh-4-1',
        riskId: '2021-R36',
        previousDate: '2021-04-01',
        newDate: '2026-11-30',
        changeReason: 'Extended based on campus-wide exception policy review by ED-IT.',
        changedBy: 'ITGS Administrator',
        changedByEmail: 'itgs-admin@qf.org.qa',
        changedAt: '2022-01-31 11:30',
      },
    ],
    createdAt: '2021-11-15',
    updatedAt: '2026-01-31',
  },
  {
    id: 'risk-5',
    riskId: '2026-R01',
    source: 'Periodic Risk Assessment 2025',
    associatedThreats: ['Ransomware Attack', 'Malicious Code & Hacking'],
    controlGap: 'Legacy file share servers lack automated behavioral immutable backups.',
    riskDescription: 'Potential ransomware encryption could impact unstructured research data repos.',
    riskCategorization: 'Technology',
    likelihood: '5 - Almost Certain',
    impact: '5 - Critical',
    riskRating: 'Critical',
    actionRequired: 'Mitigate',
    riskTreatmentPlan: 'Deploy immutable cloud object storage with air-gapped snapshots and automated malware scanning.',
    targetDate: '2026-06-30',
    completionDate: '',
    riskOwner: 'Abdulla Al-Emadi',
    secondaryRiskOwner: 'Noura Al Sada',
    actionOwners: ['Fahad Al-Kuwari', 'Sekar Thangavel', 'Oluwagbemiga T. Asaolu'],
    riskOwnerDepartment: 'CO-Security',
    residualRiskRating: 'Medium',
    status: 'In Progress',
    transferDetails: '',
    itgsComments: 'High priority project under QFIT Cyber Resilience initiative.',
    comments: [
      {
        id: 'c5-1',
        riskId: '2026-R01',
        author: 'Fahad Al-Kuwari',
        authorEmail: 'fkuwari@qf.org.qa',
        authorRole: 'Action Owner',
        createdAt: '2026-02-10 11:45',
        comment: 'Proof of concept initiated with Azure Blob Immutable Storage WORM policy.',
        category: 'Update',
      },
    ],
    targetDateHistory: [],
    createdAt: '2026-01-10',
    updatedAt: '2026-02-10',
  },
  {
    id: 'risk-6',
    riskId: '2026-R02',
    source: 'Cloud Security Assessment',
    associatedThreats: ['Data Breach / Unauthorized Data Disclosure'],
    controlGap: 'Vendor SaaS platform integration does not enforce IP restriction or conditional access.',
    riskDescription: 'External contractors may access staging repository from unmanaged non-QF devices.',
    riskCategorization: 'Process',
    likelihood: '4 - High',
    impact: '4 - Major',
    riskRating: 'High',
    actionRequired: 'Transfer',
    riskTreatmentPlan: 'Transfer operational support and contractual liability to vendor managed SOC.',
    targetDate: '2026-05-15',
    completionDate: '',
    riskOwner: 'Kaltham Al Thani',
    secondaryRiskOwner: '',
    actionOwners: ['Sekar Thangavel'],
    riskOwnerDepartment: 'ITS&S',
    residualRiskRating: 'Low',
    status: 'Transferred',
    transferDetails: 'Transferred to Third-Party Managed Cloud Provider (Wipro/Azure Partner) under SLA ref QF-2026-SLA-09.',
    itgsComments: 'Contract amendment signed with comprehensive indemnification clauses.',
    comments: [
      {
        id: 'c6-1',
        riskId: '2026-R02',
        author: 'ITGS Administrator',
        authorEmail: 'itgs-admin@qf.org.qa',
        authorRole: 'Administrator',
        createdAt: '2026-02-01 14:10',
        comment: 'Risk status updated to Transferred. Vendor SLA agreement executed.',
        evidenceUrl: 'https://qf.sharepoint.com/sites/it/contracts/sla-partner-09.pdf',
        evidenceFileName: 'sla-partner-09.pdf',
        category: 'Decision',
      },
    ],
    targetDateHistory: [],
    createdAt: '2026-01-15',
    updatedAt: '2026-02-01',
  },
];

// Keep the fixed demo budget spread over the last three years.
const buildGeneratedRisks = (count: number): IRiskItem[] => {
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

  const DAY_MS = 86400000;
  const SPAN_DAYS = 1095;
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const toDateStr = (ms: number) => new Date(ms).toISOString().slice(0, 10);

  const scales: Record<IRiskItem['riskRating'], [string, string]> = {
    Critical: ['5 - Almost Certain', '5 - Critical'],
    High: ['4 - High', '4 - Major'],
    Medium: ['3 - Medium', '3 - Moderate'],
    Low: ['2 - Low', '2 - Minor'],
  };
  const owners = ['Abdulla Al-Emadi', 'Noura Al Sada', 'Fahad Al-Kuwari', 'Sekar Thangavel', 'Mariam Al-Thani', 'Khalid Hassan'];
  const departments = ['ITGSIM', 'ITS&S', 'CPD', 'CO-Security', 'Enterprise Architecture', 'Infrastructure & Cloud Operations', 'Digital Solutions'];
  const threats = [
    'Ransomware Attack',
    'Phishing & Social Engineering',
    'Data Breach / Unauthorized Data Disclosure',
    'System Outage / Service Interruption',
    'Inadequate Access Control / Privilege Creep',
    'Malicious Code & Hacking',
  ];
  const categories = ['Process', 'Technology', 'People & Governance', 'Third-Party / Vendor'];
  const sources = ['IT Risk Assessment 2023', 'Periodic Risk Assessment 2025', 'External Audit 2025', 'Internal Security Review'];

  const MONTH_COUNT = 36;
  const MONTH_CAP = 30;
  const monthlyBase = Math.floor(count / MONTH_COUNT);
  const extraMonths = count % MONTH_COUNT;
  const statusKeys: IRiskItem['status'][] = ['Closed', 'In Progress', 'Accepted', 'Transferred'];
  const ratingKeys: IRiskItem['riskRating'][] = ['Critical', 'High', 'Medium', 'Low'];
  const distribute = (total: number, weights: number[]) => {
    const sum = weights.reduce((a, b) => a + b, 0);
    const counts = weights.map((w) => Math.min(MONTH_CAP, Math.floor((total * w) / sum)));
    let rest = total - counts.reduce((a, b) => a + b, 0);
    for (let i = 0; rest > 0; i = (i + 1) % counts.length) {
      if (counts[i] < MONTH_CAP) {
        counts[i]++;
        rest--;
      }
    }
    return counts;
  };
  const shuffle = <T>(arr: T[]): T[] => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const monthly: { daysAgo: number; status: IRiskItem['status']; rating: IRiskItem['riskRating'] }[] = [];
  const currentMonthIndex = today.getFullYear() * 12 + today.getMonth();
  for (let monthIndex = 0; monthIndex < MONTH_COUNT; monthIndex++) {
    const m = currentMonthIndex - MONTH_COUNT + 1 + monthIndex;
    const year = Math.floor(m / 12);
    const month = m % 12;
    const lastDay = m === currentMonthIndex ? today.getDate() : new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    // Older months lean Closed and Low; recent months lean In Progress and higher ratings.
    const ageFrac = Math.min(1, Math.max(0, (todayUtc - Date.UTC(year, month, 15)) / DAY_MS / SPAN_DAYS));
    const total = monthlyBase + (monthIndex < extraMonths ? 1 : 0);
    const statusCounts = distribute(total, [
      (0.1 + 0.6 * ageFrac) * (0.5 + rand()),
      (0.6 - 0.3 * ageFrac) * (0.5 + rand()),
      0.2 * (0.5 + rand()),
      (0.1 + 0.1 * ageFrac) * (0.5 + rand()),
    ]);
    const ratingCounts = distribute(total, [
      (0.1 - 0.06 * ageFrac) * (0.5 + rand()),
      0.35 * (0.5 + rand()),
      (0.3 + 0.1 * ageFrac) * (0.5 + rand()),
      (0.25 - 0.1 * ageFrac) * (0.5 + rand()),
    ]);
    const statuses = shuffle(statusKeys.flatMap((s, k) => Array<IRiskItem['status']>(statusCounts[k]).fill(s)));
    const ratings = shuffle(ratingKeys.flatMap((r, k) => Array<IRiskItem['riskRating']>(ratingCounts[k]).fill(r)));
    statuses.forEach((status, k) => {
      const day = 1 + Math.floor(rand() * lastDay);
      const daysAgo = Math.round((todayUtc - Date.UTC(year, month, day)) / DAY_MS);
      monthly.push({ daysAgo, status, rating: ratings[k] });
    });
  }
  monthly.sort((a, b) => b.daysAgo - a.daysAgo);

  return monthly.map(({ daysAgo, status, rating }, i) => {
    const createdMs = todayUtc - daysAgo * DAY_MS;
    const createdAt = toDateStr(createdMs);
    const [likelihood, impact] = scales[rating];
    const threat = pick(threats);
    const year = createdAt.slice(0, 4);
    const closedMs = Math.min(createdMs + 60 * DAY_MS, todayUtc);
    const owner = pick(owners);

    return {
      id: `${GENERATED_MOCK_PREFIX}${i + 1}`,
      riskId: `${year}-R${100 + i}`,
      source: pick(sources),
      associatedThreats: [threat],
      controlGap: 'Control review pending for this area.',
      riskDescription: `Potential impact from ${threat.toLowerCase()} on departmental services.`,
      riskCategorization: pick(categories),
      likelihood,
      impact,
      riskRating: rating,
      actionRequired: status === 'Transferred' ? 'Transfer' : status === 'Accepted' ? 'Accept' : 'Mitigate',
      riskTreatmentPlan: 'Implement compensating controls and review progress quarterly.',
      targetDate: toDateStr(createdMs + 180 * DAY_MS),
      completionDate: status === 'Closed' ? toDateStr(closedMs) : '',
      riskOwner: owner,
      secondaryRiskOwner: pick(owners),
      actionOwners: [pick(owners)],
      riskOwnerDepartment: pick(departments),
      residualRiskRating: pick(['High', 'Medium', 'Low'] as const),
      status,
      transferDetails: status === 'Transferred' ? 'Transferred to managed service provider under SLA.' : '',
      comments: [],
      targetDateHistory: [],
      createdAt,
      updatedAt: createdAt,
    };
  });
};

export const INITIAL_RISKS: IRiskItem[] = [
  ...SAMPLE_RISKS,
  ...buildGeneratedRisks(MOCK_RISK_LIMIT - SAMPLE_RISKS.length),
];
