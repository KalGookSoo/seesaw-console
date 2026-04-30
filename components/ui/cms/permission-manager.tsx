'use client';

import * as React from 'react';
import { contentService } from '@/src/features/content/services/content-service';

import type { PermissionModel } from '@/types/models';
import { calculateMask, getPermissionsFromMask, Permission, type RolePermission, type SavePermissionCommand } from '@/types/permission';
import { Checkbox } from '@/components/ui/checkbox';

interface PermissionManagerProps {
  /** Category ID - undefined in create mode */
  categoryId?: string;
  /** Callback when permissions change */
  onChange?: (commands: SavePermissionCommand[]) => void;
}

export function PermissionManager({ categoryId, onChange }: PermissionManagerProps) {
  const [rolePermissions, setRolePermissions] = React.useState<RolePermission[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Load roles and permissions on mount
  React.useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch all roles and filter out admin roles
        const allRoles = await contentService.getRoles();
        // Only show regular user roles (exclude 최고관리자, 관리자)
        const roles = allRoles.filter((role) => role.name !== 'ROLE_ADMIN' && role.name !== 'ROLE_MANAGER');

        // Fetch existing permissions if in edit mode
        let existingPermissions: PermissionModel[] = [];
        if (categoryId) {
          existingPermissions = await contentService.getPermissions(categoryId);
        }

        // Create permission map for quick lookup
        const permissionMap = new Map<string, number>();
        existingPermissions.forEach((perm) => {
          if (perm.roleId && perm.mask !== undefined && perm.mask !== null) {
            permissionMap.set(perm.roleId, perm.mask);
          }
        });

        // Initialize role permissions
        const initialRolePermissions: RolePermission[] = roles.map((role) => {
          const mask = permissionMap.get(role.id!) || 0;
          const permissions = getPermissionsFromMask(mask);

          return {
            roleId: role.id!,
            roleName: role.name,
            roleAlias: role.alias,
            permissions
          };
        });

        setRolePermissions(initialRolePermissions);
      } catch (err) {
        console.error('Failed to load roles/permissions:', err);
        setError('권한 정보를 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [categoryId]);

  // Notify parent when permissions change
  React.useEffect(() => {
    if (!onChange || loading) return;

    const commands: SavePermissionCommand[] = rolePermissions.map((rp) => ({
      targetId: categoryId || null,
      roleId: rp.roleId,
      mask: calculateMask(rp.permissions)
    }));

    onChange(commands);
  }, [rolePermissions, categoryId, onChange, loading]);

  const handlePermissionChange = (roleId: string, permission: Permission, checked: boolean) => {
    setRolePermissions((prev) =>
      prev.map((rp) =>
        rp.roleId === roleId
          ? {
              ...rp,
              permissions: {
                ...rp.permissions,
                [permission]: checked
              }
            }
          : rp
      )
    );
  };

  if (loading) {
    return <div className="text-muted-foreground py-4 text-center text-sm">권한 정보를 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-destructive py-4 text-center text-sm">{error}</div>;
  }

  if (rolePermissions.length === 0) {
    return <div className="text-muted-foreground py-4 text-center text-sm">등록된 역할이 없습니다.</div>;
  }

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium">권한 설정</div>
      <div className="rounded-md border">
        {/* Header */}
        <div className="bg-muted flex items-center gap-4 border-b px-4 py-2 text-xs font-medium">
          <div className="w-32 shrink-0">역할</div>
          <div className="flex flex-1 items-center justify-around">
            <span>읽기</span>
            <span>수정</span>
            <span>생성</span>
            <span>삭제</span>
          </div>
        </div>

        {/* Rows */}
        <div className="divide-y">
          {rolePermissions.map((rp) => (
            <div key={rp.roleId} className="flex items-center gap-4 px-4 py-3">
              <div className="w-32 flex-shrink-0">
                <div className="text-sm font-medium">{rp.roleAlias}</div>
                <div className="text-muted-foreground text-xs">{rp.roleName}</div>
              </div>
              <div className="flex flex-1 items-center justify-around">
                <Checkbox
                  checked={rp.permissions[Permission.READ]}
                  onChange={(e) => handlePermissionChange(rp.roleId, Permission.READ, e.target.checked)}
                />
                <Checkbox
                  checked={rp.permissions[Permission.WRITE]}
                  onChange={(e) => handlePermissionChange(rp.roleId, Permission.WRITE, e.target.checked)}
                />
                <Checkbox
                  checked={rp.permissions[Permission.CREATE]}
                  onChange={(e) => handlePermissionChange(rp.roleId, Permission.CREATE, e.target.checked)}
                />
                <Checkbox
                  checked={rp.permissions[Permission.DELETE]}
                  onChange={(e) => handlePermissionChange(rp.roleId, Permission.DELETE, e.target.checked)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="text-muted-foreground text-xs">일반 사용자 역할에 대한 읽기, 쓰기, 생성, 삭제 권한을 설정할 수 있습니다.</p>
    </div>
  );
}
