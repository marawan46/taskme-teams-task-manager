import { type DbClient, prisma, serializeDates } from "@/lib/db/prisma";
import type { UpdatePersonalTaskInput } from "./personal-tasks.types";

export const personalTasksRepository = {
     async findTasksByUser(userId: string, db: DbClient = prisma) {
          const tasks = await db.myTask.findMany({
               where: { user_id: userId },
               orderBy: [{ completed: "asc" }, { due_date: "asc" }],
          });
          return serializeDates(tasks);
     },

     async findTasksByUserOrderedByCreated(
          userId: string,
          db: DbClient = prisma,
     ) {
          const tasks = await db.myTask.findMany({
               where: { user_id: userId },
               orderBy: { created_at: "desc" },
          });
          return serializeDates(tasks);
     },

     async findTaskByIdAndUser(
          id: string,
          userId: string,
          db: DbClient = prisma,
     ) {
          const task = await db.myTask.findFirst({
               where: { id, user_id: userId },
          });
          return task ? serializeDates(task) : null;
     },

     async createTask(
          data: {
               user_id: string;
               name: string;
               description: string | null;
               priority: number;
               due_date: Date;
               group_id: string;
          },
          db: DbClient = prisma,
     ) {
          const task = await db.myTask.create({
               data,
          });
          return serializeDates(task);
     },

     async updateTask(
          id: string,
          data: UpdatePersonalTaskInput,
          db: DbClient = prisma,
     ) {
          const task = await db.myTask.update({
               where: { id },
               data: {
                    ...data,
                    updated_at: new Date(),
               },
          });
          return serializeDates(task);
     },

     async deleteTask(id: string, db: DbClient = prisma) {
          await db.myTask.delete({
               where: { id },
          });
     },

     async findGroupsByUser(userId: string, db: DbClient = prisma) {
          const groups = await db.myTaskGroup.findMany({
               where: { user_id: userId },
               orderBy: { created_at: "asc" },
          });
          return serializeDates(groups);
     },

     async findGroupByIdAndUser(
          groupId: string,
          userId: string,
          db: DbClient = prisma,
     ) {
          const group = await db.myTaskGroup.findFirst({
               where: {
                    id: groupId,
                    user_id: userId,
               },
          });
          return group ? serializeDates(group) : null;
     },

     async createGroup(
          data: { user_id: string; name: string },
          db: DbClient = prisma,
     ) {
          const group = await db.myTaskGroup.create({
               data,
          });
          return serializeDates(group);
     },

     async updateGroup(
          id: string,
          data: { name: string },
          db: DbClient = prisma,
     ) {
          const group = await db.myTaskGroup.update({
               where: { id },
               data: {
                    name: data.name,
                    updated_at: new Date(),
               },
          });
          return serializeDates(group);
     },

     async deleteGroup(id: string, db: DbClient = prisma) {
          await db.myTaskGroup.delete({
               where: { id },
          });
     },
};

