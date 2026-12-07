import type { AdminScope } from './auth';

export interface VerifiedAdminInfo {
  username: string;
  displayName: string;
  scope: AdminScope;
}

export interface CredentialRequestResult {
  error: string | null;
  token: string | null;
}

export async function requestStudentCredential(
  action: 'register' | 'login' | 'change' | 'reset' | 'change-admin-password',
  studentId: string,
  values: { password?: string; newPassword?: string; adminUsername?: string; adminToken?: string } = {}
): Promise<CredentialRequestResult> {
  try {
    const { adminToken, ...bodyValues } = values;
    const response = await fetch('/api/student-auth', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      },
      body: JSON.stringify({
        action,
        ...(studentId ? { studentId } : {}),
        ...bodyValues,
      }),
    });
    const result = await response.json().catch(() => null);
    if (response.ok) {
      return {
        error: null,
        token: typeof result?.token === 'string' ? result.token : null,
      };
    }
    return {
      error: result?.error || 'Layanan akun siswa sedang bermasalah. Silakan coba lagi.',
      token: null,
    };
  } catch {
    return {
      error: 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.',
      token: null,
    };
  }
}

export async function verifySuperadmin(
  username: string,
  password: string
): Promise<{ error: string | null; token: string | null; admin: VerifiedAdminInfo | null }> {
  try {
    const response = await fetch('/api/student-auth?action=admin-login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (response.ok) {
      const result = await response.json();
      return {
        error: null,
        token: result.token,
        admin: result.admin ?? null,
      };
    }
    const result = await response.json().catch(() => null);
    return {
      error: result?.error || 'Username atau password admin salah.',
      token: null,
      admin: null,
    };
  } catch {
    return {
      error: 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.',
      token: null,
      admin: null,
    };
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch('/api/student-auth', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
  } catch {
    // Best-effort cookie clear
  }
}

export async function checkStudentHasPassword(studentId: string): Promise<boolean> {
  const response = await fetch(
    `/api/student-auth?action=status&studentId=${encodeURIComponent(studentId)}`,
    { cache: 'no-store', credentials: 'same-origin' }
  );
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.error || 'Gagal memeriksa status akun siswa.');
  }
  const result = await response.json();
  return Boolean(result?.hasPassword);
}

export async function loadStudentCredentialStatus(
  adminToken?: string | null
): Promise<Record<string, boolean>> {
  const response = await fetch('/api/student-auth', {
    cache: 'no-store',
    credentials: 'same-origin',
    headers: {
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
    },
  });
  if (!response.ok) throw new Error('Gagal memuat status akun siswa.');
  const result = await response.json();
  return Object.fromEntries(result.activeStudentIds.map((id: string) => [id, true]));
}
