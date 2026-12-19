import type { SerializedDates } from "@/lib/db/prisma";
import type { Project as PrismaProject, ProjectRole } from "@prisma/client";

export type ProjectEntity = SerializedDates<PrismaProject>;

export interface CreateProjectInput {
     name: string;
     description?: string | null;
     due_date: Date;
}

export interface UpdateProjectInput {
     name?: string;
     description?: string | null;
     due_date?: Date;
}

export interface ProjectMemberSummary {
     user_id?: string;
     full_name: string | null;
     avatar_url: string | null;
     role: ProjectRole;
     role_tag: string | null;
}

export type MilestoneProgressStatus = "completed" | "in_progress" | "upcoming";

