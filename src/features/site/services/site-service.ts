import { apiClient, request } from '@/services/api-client';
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
  profileImage?: File | null;
  backgroundImage?: File | null;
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
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('domainName', payload.domainName);
    formData.append('description', payload.description);
    formData.append('distributionCode', payload.distributionCode);
    formData.append('tags', payload.tags);
    formData.append('contactNumber', payload.contactNumber);
    formData.append('intro', payload.intro);
    formData.append('content', payload.content);
    formData.append('searchEngineExposed', String(payload.searchEngineExposed));
    formData.append('imageExposed', String(payload.imageExposed));

    // Spring Boot expects address.zipcode and address.value for nested object in multipart form
    formData.append('address.zipcode', payload.address.zipcode);
    formData.append('address.value', payload.address.value);

    if (payload.profileImage) {
      formData.append('profileImage', payload.profileImage);
    }
    if (payload.backgroundImage) {
      formData.append('backgroundImage', payload.backgroundImage);
    }

    const data = await request<{ site?: SiteModel }>('/sites', {
      method: 'POST',
      body: formData
    });
    return data.site ?? null;
  },

  async getDistributionCodes({name, isNested}: {name: string, isNested: boolean}): Promise<CodeModel[]> {
    const data = await apiClient.get<{ codes: CodeModel[] }>(`/codes?name=${name}&isNested=${isNested}`, { skipSpinner: true });
    return data.codes ?? [];
  }
};
