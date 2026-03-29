import type { RoleKey } from "@prisma/client";

const permissionMatrix: Record<RoleKey, string[]> = {
  SUPER_ADMIN: [
    "users.manage",
    "roles.manage",
    "schools.read",
    "schools.create",
    "schools.edit",
    "schools.review",
    "schools.delete",
    "sources.manage",
    "dictionary.manage",
    "products.manage",
    "logs.view",
    "exports.manage",
  ],
  REVIEW_ADMIN: [
    "schools.read",
    "schools.review",
    "sources.read",
    "sources.manage",
    "products.read",
    "logs.view",
    "exports.manage",
  ],
  RESEARCH_EDITOR: [
    "schools.read",
    "schools.create",
    "schools.edit.assigned",
    "sources.create",
    "sources.read",
    "products.read",
    "exports.read",
  ],
  VIEWER: ["schools.read", "sources.read", "products.read", "exports.read"],
};

export function hasPermission(role: RoleKey | string | undefined, permission: string) {
  if (!role) {
    return false;
  }

  const permissions = permissionMatrix[role as RoleKey] ?? [];
  return permissions.includes(permission);
}

export function canManageUsers(role: RoleKey | string | undefined) {
  return hasPermission(role, "users.manage");
}

export function canManageRoles(role: RoleKey | string | undefined) {
  return hasPermission(role, "roles.manage");
}

export function canReview(role: RoleKey | string | undefined) {
  return hasPermission(role, "schools.review");
}

export function canEditSchoolRecord(options: {
  role: RoleKey | string | undefined;
  currentUserId?: string;
  ownerId?: string | null;
  isAssigned?: boolean;
}) {
  if (!options.role) {
    return false;
  }

  if (options.role === "SUPER_ADMIN" || options.role === "REVIEW_ADMIN") {
    return true;
  }

  if (options.role !== "RESEARCH_EDITOR") {
    return false;
  }

  return Boolean(options.isAssigned || (options.currentUserId && options.currentUserId === options.ownerId));
}

export function canDelete(role: RoleKey | string | undefined) {
  return hasPermission(role, "schools.delete");
}

export function canExport(role: RoleKey | string | undefined) {
  return hasPermission(role, "exports.manage") || hasPermission(role, "exports.read");
}

