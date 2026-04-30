import { apiClient } from '@/services/api-client';

import type { ArticleModel, CategoryModel, PagedModel, PermissionModel, RoleModel } from '@/types/models';
import type { SavePermissionCommand } from '@/types/permission';

export interface CategoryPayload {
  name?: string;
  description?: string | null;
  type?: string;
  siteExposed?: boolean;
  siteExposedOrder?: number;
  exposed?: boolean;
  sequence?: number | null;
  siteId?: string;
  parentId?: string | null;
}

export function findCategory(categories: CategoryModel[], id: string): CategoryModel | undefined {
  for (const category of categories) {
    if (category.id === id) return category;
    if (category.children?.length) {
      const found = findCategory(category.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

export const contentService = {
  async getCategoriesBySite(siteId: string): Promise<CategoryModel[]> {
    const data = await apiClient.get<{ categories: CategoryModel[] }>(`/categories/by-site-id/${siteId}`);
    return data.categories ?? [];
  },

  async moveCategory(categoryId: string, parentId: string | null, sequence: number): Promise<void> {
    await apiClient.put<void>(`/categories/${categoryId}/move`, { parentId, sequence });
  },

  async updateCategory(categoryId: string, payload: CategoryPayload): Promise<void> {
    await apiClient.put<void>(`/categories/${categoryId}`, payload);
  },

  async createCategory(payload: CategoryPayload): Promise<string | undefined> {
    const data = await apiClient.post<{ category?: { id?: string } }>('/categories', payload);
    return data.category?.id;
  },

  async getArticles(query: URLSearchParams): Promise<PagedModel<ArticleModel>> {
    return apiClient.get<PagedModel<ArticleModel>>(`/articles?${query.toString()}`);
  },

  async updateArticle(articleId: string, payload: Partial<ArticleModel>): Promise<void> {
    await apiClient.post<void>(`/articles/${articleId}`, payload);
  },

  async getRoles(): Promise<RoleModel[]> {
    const data = await apiClient.get<{ roles: RoleModel[] }>('/roles', { skipSpinner: true });
    return data.roles ?? [];
  },

  async getPermissions(targetId: string): Promise<PermissionModel[]> {
    const data = await apiClient.get<{ permissions: PermissionModel[] }>(`/permissions?targetId=${encodeURIComponent(targetId)}`, {
      skipSpinner: true
    });
    return data.permissions ?? [];
  },

  async savePermission(command: SavePermissionCommand): Promise<PermissionModel | null> {
    const data = await apiClient.post<{ permission?: PermissionModel }>('/permissions', command, { skipSpinner: true });
    return data.permission ?? null;
  },

  async savePermissions(commands: SavePermissionCommand[]): Promise<PermissionModel[]> {
    const results: PermissionModel[] = [];
    for (const command of commands) {
      try {
        const permission = await this.savePermission(command);
        if (permission) results.push(permission);
      } catch (error) {
        console.error('Error saving permission command:', command, error);
      }
    }
    return results;
  }
};
