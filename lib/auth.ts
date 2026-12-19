import { prisma } from "@/lib/db/prisma";
import { profilesRepository } from "@/lib/features/profiles";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
     database: prismaAdapter(prisma, {
          provider: "postgresql",
     }),
     secret: process.env.BETTER_AUTH_SECRET,
     baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
     emailAndPassword: {
          enabled: true,
          minPasswordLength: 6,
     },
     ...(googleClientId && googleClientSecret
          ? {
                 socialProviders: {
                      google: {
                           clientId: googleClientId,
                           clientSecret: googleClientSecret,
                      },
                 },
            }
          : {}),
     session: {
          cookieCache: {
               enabled: true,
               maxAge: 5 * 60,
          },
     },
     advanced: {
          database: {
               generateId: "uuid",
          },
     },
     databaseHooks: {
          user: {
               create: {
                    after: async (user) => {
                         await profilesRepository.ensureExists({
                              id: user.id,
                              email: user.email,
                              full_name: user.name,
                              avatar_url: user.image ?? null,
                         });
                    },
               },
               update: {
                    after: async (user) => {
                         await profilesRepository.ensureExists({
                              id: user.id,
                              email: user.email,
                              full_name: user.name,
                              avatar_url: user.image ?? null,
                         });
                    },
               },
          },
     },
     plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
export type AuthUser = AuthSession["user"];
