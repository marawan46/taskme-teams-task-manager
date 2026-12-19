import type { SerializedDates } from "@/lib/db/prisma";
import type { Profile as PrismaProfile } from "@prisma/client";

export type ProfileEntity = SerializedDates<PrismaProfile>;

export interface EnsureProfileInput {
     id: string;
     email?: string | null;
     full_name?: string | null;
     avatar_url?: string | null;
}

export interface UpdateProfileInput {
     full_name: string;
     avatar_url?: string | null;
}

