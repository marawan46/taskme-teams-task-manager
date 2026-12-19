import { Prisma, PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
     prisma: PrismaClient | undefined;
};

export const prisma =
     globalForPrisma.prisma ??
     new PrismaClient({
          log:
               process.env.NODE_ENV === "development"
                    ? ["error", "warn"]
                    : ["error"],
     });

if (process.env.NODE_ENV !== "production") {
     globalForPrisma.prisma = prisma;
}

export type DbClient = PrismaClient | Prisma.TransactionClient;

export type SerializedDates<T> = T extends Date
     ? string
     : T extends Array<infer U>
       ? Array<SerializedDates<U>>
       : T extends object
         ? { [K in keyof T]: SerializedDates<T[K]> }
         : T;

/**
 * Recursively converts Prisma Date instances into ISO-8601 strings so returned
 * entities remain 100% compatible with existing UI components and Database Row types.
 */
export function serializeDates<T>(value: T): SerializedDates<T> {
     if (value instanceof Date) {
          return value.toISOString() as SerializedDates<T>;
     }
     if (Array.isArray(value)) {
          return value.map((item) => serializeDates(item)) as SerializedDates<T>;
     }
     if (value !== null && typeof value === "object") {
          const result: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(value)) {
               result[k] = serializeDates(v);
          }
          return result as SerializedDates<T>;
     }
     return value as SerializedDates<T>;
}
