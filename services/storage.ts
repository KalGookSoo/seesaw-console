import type { SiteModel } from '@/types/models';

const ACCESS_TOKEN_KEY = 'seesaw_access_token';
const REFRESH_TOKEN_KEY = 'seesaw_refresh_token';
const EXPIRES_AT_KEY = 'seesaw_expires_at';
const CURRENT_SITE_KEY = 'seesaw_current_site';
const PUSH_CLIENT_DEVICE_ID_KEY = 'seesaw_push_client_device_id';
const PUSH_REGISTERED_DEVICE_ID_KEY = 'seesaw_push_registered_device_id';

function getItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // localStorage can be unavailable in private mode.
  }
}

function removeItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage failures
  }
}

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    return getItem(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return getItem(REFRESH_TOKEN_KEY);
  },

  async getExpiresAt(): Promise<number | null> {
    const raw = getItem(EXPIRES_AT_KEY);
    return raw ? Number(raw) : null;
  },

  async saveTokens(accessToken: string, refreshToken?: string | null, expiresIn?: number | null): Promise<void> {
    setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
    if (expiresIn) {
      setItem(EXPIRES_AT_KEY, String(Date.now() + expiresIn * 1000));
    }
  },

  async clearTokens(): Promise<void> {
    removeItem(ACCESS_TOKEN_KEY);
    removeItem(REFRESH_TOKEN_KEY);
    removeItem(EXPIRES_AT_KEY);
  },

  async isTokenExpired(bufferMs = 30_000): Promise<boolean> {
    const expiresAt = await this.getExpiresAt();
    if (!expiresAt) return true;
    return Date.now() >= expiresAt - bufferMs;
  }
};

export const siteStorage = {
  getCurrentSite(): SiteModel | null {
    const raw = getItem(CURRENT_SITE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SiteModel;
    } catch {
      removeItem(CURRENT_SITE_KEY);
      return null;
    }
  },

  saveCurrentSite(site: SiteModel): void {
    setItem(CURRENT_SITE_KEY, JSON.stringify(site));
  },

  clearCurrentSite(): void {
    removeItem(CURRENT_SITE_KEY);
  }
};

function createDeviceId(): string {
  if (globalThis.crypto && 'randomUUID' in globalThis.crypto) {
    return globalThis.crypto.randomUUID();
  }

  return `device-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const pushDeviceStorage = {
  async getOrCreateClientDeviceId(): Promise<string> {
    const storedDeviceId = getItem(PUSH_CLIENT_DEVICE_ID_KEY);
    if (storedDeviceId) return storedDeviceId;

    const deviceId = createDeviceId();
    setItem(PUSH_CLIENT_DEVICE_ID_KEY, deviceId);
    return deviceId;
  },

  async getRegisteredDeviceId(): Promise<string | null> {
    return getItem(PUSH_REGISTERED_DEVICE_ID_KEY);
  },

  async saveRegisteredDeviceId(deviceId: string): Promise<void> {
    setItem(PUSH_REGISTERED_DEVICE_ID_KEY, deviceId);
  },

  async clearRegisteredDeviceId(): Promise<void> {
    removeItem(PUSH_REGISTERED_DEVICE_ID_KEY);
  }
};
