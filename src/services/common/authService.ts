import { IUser, UserRole } from '../../models';
import { INITIAL_USERS } from '../mockSeedData';

type AuthListener = (user: IUser, role: UserRole) => void;

class AuthService {
  private users: IUser[] = INITIAL_USERS;
  private currentUser: IUser = INITIAL_USERS[0]; // Admin by default
  private currentRole: UserRole = INITIAL_USERS[0].defaultRole;
  private listeners: AuthListener[] = [];

  public getUsers(): IUser[] {
    return this.users;
  }

  public getCurrentUser(): IUser {
    return this.currentUser;
  }

  public getCurrentRole(): UserRole {
    return this.currentRole;
  }

  public setCurrentUser(user: IUser, role?: UserRole): void {
    this.currentUser = user;
    this.currentRole = role || user.defaultRole;
    this.notify();
  }

  public setViewRole(role: UserRole): void {
    this.currentRole = role;
    // Auto-select a suitable user for the role only if the currently selected user doesn't already belong to this role
    if (this.currentUser.defaultRole !== role) {
      const matchingUser = this.users.find((u) => u.defaultRole === role);
      if (matchingUser) {
        this.currentUser = matchingUser;
      }
    }
    this.notify();
  }

  public subscribe(listener: AuthListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener(this.currentUser, this.currentRole));
  }
}

export const authService = new AuthService();
