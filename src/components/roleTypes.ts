export type SiteRole = 'ROLE_MANAGER' | 'ROLE_STAFF'
export type Account = Readonly<{ id: string; name: string; username: string }>
export type Site = Readonly<{ id: string; name: string; domain: string }>
export type Membership = Readonly<{ accountId: string; siteId: string }>
export type RoleMapping = Membership & Readonly<{ role: SiteRole }>
export const roleNames: Record<SiteRole, string> = { ROLE_MANAGER: '사이트 관리자', ROLE_STAFF: '운영 스태프' }
