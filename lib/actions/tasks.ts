"use server";

import { taskService } from "@/lib/features/tasks";
import { executeServiceAction } from "@/lib/shared/errors";
import { ApiResponse } from "@/types/index.types";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { z } from "zod";

const CreateTaskSchema = z.object({
     project_id: z.uuid("Invalid project ID"),
     parent_milestone_id: z.uuid("Invalid milestone ID"),
     parent_task_id: z.uuid("Invalid parent task ID").optional().nullable(),
     title: z
          .string()
          .min(1, "Task title is required")
          .max(255, "Title must be 255 characters or less"),
     description: z
          .string()
          .max(5000, "Description must be 5000 characters or less")
          .optional()
          .nullable(),
     assigned_to: z.uuid("Invalid assignee"),
     due_date: z.coerce.date(),
     priority: z
          .number()
          .int()
          .min(0, "Priority must be between 0 and 3")
          .max(3, "Priority must be between 0 and 3")
          .default(0),
     status: z
          .enum(["TODO", "IN_PROGRESS", "UNDER_REVIEW", "DONE"])
          .default("TODO"),
});

const UpdateTaskSchema = z.object({
     id: z.uuid("Invalid task ID"),
     title: z
          .string()
          .min(1, "Task title is required")
          .max(255, "Title must be 255 characters or less")
          .optional(),
     description: z
          .string()
          .max(5000, "Description must be 5000 characters or less")
          .optional()
          .nullable(),
     assigned_to: z.uuid("Invalid assignee").optional(),
     due_date: z.coerce.date().optional(),
     priority: z
          .number()
          .int()
          .min(0, "Priority must be between 0 and 3")
          .max(3, "Priority must be between 0 and 3")
          .optional(),
     status: z.enum(["TODO", "IN_PROGRESS", "UNDER_REVIEW", "DONE"]).optional(),
});

const DeleteTaskSchema = z.object({
     id: z.uuid("Invalid task ID"),
});

const TransitionTaskSchema = z.object({
     id: z.uuid("Invalid task ID"),
     status: z.enum(["TODO", "IN_PROGRESS", "UNDER_REVIEW", "DONE"]),
});

export async function createTask(
     input: z.infer<typeof CreateTaskSchema>,
): Promise<ApiResponse> {
     const validation = CreateTaskSchema.safeParse(input);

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
          taskService.createTask(user.id, validation.data),
     );
}

export async function updateTask(
     input: z.infer<typeof UpdateTaskSchema>,
): Promise<ApiResponse> {
     const validation = UpdateTaskSchema.safeParse(input);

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
          taskService.updateTask(user.id, id, updateData),
     );
}

export async function transitionTask(
     input: z.infer<typeof TransitionTaskSchema>,
): Promise<ApiResponse> {
     const validation = TransitionTaskSchema.safeParse(input);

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

     const { id, status } = validation.data;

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
          taskService.transitionTask(user.id, id, status),
     );
}

export async function deleteTask(
     input: z.infer<typeof DeleteTaskSchema>,
): Promise<ApiResponse> {
     const validation = DeleteTaskSchema.safeParse(input);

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
               status: "error",
               data: null,
               error: {
                    code: 401,
                    message: "Authentication required",
               },
          };
     }

     return executeServiceAction(() => taskService.deleteTask(user.id, id));
}
