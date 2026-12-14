export type RoleSlug = 'super_admin' | 'editor' | 'viewer';

export type Permission =
  | 'content:read'
  | 'content:write'
  | 'content:publish'
  | 'media:upload'
  | 'media:delete'
  | 'seo:manage'
  | 'inquiries:read'
  | 'inquiries:manage'
  | 'users:manage'
  | 'audit:read';

export const ROLE_PERMISSIONS: Record<RoleSlug, readonly Permission[]> = {
  super_admin: [
    'content:read',
    'content:write',
    'content:publish',
    'media:upload',
    'media:delete',
    'seo:manage',
    'inquiries:read',
    'inquiries:manage',
    'users:manage',
    'audit:read',
  ],
  editor: [
    'content:read',
    'content:write',
    'content:publish',
    'media:upload',
    'seo:manage',
    'inquiries:read',
    'inquiries:manage',
  ],
  viewer: ['content:read', 'inquiries:read'],
};

export function hasPermission(role: RoleSlug, permission: Permission): boolean {
  return (ROLE_PERMISSIONS[role] ?? []).includes(permission);
}
