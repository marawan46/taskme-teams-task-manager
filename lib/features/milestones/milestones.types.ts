import type { SerializedDates } from "@/lib/db/prisma";
import type { Milestone as PrismaMilestone } from "@prisma/client";

export type MilestoneEntity = SerializedDates<PrismaMilestone>;

export interface CreateMilestoneInput {
     project_id: string;
     title: string;
     description?: string | null;
     due_date: Date;
}

export interface UpdateMilestoneInput {
     title?: string;
     description?: string | null;
     due_date?: Date;
}

