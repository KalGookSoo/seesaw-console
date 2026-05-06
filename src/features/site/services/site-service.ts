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
    return apiClient.get<SiteModel[]>('/api/sites');
  },

  async getSiteById(id: string): Promise<SiteModel | null> {
    return apiClient.get<SiteModel>(`/api/sites/${id}`);
  },

  async getSiteContext(domainName: string): Promise<SiteModel | null> {
    return apiClient.get<SiteModel>(`/api/sites/by-domain/${domainName}`);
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

    return request<SiteModel>('/api/sites', {
      method: 'POST',
      body: formData
    });
  },

  async updateSite(id: string, payload: CreateSitePayload): Promise<SiteModel | null> {
    // updateSite in yaml uses CreateSiteCommand, but it's application/json
    // However, if we want to support images, we might need multipart or just use json if no files
    // If the server expects CreateSiteCommand as JSON for PUT:
    return apiClient.put<SiteModel>(`/api/sites/${id}`, payload);
  },

  async deleteSite(id: string): Promise<void> {
    await apiClient.delete(`/api/sites/${id}`);
  },

  async getDistributionCodes({ name, isNested }: { name: string; isNested: boolean }): Promise<CodeModel[]> {
    const data = await apiClient.get<{ codes: CodeModel[] }>(`/api/codes?name=${name}&isNested=${isNested}`, { skipSpinner: true });
    return data.codes ?? [];
  }
};
