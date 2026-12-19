import { type DbClient, prisma, serializeDates } from "@/lib/db/prisma";
import type { InvitationStatus } from "@prisma/client";
import type { CreateInvitationRecordInput } from "./invitations.types";

export const invitationsRepository = {
     async findByProject(projectId: string, db: DbClient = prisma) {
          const invitations = await db.projectInvitation.findMany({
               where: { project_id: projectId },
               orderBy: { created_at: "desc" },
          });
          return serializeDates(invitations);
     },

     async findById(id: string, db: DbClient = prisma) {
          const invitation = await db.projectInvitation.findUnique({
               where: { id },
          });
          return invitation ? serializeDates(invitation) : null;
     },

     async findPendingByProjectAndEmail(
          projectId: string,
          email: string,
          db: DbClient = prisma,
     ) {
          const invitation = await db.projectInvitation.findFirst({
               where: {
                    project_id: projectId,
                    email: email.toLowerCase(),
                    status: "PENDING",
               },
          });
          return invitation ? serializeDates(invitation) : null;
     },

     async findPendingByTokenHash(tokenHash: string, db: DbClient = prisma) {
          return db.projectInvitation.findFirst({
               where: {
                    token_hash: tokenHash,
                    status: "PENDING",
               },
          });
     },

     async create(data: CreateInvitationRecordInput, db: DbClient = prisma) {
          const invitation = await db.projectInvitation.create({
               data: {
                    project_id: data.project_id,
                    email: data.email.toLowerCase(),
                    role: data.role,
                    role_tag: data.role_tag,
                    invited_by: data.invited_by,
                    token_hash: data.token_hash,
               },
          });
          return serializeDates(invitation);
     },

     async updateStatus(
          id: string,
          status: InvitationStatus,
          acceptedAt?: Date | null,
          db: DbClient = prisma,
     ) {
          const invitation = await db.projectInvitation.update({
               where: { id },
               data: {
                    status,
                    ...(acceptedAt !== undefined && {
                         accepted_at: acceptedAt,
                    }),
               },
          });
          return serializeDates(invitation);
     },

     async deleteById(id: string, db: DbClient = prisma) {
          await db.projectInvitation.delete({
               where: { id },
          });
     },

     async expireOverduePending(db: DbClient = prisma) {
          const result = await db.projectInvitation.updateMany({
               where: {
                    status: "PENDING",
                    expires_at: { lte: new Date() },
               },
               data: {
                    status: "EXPIRED",
               },
          });
          return result.count;
     },
};

