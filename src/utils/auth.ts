export type AdminScope = 'all' | 'shorof' | 'nahwu';

export interface AdminAccountMeta {
  username: string;
  displayName: string;
  scope: AdminScope;
  badgeLabel: string;
  scopeDescription: string;
}

export type UserRole = 'superadmin' | 'student';

export type AuthSession =
  | {
      role: 'superadmin';
      username: string;
      displayName: string;
      adminScope?: AdminScope;
      loggedInAt: string;
    }
  | {
      role: 'student';
      studentId: string;
      loggedInAt: string;
    };

export type StudentPasswordMap = Record<string, boolean>;

export const AUTH_STORAGE_KEYS = {
  SESSION: 'albarkah_shorof_session_v1',
  STUDENT_PASSWORDS: 'albarkah_shorof_student_passwords_v1',
  SUPERADMIN: 'albarkah_shorof_superadmin_v1',
  ADMIN_TOKEN: 'albarkah_shorof_admin_token_v1',
  STUDENT_TOKEN: 'albarkah_shorof_student_token_v1',
};

export function inferAdminScopeFromUsername(username?: string | null): AdminScope {
  const normalized = (username || '').trim().toLowerCase();
  if (normalized === 'adminsorof' || normalized === 'adminshorof') return 'shorof';
  if (normalized === 'adminnahwu') return 'nahwu';
  return 'all';
}

export function getSessionAdminScope(session: AuthSession | null): AdminScope | null {
  if (!session || session.role !== 'superadmin') return null;
  if (session.adminScope === 'all' || session.adminScope === 'shorof' || session.adminScope === 'nahwu') {
    return session.adminScope;
  }
  return inferAdminScopeFromUsername(session.username);
}

export function canAdminAccessSubject(
  session: AuthSession | null,
  subject: 'shorof' | 'nahwu'
): boolean {
  if (!session) return false;
  if (session.role === 'student') return true;
  const scope = getSessionAdminScope(session);
  return scope === 'all' || scope === subject;
}

export function getShortAdminLabel(session: AuthSession | null): string {
  const scope = getSessionAdminScope(session);
  if (scope === 'shorof') return 'Admin Shorof';
  if (scope === 'nahwu') return 'Admin Nahwu';
  return 'Superadmin';
}

export function getInitialSession(): AuthSession | null {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEYS.SESSION);
    if (saved) {
      const parsed = JSON.parse(saved) as AuthSession;
      if (parsed?.role === 'superadmin') {
        return {
          ...parsed,
          adminScope:
            parsed.adminScope === 'all' ||
            parsed.adminScope === 'shorof' ||
            parsed.adminScope === 'nahwu'
              ? parsed.adminScope
              : inferAdminScopeFromUsername(parsed.username),
        };
      }
      if (parsed?.role === 'student' && typeof parsed.studentId === 'string' && parsed.studentId) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function clearLegacyAuthTokens(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEYS.ADMIN_TOKEN);
    localStorage.removeItem(AUTH_STORAGE_KEYS.STUDENT_TOKEN);
  } catch {
    // ignore
  }
}

export function getInitialAdminToken(): string | null {
  clearLegacyAuthTokens();
  return null;
}

export function getInitialStudentToken(): string | null {
  clearLegacyAuthTokens();
  return null;
}

export function getActiveAuthToken(): string | null {
  return null;
}
