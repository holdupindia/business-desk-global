import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { Role } from '@prisma/client';
import { cache } from 'react';

const SECRET_KEY = new TextEncoder().encode(
  process.env.SESSION_SECRET || 'banglar-rajniti-production-grade-session-secret-key-32chars'
);

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
  expiresAt: number;
}

export async function createSession(user: { id: string; email: string; name: string; role: Role }) {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const token = await new SignJWT({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    expiresAt,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET_KEY);

  const cookieStore = await cookies();
  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    expires: new Date(expiresAt),
  };
  // Firebase Hosting requires '__session' to forward cookies through CDN
  cookieStore.set('__session', token, cookieOpts);
  cookieStore.set('session_token', token, cookieOpts);

  return token;
}

export const getSession = cache(async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('__session')?.value || cookieStore.get('session_token')?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
});

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete('__session');
  cookieStore.delete('session_token');
}

// Role permission checking
export const ROLE_HIERARCHY: Record<Role, number> = {
  SUPER_ADMIN: 100,
  TEAM: 90,
  ADMIN: 70,
  PUBLISHING_MANAGER: 60,
  SECTION_EDITOR: 50,
  REPORTER: 30,
};

export function canPublish(role: Role): boolean {
  return ['SUPER_ADMIN', 'TEAM', 'ADMIN', 'PUBLISHING_MANAGER'].includes(role);
}

export function canApprove(role: Role): boolean {
  return ['SUPER_ADMIN', 'TEAM', 'ADMIN', 'SECTION_EDITOR', 'PUBLISHING_MANAGER'].includes(role);
}

export function canManageDesks(role: Role): boolean {
  return ['SUPER_ADMIN', 'TEAM', 'ADMIN'].includes(role);
}

export function canManageUsers(role: Role): boolean {
  return ['SUPER_ADMIN', 'TEAM'].includes(role);
}

export function canManageSettings(role: Role): boolean {
  return ['SUPER_ADMIN', 'TEAM'].includes(role);
}

