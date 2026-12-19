import type { SerializedDates } from "@/lib/db/prisma";
import type {
     InvitationStatus,
     Milestone as PrismaMilestone,
     MyTask as PrismaMyTask,
     MyTaskGroup as PrismaMyTaskGroup,
     Profile as PrismaProfile,
     Project as PrismaProject,
     ProjectInvitation as PrismaProjectInvitation,
     ProjectPermission,
     ProjectRole,
     Task as PrismaTask,
     TaskStatus,
} from "@prisma/client";

export type ApiResponse = {
     status: "success" | "error";
     data: any | null;
     error: {
          code: number;
          message: string;
     } | null;
};

export type Task = SerializedDates<PrismaTask>;
export type MyTask = SerializedDates<PrismaMyTask>;
export type MyTaskGroup = SerializedDates<PrismaMyTaskGroup>;
export type Project = SerializedDates<PrismaProject>;
export type Profile = SerializedDates<PrismaProfile>;
export type Milestone = SerializedDates<PrismaMilestone>;
export type ProjectInvitation = SerializedDates<PrismaProjectInvitation>;
export type { InvitationStatus, ProjectPermission, ProjectRole, TaskStatus };
