import type { SerializedDates } from "@/lib/db/prisma";
import type { Task as PrismaTask, TaskStatus } from "@prisma/client";

export type TaskEntity = SerializedDates<PrismaTask>;

export interface CreateTaskInput {
     project_id: string;
     parent_milestone_id: string;
     parent_task_id?: string | null;
     title: string;
     description?: string | null;
     assigned_to: string;
     due_date: Date;
     priority: number;
     status: TaskStatus;
}

export interface UpdateTaskInput {
     title?: string;
     description?: string | null;
     assigned_to?: string;
     due_date?: Date;
     priority?: number;
     status?: TaskStatus;
}

export type { TaskStatus };

