'use server';

import { cookies } from 'next/headers';
import { getApiUrl } from '@/lib/api';
import type { PermissionModel, RoleModel } from '@/types/models';
import type { SavePermissionCommand } from '@/types/permission';

/**
 * Get all available roles
 */
export async function getRoles(): Promise<RoleModel[]> {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token')?.value;

    if (!accessToken) {
        throw new Error('No access token found');
    }

    try {
        const res = await fetch(getApiUrl('/roles'), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`
            },
            cache: 'no-store'
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch roles: ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        return data.roles || [];
    } catch (error) {
        console.error('Error fetching roles:', error);
        throw error;
    }
}

/**
 * Get permissions for a specific target (e.g., category)
 */
export async function getPermissions(targetId: string): Promise<PermissionModel[]> {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token')?.value;

    if (!accessToken) {
        throw new Error('No access token found');
    }

    try {
        const res = await fetch(getApiUrl(`/permissions?targetId=${encodeURIComponent(targetId)}`), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`
            },
            cache: 'no-store'
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch permissions: ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        return data.permissions || [];
    } catch (error) {
        console.error('Error fetching permissions:', error);
        throw error;
    }
}

/**
 * Save permission for a category
 */
export async function savePermission(command: SavePermissionCommand): Promise<PermissionModel> {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token')?.value;

    if (!accessToken) {
        throw new Error('No access token found');
    }

    try {
        const res = await fetch(getApiUrl('/permissions/categories'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify(command),
            cache: 'no-store'
        });

        if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`Failed to save permission: ${res.status} ${errorText}`);
        }

        const data = await res.json();
        return data.permission;
    } catch (error) {
        console.error('Error saving permission:', error);
        throw error;
    }
}

/**
 * Save multiple permissions for a category
 */
export async function savePermissions(commands: SavePermissionCommand[]): Promise<PermissionModel[]> {
    const results: PermissionModel[] = [];

    for (const command of commands) {
        try {
            const result = await savePermission(command);
            results.push(result);
        } catch (error) {
            console.error('Error saving permission command:', command, error);
            // Continue with other permissions even if one fails
        }
    }

    return results;
}
