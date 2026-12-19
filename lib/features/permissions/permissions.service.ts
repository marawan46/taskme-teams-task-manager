import { type DbClient, prisma } from "@/lib/db/prisma";
import { membersRepository } from "@/lib/features/members/members.repository";
import { ServiceError } from "@/lib/shared/errors";
import { ProjectPermission, ProjectRole } from "@prisma/client";
import type {
     ApplyDefaultPermissionsOptions,
     PermissionString,
} from "./permissions.types";

export const PERMISSION_ENUM_TO_STRING: Record<
     ProjectPermission,
     PermissionString
> = {
     [ProjectPermission.UPDATE_PROJECT]: "update:project",
     [ProjectPermission.DELETE_PROJECT]: "delete:project",
     [ProjectPermission.INVITE_MEMBERS]: "invite:members",
     [ProjectPermission.REMOVE_MEMBERS]: "remove:members",
     [ProjectPermission.UPDATE_MEMBERS]: "update:members",
     [ProjectPermission.READ_MILESTONES]: "read:milestones",
     [ProjectPermission.ADD_MILESTONES]: "add:milestones",
     [ProjectPermission.UPDATE_MILESTONES]: "update:milestones",
     [ProjectPermission.DELETE_MILESTONES]: "delete:milestones",
     [ProjectPermission.READ_TASKS]: "read:tasks",
     [ProjectPermission.ADD_TASKS]: "add:tasks",
     [ProjectPermission.UPDATE_TASKS]: "update:tasks",
     [ProjectPermission.DELETE_TASKS]: "delete:tasks",
     [ProjectPermission.APPROVE_TASKS]: "approve:tasks",
};

export const OWNER_ALL_PERMISSIONS: ProjectPermission[] = Object.values(
     ProjectPermission,
);

export const MANAGER_DEFAULT_PERMISSIONS: ProjectPermission[] = [
     ProjectPermission.INVITE_MEMBERS,
     ProjectPermission.READ_MILESTONES,
     ProjectPermission.ADD_MILESTONES,
     ProjectPermission.UPDATE_MEMBERS,
     ProjectPermission.UPDATE_MILESTONES,
     ProjectPermission.DELETE_MILESTONES,
     ProjectPermission.READ_TASKS,
     ProjectPermission.ADD_TASKS,
     ProjectPermission.UPDATE_TASKS,
     ProjectPermission.DELETE_TASKS,
     ProjectPermission.APPROVE_TASKS,
];

export const permissionService = {
     async getProjectRole(
          userId: string,
          projectId: string,
          db: DbClient = prisma,
     ): Promise<ProjectRole | null> {
          const member = await membersRepository.findMember(
               projectId,
               userId,
               db,
          );
          return member?.role ?? null;
     },

     async hasPermission(
          userId: string,
          projectId: string,
          permission: ProjectPermission,
          db: DbClient = prisma,
     ): Promise<boolean> {
          const role = await this.getProjectRole(userId, projectId, db);
          if (role === ProjectRole.OWNER) {
               return true;
          }
          if (!role) {
               return false;
          }
          return membersRepository.hasExplicitPermission(
               projectId,
               userId,
               permission,
               db,
          );
     },

     async requirePermission(
          userId: string,
          projectId: string,
          permission: ProjectPermission,
          errorMessage = "Insufficient permissions",
          db: DbClient = prisma,
     ): Promise<void> {
          const allowed = await this.hasPermission(
               userId,
               projectId,
               permission,
               db,
          );
          if (!allowed) {
               throw new ServiceError(400, errorMessage);
          }
     },

     async applyDefaultPermissionsForRole(
          projectId: string,
          userId: string,
          role: ProjectRole,
          options: ApplyDefaultPermissionsOptions = {},
          db: DbClient = prisma,
     ): Promise<void> {
          if (options.clearExisting) {
               await membersRepository.clearPermissions(projectId, userId, db);
          }

          if (role === ProjectRole.OWNER) {
               await membersRepository.grantPermissions(
                    projectId,
                    userId,
                    OWNER_ALL_PERMISSIONS,
                    userId,
                    db,
               );
          } else if (role === ProjectRole.MANAGER) {
               await membersRepository.grantPermissions(
                    projectId,
                    userId,
                    MANAGER_DEFAULT_PERMISSIONS,
                    userId,
                    db,
               );
          }
     },

     async getUserPermissionStrings(
          userId: string,
          projectId: string,
          db: DbClient = prisma,
     ): Promise<string[]> {
          const role = await this.getProjectRole(userId, projectId, db);
          if (!role) return [];

          if (role === ProjectRole.OWNER) {
               return OWNER_ALL_PERMISSIONS.map(
                    (perm) => PERMISSION_ENUM_TO_STRING[perm],
               );
          }

          const rows = await membersRepository.getPermissions(
               projectId,
               userId,
               db,
          );
          return rows.map((r) => PERMISSION_ENUM_TO_STRING[r.permission]);
     },
};

