import { type DbClient, prisma, serializeDates } from "@/lib/db/prisma";

export const projectsRepository = {
     async findAllForUser(userId: string, db: DbClient = prisma) {
          const projects = await db.project.findMany({
               where: {
                    OR: [
                         { created_by: userId },
                         {
                              project_members: {
                                   some: { user_id: userId },
                              },
                         },
                    ],
               },
               include: {
                    project_members: {
                         select: {
                              user_id: true,
                              role: true,
                              role_tag: true,
                              profiles: {
                                   select: {
                                        full_name: true,
                                        avatar_url: true,
                                   },
                              },
                         },
                    },
               },
               orderBy: { created_at: "desc" },
          });
          return serializeDates(projects);
     },

     async findByCreatedBy(userId: string, db: DbClient = prisma) {
          const projects = await db.project.findMany({
               where: { created_by: userId },
          });
          return serializeDates(projects);
     },

     async findById(projectId: string, db: DbClient = prisma) {
          const project = await db.project.findUnique({
               where: { id: projectId },
          });
          return project ? serializeDates(project) : null;
     },

     async findByIdForUser(
          projectId: string,
          userId: string,
          db: DbClient = prisma,
     ) {
          const project = await db.project.findFirst({
               where: {
                    id: projectId,
                    OR: [
                         { created_by: userId },
                         {
                              project_members: {
                                   some: { user_id: userId },
                              },
                         },
                    ],
               },
          });
          return project ? serializeDates(project) : null;
     },

     async create(
          data: {
               name: string;
               description: string | null;
               due_date: Date;
               created_by: string;
          },
          db: DbClient = prisma,
     ) {
          const project = await db.project.create({
               data,
          });
          return serializeDates(project);
     },

     async update(
          projectId: string,
          data: {
               name?: string;
               description?: string | null;
               due_date?: Date;
               updated_at?: Date;
          },
          db: DbClient = prisma,
     ) {
          const project = await db.project.update({
               where: { id: projectId },
               data: {
                    ...data,
                    updated_at: data.updated_at ?? new Date(),
               },
          });
          return serializeDates(project);
     },

     async delete(projectId: string, db: DbClient = prisma) {
          await db.project.delete({
               where: { id: projectId },
          });
     },
};

