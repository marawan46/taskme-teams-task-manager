"use server";

import { projectService } from "@/lib/features/projects";
import { executeServiceAction } from "@/lib/shared/errors";
import { ApiResponse } from "@/types/index.types";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { z } from "zod";

const CreateProjectSchema = z.object({
     name: z
          .string()
          .min(1, "Project name is required")
          .max(255, "Project name must be 255 characters or less"),
     description: z
          .string()
          .max(1000, "Description must be 1000 characters or less")
          .optional()
          .nullable(),
     due_date: z.coerce
          .date()
          .min(new Date(), "Due date must be in the future"),
});

const UpdateProjectSchema = z.object({
     id: z.uuid("Invalid project ID"),
     name: z
          .string()
          .min(1, "Project name is required")
          .max(255, "Project name must be 255 characters or less")
          .optional(),
     description: z
          .string()
          .max(1000, "Description must be 1000 characters or less")
          .optional()
          .nullable(),
     due_date: z.coerce.date().optional(),
});

const DeleteProjectSchema = z.object({
     id: z.uuid("Invalid project ID"),
});

const UpdateMemberInfoSchema = z.object({
     projectId: z.uuid("Invalid project ID"),
     userId: z.uuid("Invalid user ID"),
     roleTag: z
          .string()
          .max(50, "Role tag must be 50 characters or less")
          .optional()
          .nullable(),
});

export async function getProjects(): Promise<ApiResponse> {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          return {
               data: null,
               status: "error",
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     return executeServiceAction(() => projectService.getProjects(user.id));
}

export async function getProjectDetails(
     projectId: string,
): Promise<ApiResponse> {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          return {
               data: null,
               status: "error",
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     return executeServiceAction(() =>
          projectService.getProjectDetails(user.id, projectId),
     );
}

export async function createProject(
     input: z.infer<typeof CreateProjectSchema>,
): Promise<ApiResponse> {
     const validation = CreateProjectSchema.safeParse(input);

     if (!validation.success) {
          return {
               data: null,
               status: "error",
               error: {
                    code: 400,
                    message: validation.error.issues[0].message,
               },
          };
     }

     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          return {
               data: null,
               status: "error",
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     return executeServiceAction(() =>
          projectService.createProject(user.id, validation.data),
     );
}

export async function updateProject(
     input: z.infer<typeof UpdateProjectSchema>,
): Promise<ApiResponse> {
     const validation = UpdateProjectSchema.safeParse(input);

     if (!validation.success) {
          return {
               status: "error",
               data: null,
               error: {
                    code: 400,
                    message: validation.error.issues[0].message,
               },
          };
     }

     const { id, ...updateData } = validation.data;

     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const {
          data: { user },
     } = await supabase.auth.getUser();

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

     return executeServiceAction(() =>
          projectService.updateProject(user.id, id, updateData),
     );
}

export async function deleteProject(
     input: z.infer<typeof DeleteProjectSchema>,
): Promise<ApiResponse> {
     const validation = DeleteProjectSchema.safeParse(input);

     if (!validation.success) {
          return {
               status: "error",
               data: null,
               error: {
                    code: 400,
                    message: validation.error.issues[0].message,
               },
          };
     }

     const { id } = validation.data;

     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          return {
               data: null,
               status: "error",
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     return executeServiceAction(() =>
          projectService.deleteProject(user.id, id),
     );
}

export async function updateMemberInfo(
     input: z.infer<typeof UpdateMemberInfoSchema>,
): Promise<ApiResponse> {
     const validation = UpdateMemberInfoSchema.safeParse(input);

     if (!validation.success) {
          return {
               data: null,
               status: "error",
               error: {
                    code: 400,
                    message: validation.error.issues[0].message,
               },
          };
     }

     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          return {
               data: null,
               status: "error",
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     return executeServiceAction(() =>
          projectService.updateMemberInfo(user.id, validation.data),
     );
}
