'use server';

import { cookies } from 'next/headers';

import type { AuthState, SignInResponse } from '@/types/auth';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const COOKIE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  EXPIRES_IN: 'expires_in'
} as const;

export async function login(data: SignInResponse) {
  const cookieStore = await cookies();
  const { accessToken, refreshToken, expiresIn } = data;

  cookieStore.set(COOKIE_KEYS.ACCESS_TOKEN, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: expiresIn,
    path: '/'
  });

  if (refreshToken) {
    cookieStore.set(COOKIE_KEYS.REFRESH_TOKEN, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: expiresIn, // Assuming same expiry as access token if not provided, or adjust logic
      path: '/'
    });
  }

  if (expiresIn) {
    cookieStore.set(COOKIE_KEYS.EXPIRES_IN, String(expiresIn), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: expiresIn,
      path: '/'
    });
  }
  revalidatePath('/', 'layout');
  redirect('/cms/dashboard');
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_KEYS.ACCESS_TOKEN);
  cookieStore.delete(COOKIE_KEYS.REFRESH_TOKEN);
  cookieStore.delete(COOKIE_KEYS.EXPIRES_IN);
  revalidatePath('/', 'layout');
  redirect('/sign-in');
}

export async function getAuthSession(): Promise<AuthState> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(COOKIE_KEYS.ACCESS_TOKEN)?.value || null;
  const refreshToken = cookieStore.get(COOKIE_KEYS.REFRESH_TOKEN)?.value || null;
  const expiresInStr = cookieStore.get(COOKIE_KEYS.EXPIRES_IN)?.value;

  const expiresIn = expiresInStr && !Number.isNaN(Number(expiresInStr)) ? parseInt(expiresInStr, 10) : null;

  // Basic check: if we have an access token, we consider the user mostly authenticated
  // Detailed validation (expiration check) can be done here or in the client/middleware
  // The original client code did check expiration in selector.

  return {
    accessToken,
    refreshToken,
    expiresIn,
    isAuthenticated: !!accessToken
  };
}
