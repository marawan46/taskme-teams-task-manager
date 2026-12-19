import { type DbClient, prisma, serializeDates } from "@/lib/db/prisma";
import type { EnsureProfileInput, UpdateProfileInput } from "./profiles.types";

export const profilesRepository = {
     async findById(id: string, db: DbClient = prisma) {
          const profile = await db.profile.findUnique({
               where: { id },
          });
          return profile ? serializeDates(profile) : null;
     },

     async findByIds(ids: string[], db: DbClient = prisma) {
          if (ids.length === 0) return [];
          const profiles = await db.profile.findMany({
               where: { id: { in: ids } },
               select: {
                    id: true,
                    full_name: true,
                    email: true,
                    avatar_url: true,
               },
          });
          return serializeDates(profiles);
     },

     async findByEmailCaseInsensitive(email: string, db: DbClient = prisma) {
          const profile = await db.profile.findFirst({
               where: {
                    email: {
                         equals: email,
                         mode: "insensitive",
                    },
               },
          });
          return profile ? serializeDates(profile) : null;
     },

     async ensureExists(data: EnsureProfileInput, db: DbClient = prisma) {
          const profile = await db.profile.upsert({
               where: { id: data.id },
               update: {},
               create: {
                    id: data.id,
                    email: data.email ?? null,
                    full_name: data.full_name ?? null,
                    avatar_url: data.avatar_url ?? null,
               },
          });
          return serializeDates(profile);
     },

     async update(
          id: string,
          data: UpdateProfileInput,
          db: DbClient = prisma,
     ) {
          const profile = await db.profile.update({
               where: { id },
               data: {
                    full_name: data.full_name,
                    avatar_url: data.avatar_url ?? null,
               },
          });
          return serializeDates(profile);
     },
};

