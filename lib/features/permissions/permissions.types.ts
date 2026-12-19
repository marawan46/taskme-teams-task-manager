import { ProjectPermission, ProjectRole } from "@prisma/client";

export type { ProjectPermission, ProjectRole };

export type PermissionString =
     | "update:project"
     | "delete:project"
     | "invite:members"
     | "remove:members"
     | "update:members"
     | "read:milestones"
     | "add:milestones"
     | "update:milestones"
     | "delete:milestones"
     | "read:tasks"
     | "add:tasks"
     | "update:tasks"
     | "delete:tasks"
     | "approve:tasks";

export interface ApplyDefaultPermissionsOptions {
     clearExisting?: boolean;
}

