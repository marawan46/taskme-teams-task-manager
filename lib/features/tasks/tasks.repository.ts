import { type DbClient, prisma, serializeDates } from "@/lib/db/prisma";
import type { TaskStatus } from "@prisma/client";
import type { UpdateTaskInput } from "./tasks.types";

export const tasksRepository = {
     async findByProject(projectId: string, db: DbClient = prisma) {
          const tasks = await db.task.findMany({
               where: { project_id: projectId },
               include: {
                    assigned_profile: {
                         select: {
                              full_name: true,
                              avatar_url: true,
                         },
                    },
               },
               orderBy: { due_date: "asc" },
          });
          return serializeDates(tasks);
     },

     async findAssignedToUser(userId: string, db: DbClient = prisma) {
          const tasks = await db.task.findMany({
               where: { assigned_to: userId },
               include: {
                    projects: {
                         select: { name: true },
                    },
                    assigned_profile: {
                         select: {
                              full_name: true,
                              avatar_url: true,
                         },
                    },
               },
               orderBy: { due_date: "asc" },
          });
          return serializeDates(
               tasks.map((t) => ({
                    ...t,
                    profiles: t.assigned_profile,
               })),
          );
     },

     async findAssignedSummaryByUser(userId: string, db: DbClient = prisma) {
          return db.task.findMany({
               where: { assigned_to: userId },
               select: { id: true, status: true },
          });
     },

     async findById(id: string, db: DbClient = prisma) {
          const task = await db.task.findUnique({
               where: { id },
          });
          return task ? serializeDates(task) : null;
     },

     async create(
          data: {
               project_id: string;
               parent_milestone_id: string;
               parent_task_id?: string | null;
               title: string;
               description: string | null;
               assigned_to: string;
               created_by: string;
               due_date: Date;
               priority: number;
               status: TaskStatus;
          },
          db: DbClient = prisma,
     ) {
          const task = await db.task.create({
               data: {
                    project_id: data.project_id,
                    parent_milestone_id: data.parent_milestone_id,
                    parent_task_id: data.parent_task_id ?? null,
                    title: data.title,
                    description: data.description,
                    assigned_to: data.assigned_to,
                    created_by: data.created_by,
                    due_date: data.due_date,
                    priority: data.priority,
                    status: data.status,
               },
          });
          return serializeDates(task);
     },

     async update(id: string, data: UpdateTaskInput, db: DbClient = prisma) {
          const task = await db.task.update({
               where: { id },
               data: {
                    ...data,
                    updated_at: new Date(),
               },
          });
          return serializeDates(task);
     },

     async delete(id: string, db: DbClient = prisma) {
          await db.task.delete({
               where: { id },
          });
     },
};

