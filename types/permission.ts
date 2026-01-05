/**
 * Permission management types and utilities
 */

/**
 * Permission types for ACL
 */
export enum Permission {
    READ = 'READ',
    WRITE = 'WRITE',
    CREATE = 'CREATE',
    DELETE = 'DELETE'
}

/**
 * Permission bit mask values
 * Used for ACL permission calculations
 */
export const PERMISSION_MASKS = {
    [Permission.READ]: 1,
    [Permission.WRITE]: 2,
    [Permission.CREATE]: 4,
    [Permission.DELETE]: 8
} as const;

/**
 * Command for saving permissions
 * Matches backend SavePermissionCommand
 */
export interface SavePermissionCommand {
    /** Target entity ID (e.g., category ID) */
    targetId: string | null;
    /** Role ID */
    roleId: string | null;
    /** Permission bit mask */
    mask: number | null;
}

/**
 * Role permission state for UI
 */
export interface RolePermission {
    /** Role ID */
    roleId: string;
    /** Role name */
    roleName: string;
    /** Role alias */
    roleAlias: string;
    /** Permission flags */
    permissions: {
        [Permission.READ]: boolean;
        [Permission.WRITE]: boolean;
        [Permission.CREATE]: boolean;
        [Permission.DELETE]: boolean;
    };
}

/**
 * Calculate permission mask from individual permission flags
 */
export function calculateMask(permissions: Record<Permission, boolean>): number {
    let mask = 0;

    if (permissions[Permission.READ]) mask |= PERMISSION_MASKS[Permission.READ];
    if (permissions[Permission.WRITE]) mask |= PERMISSION_MASKS[Permission.WRITE];
    if (permissions[Permission.CREATE]) mask |= PERMISSION_MASKS[Permission.CREATE];
    if (permissions[Permission.DELETE]) mask |= PERMISSION_MASKS[Permission.DELETE];

    return mask;
}

/**
 * Check if a mask has a specific permission
 */
export function hasPermission(mask: number, permission: Permission): boolean {
    return (mask & PERMISSION_MASKS[permission]) !== 0;
}

/**
 * Get all permissions from a mask
 */
export function getPermissionsFromMask(mask: number): Record<Permission, boolean> {
    return {
        [Permission.READ]: hasPermission(mask, Permission.READ),
        [Permission.WRITE]: hasPermission(mask, Permission.WRITE),
        [Permission.CREATE]: hasPermission(mask, Permission.CREATE),
        [Permission.DELETE]: hasPermission(mask, Permission.DELETE)
    };
}
