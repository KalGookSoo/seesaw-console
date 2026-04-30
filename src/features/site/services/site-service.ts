import { apiClient } from '@/services/api-client';
import { siteStorage } from '@/services/storage';

import type { CodeModel, SiteModel } from '@/types/models';

export interface CreateSitePayload {
  name: string;
  domainName: string;
  description: string;
  distributionCode: string;
  tags: string;
  contactNumber: string;
  intro: string;
  content: string;
  searchEngineExposed: boolean;
  imageExposed: boolean;
  address: {
    zipcode: string;
    value: string;
  };
}

export const siteService = {
  getSavedSite(): SiteModel | null {
    return siteStorage.getCurrentSite();
  },

  saveSite(site: SiteModel): void {
    siteStorage.saveCurrentSite(site);
  },

  clearSite(): void {
    siteStorage.clearCurrentSite();
  },

  async getSites(): Promise<SiteModel[]> {
    const data = await apiClient.get<{ sites: SiteModel[] }>('/sites');
    return data.sites ?? [];
  },

  async createSite(payload: CreateSitePayload): Promise<SiteModel | null> {
    const data = await apiClient.post<{ site?: SiteModel }>('/sites', payload);
    return data.site ?? null;
  },

  async getDistributionCodes(): Promise<CodeModel[]> {
    const data = await apiClient.get<{ codes: CodeModel[] }>('/codes?name=SITE_DISTRIBUTION', { skipSpinner: true });
    return data.codes ?? [];
  }
};
