"use server";

import { auth } from "@/lib/auth";
import { getCurrentUser } from "@/lib/auth/session";
import { profileService } from "@/lib/features/profiles";
import type { ApiResponse } from "@/types/index.types";
import { APIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

const UpdateProfileSchema = z.object({
     full_name: z
          .string()
          .trim()
          .min(1, "Full name is required")
          .max(100, "Full name must be 100 characters or less"),
     avatar_url: z
          .string()
          .trim()
          .max(1000, "Avatar URL must be 1000 characters or less")
          .optional()
          .nullable(),
});

const UpdatePasswordSchema = z.object({
     currentPassword: z.string().optional(),
     password: z
          .string()
          .min(6, "Password must be at least 6 characters")
          .max(100, "Password must be 100 characters or less"),
});

export async function updateProfile(
     input: z.infer<typeof UpdateProfileSchema>,
): Promise<ApiResponse> {
     const validation = UpdateProfileSchema.safeParse(input);

     if (!validation.success) {
          return {
               status: "error",
               data: null,
               error: {
                    code: 400,
                    message:
                         validation.error.issues[0]?.message ?? "Invalid input",
               },
          };
     }

     const { full_name, avatar_url } = validation.data;
     const user = await getCurrentUser();

     if (!user) {
          return {
               status: "error",
               data: null,
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     try {
          const data = await profileService.updateProfile(user.id, {
               full_name,
               avatar_url: avatar_url || null,
          });

          // Keep Better Auth user record & cached session in sync
          await auth.api.updateUser({
               body: {
                    name: full_name,
                    image: avatar_url || "",
               },
               headers: await headers(),
          });

          revalidatePath("/profile");
          revalidatePath("/", "layout");

          return {
               status: "success",
               data,
               error: null,
          };
     } catch (err) {
          return {
               status: "error",
               data: null,
               error: {
                    code: 400,
                    message:
                         err instanceof Error
                              ? err.message
                              : "Failed to update profile",
               },
          };
     }
}

export async function updatePassword(
     input: z.infer<typeof UpdatePasswordSchema>,
): Promise<ApiResponse> {
     const validation = UpdatePasswordSchema.safeParse(input);

     if (!validation.success) {
          return {
               status: "error",
               data: null,
               error: {
                    code: 400,
                    message:
                         validation.error.issues[0]?.message ?? "Invalid input",
               },
          };
     }

     const user = await getCurrentUser();

     if (!user) {
          return {
               status: "error",
               data: null,
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     try {
          const reqHeaders = await headers();
          if (validation.data.currentPassword) {
               await auth.api.changePassword({
                    body: {
                         currentPassword: validation.data.currentPassword,
                         newPassword: validation.data.password,
                         revokeOtherSessions: false,
                    },
                    headers: reqHeaders,
               });
          } else {
               await auth.api.setPassword({
                    body: {
                         newPassword: validation.data.password,
                    },
                    headers: reqHeaders,
               });
          }

          return {
               status: "success",
               data: { message: "Password updated successfully" },
               error: null,
          };
     } catch (err) {
          const message =
               err instanceof APIError
                    ? err.message
                    : err instanceof Error
                      ? err.message
                      : "Failed to update password";
          return {
               status: "error",
               data: null,
               error: {
                    code: 400,
                    message,
               },
          };
     }
}
