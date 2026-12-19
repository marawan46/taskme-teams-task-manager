import type { SerializedDates } from "@/lib/db/prisma";
import type {
     MyTask as PrismaMyTask,
     MyTaskGroup as PrismaMyTaskGroup,
} from "@prisma/client";

export type MyTaskEntity = SerializedDates<PrismaMyTask>;
export type MyTaskGroupEntity = SerializedDates<PrismaMyTaskGroup>;

export interface CreatePersonalTaskInput {
     name: string;
     description?: string | null;
     priority: number;
     due_date: Date;
     group_id: string;
}

export interface UpdatePersonalTaskInput {
     name?: string;
     description?: string | null;
     priority?: number;
     due_date?: Date;
     group_id?: string;
     completed?: boolean;
}

