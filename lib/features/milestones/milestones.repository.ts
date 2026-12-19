import { type DbClient, prisma, serializeDates } from "@/lib/db/prisma";
import type { UpdateMilestoneInput } from "./milestones.types";

export const milestonesRepository = {
     async findByProject(projectId: string, db: DbClient = prisma) {
          const milestones = await db.milestone.findMany({
               where: { project_id: projectId },
               orderBy: { created_at: "asc" },
          });
          return serializeDates(milestones);
     },

     async findById(id: string, db: DbClient = prisma) {
          const milestone = await db.milestone.findUnique({
               where: { id },
          });
          return milestone ? serializeDates(milestone) : null;
     },

     async create(
          data: {
               project_id: string;
               created_by: string;
               title: string;
               description: string | null;
               due_date: Date;
          },
          db: DbClient = prisma,
     ) {
          const milestone = await db.milestone.create({
               data,
          });
          return serializeDates(milestone);
     },

     async update(
          id: string,
          data: UpdateMilestoneInput,
          db: DbClient = prisma,
     ) {
          const milestone = await db.milestone.update({
               where: { id },
               data: {
                    ...data,
                    updated_at: new Date(),
               },
          });
          return serializeDates(milestone);
     },

     async delete(id: string, db: DbClient = prisma) {
          await db.milestone.delete({
               where: { id },
          });
     },
};

