import { type DbClient, prisma, serializeDates } from "@/lib/db/prisma";
import type { ProjectPermission } from "@prisma/client";
import type { AddMemberInput } from "./members.types";

export const membersRepository = {
     async findMember(
          projectId: string,
          userId: string,
          db: DbClient = prisma,
     ) {
          const member = await db.projectMember.findUnique({
               where: {
                    project_id_user_id: {
                         project_id: projectId,
                         user_id: userId,
                    },
               },
          });
          return member ? serializeDates(member) : null;
     },

     async findByProject(projectId: string, db: DbClient = prisma) {
          const members = await db.projectMember.findMany({
               where: { project_id: projectId },
               select: {
                    user_id: true,
                    role: true,
                    role_tag: true,
                    joined_at: true,
                    profiles: {
                         select: {
                              full_name: true,
                              avatar_url: true,
                         },
                    },
               },
          });
          return serializeDates(members);
     },

     async findByUserWithProjects(userId: string, db: DbClient = prisma) {
          const memberships = await db.projectMember.findMany({
               where: { user_id: userId },
               select: {
                    role: true,
                    role_tag: true,
                    joined_at: true,
                    projects: {
                         select: {
                              id: true,
                              name: true,
                              description: true,
                              due_date: true,
                         },
                    },
               },
          });
          return serializeDates(memberships);
     },

     async addMember(data: AddMemberInput, db: DbClient = prisma) {
          const member = await db.projectMember.create({
               data: {
                    project_id: data.project_id,
                    user_id: data.user_id,
                    role: data.role,
                    role_tag: data.role_tag ?? null,
               },
          });
          return serializeDates(member);
     },

     async updateRoleTag(
          projectId: string,
          userId: string,
          roleTag: string | null,
          db: DbClient = prisma,
     ) {
          await db.projectMember.updateMany({
               where: {
                    project_id: projectId,
                    user_id: userId,
               },
               data: {
                    role_tag: roleTag,
               },
          });
     },

     async getPermissions(
          projectId: string,
          userId: string,
          db: DbClient = prisma,
     ) {
          return db.projectMemberPermission.findMany({
               where: {
                    project_id: projectId,
                    user_id: userId,
               },
               select: {
                    permission: true,
               },
          });
     },

     async hasExplicitPermission(
          projectId: string,
          userId: string,
          permission: ProjectPermission,
          db: DbClient = prisma,
     ) {
          const row = await db.projectMemberPermission.findUnique({
               where: {
                    project_id_user_id_permission: {
                         project_id: projectId,
                         user_id: userId,
                         permission,
                    },
               },
          });
          return row !== null;
     },

     async clearPermissions(
          projectId: string,
          userId: string,
          db: DbClient = prisma,
     ) {
          await db.projectMemberPermission.deleteMany({
               where: {
                    project_id: projectId,
                    user_id: userId,
               },
          });
     },

     async grantPermissions(
          projectId: string,
          userId: string,
          permissions: ProjectPermission[],
          grantedBy: string,
          db: DbClient = prisma,
     ) {
          if (permissions.length === 0) return;
          await db.projectMemberPermission.createMany({
               data: permissions.map((permission) => ({
                    project_id: projectId,
                    user_id: userId,
                    permission,
                    granted_by: grantedBy,
               })),
               skipDuplicates: true,
          });
     },
};

