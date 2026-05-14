'use server';

import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { SignJWT } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-educontrol';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function loginAction(data: { username?: string; password?: string }) {
  const { username, password } = data;

  if (!username || !password) {
    return { error: 'Faltan credenciales' };
  }

  const user = await prisma.user.findUnique({ where: { username } });

  if (!user) {
    return { error: 'Credenciales incorrectas' };
  }

  if (user.status === 'BLOCKED') {
    return { error: 'Cuenta bloqueada' };
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    return { error: 'Credenciales incorrectas' };
  }

  // Generate JWT token using jose
  const token = await new SignJWT({
    id: user.id,
    username: user.username,
    role: user.role
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secretKey);

  // Set cookie
  const cookieStore = await cookies();
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8 // 8 hours
  });

  return { success: true, role: user.role };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}
