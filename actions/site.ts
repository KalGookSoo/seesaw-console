'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import type { SiteModel } from '@/types/models';

const COOKIE_KEYS = {
  CURRENT_SITE: 'current_site'
} as const;

export async function saveSite(site: SiteModel) {
  const cookieStore = await cookies();

  // Encode JSON to store in cookie, keeping consistent with previous logic but using httpOnly
  const value = encodeURIComponent(JSON.stringify(site));

  cookieStore.set(COOKIE_KEYS.CURRENT_SITE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
    // TODO No specific maxAge was set in original code (session cookie), keeping it as session cookie or default
  });

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function removeSite() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_KEYS.CURRENT_SITE);
}

export async function getSavedSite(): Promise<{ currentSite: SiteModel | null }> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_KEYS.CURRENT_SITE)?.value;

  if (!raw) {
    return { currentSite: null };
  }

  try {
    const currentSite = JSON.parse(decodeURIComponent(raw)) as SiteModel;
    return { currentSite };
  } catch (error) {
    console.error('Failed to parse site cookie:', error);
    return { currentSite: null };
  }
}

/**
 * 쿠키에서 현재 사이트 정보를 가져오며, 정보가 없으면 사이트 선택 페이지로 리다이렉트합니다.
 */
export async function getCurrentSite(): Promise<SiteModel> {
  const { currentSite } = await getSavedSite();
  if (!currentSite) {
    redirect('/sign-in/sites');
  }
  return currentSite;
}
