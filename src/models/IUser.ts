export type UserRole = 'admin' | 'risk_owner' | 'secondary_owner' | 'action_owner';

export interface IUser {
  id: string;
  displayName: string;
  email: string;
  department: string;
  jobTitle: string;
  defaultRole: UserRole;
  avatar?: string;
}
