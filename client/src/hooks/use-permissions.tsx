import { useAuth } from "./use-auth";

export type Permission = 
  | "rnc:create"
  | "rnc:edit"
  | "rnc:delete"
  | "rnc:view"
  | "rnc:assign"
  | "config:manage"
  | "users:manage"
  | "dashboard:view";

const rolePermissions: Record<string, Permission[]> = {
  admin: [
    "rnc:create",
    "rnc:edit",
    "rnc:delete",
    "rnc:view",
    "rnc:assign",
    "config:manage",
    "users:manage",
    "dashboard:view",
  ],
  manager: [
    "rnc:create",
    "rnc:edit",
    "rnc:view",
    "rnc:assign",
    "dashboard:view",
  ],
  user: [
    "rnc:create",
    "rnc:view",
    "dashboard:view",
  ],
};

export function usePermissions() {
  const { user } = useAuth();

  const hasPermission = (permission: Permission): boolean => {
    if (!user) return false;
    const permissions = rolePermissions[user.role] || [];
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(permission => hasPermission(permission));
  };

  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(permission => hasPermission(permission));
  };

  const canManageConfigs = () => hasPermission("config:manage");
  const canManageUsers = () => hasPermission("users:manage");
  const canCreateRnc = () => hasPermission("rnc:create");
  const canEditRnc = () => hasPermission("rnc:edit");
  const canDeleteRnc = () => hasPermission("rnc:delete");
  const canAssignRnc = () => hasPermission("rnc:assign");

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canManageConfigs,
    canManageUsers,
    canCreateRnc,
    canEditRnc,
    canDeleteRnc,
    canAssignRnc,
    isAdmin: user?.role === "admin",
    isManager: user?.role === "manager",
    isUser: user?.role === "user",
  };
}
