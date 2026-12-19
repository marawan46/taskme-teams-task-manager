import type { SerializedDates } from "@/lib/db/prisma";
import type {
     ProjectMember as PrismaProjectMember,
     ProjectPermission,
     ProjectRole,
} from "@prisma/client";

export type ProjectMemberEntity = SerializedDates<PrismaProjectMember>;

export interface AddMemberInput {
     project_id: string;
     user_id: string;
     role: ProjectRole;
     role_tag?: string | null;
}

export interface UpdateMemberInfoInput {
     projectId: string;
     userId: string;
     roleTag?: string | null;
}

export type { ProjectPermission, ProjectRole };

