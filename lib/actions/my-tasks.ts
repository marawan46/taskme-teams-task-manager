"use server";

import { personalTaskService } from "@/lib/features/personal-tasks";
import { taskService } from "@/lib/features/tasks";
import { executeServiceAction } from "@/lib/shared/errors";
import { ApiResponse } from "@/types/index.types";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { z } from "zod";

const CreateMyTaskSchema = z.object({
     name: z
          .string()
          .min(1, "Task name is required")
          .max(255, "Task name must be 255 characters or less"),
     description: z
          .string()
          .max(2000, "Description must be 2000 characters or less")
          .optional()
          .nullable(),
     priority: z
          .number()
          .int()
          .min(0, "Priority must be between 0 and 2")
          .max(2, "Priority must be between 0 and 2")
          .default(0),
     due_date: z.coerce.date(),
     group_id: z.uuid("Invalid group ID"),
});

const UpdateMyTaskSchema = z.object({
     id: z.uuid("Invalid task ID"),
     name: z
          .string()
          .min(1, "Task name is required")
          .max(255, "Task name must be 255 characters or less")
          .optional(),
     description: z
          .string()
          .max(2000, "Description must be 2000 characters or less")
          .optional()
          .nullable(),
     priority: z
          .number()
          .int()
          .min(0, "Priority must be between 0 and 2")
          .max(2, "Priority must be between 0 and 2")
          .optional(),
     due_date: z.coerce.date().optional(),
     group_id: z.uuid("Invalid group ID").optional(),
     completed: z.boolean().optional(),
});

const CreateMyTaskGroupSchema = z.object({
     name: z
          .string()
          .min(1, "Group name is required")
          .max(100, "Group name must be 100 characters or less"),
});

const UpdateMyTaskGroupSchema = z.object({
     id: z.uuid("Invalid group ID"),
     name: z
          .string()
          .min(1, "Group name is required")
          .max(100, "Group name must be 100 characters or less"),
});

const DeleteMyTaskGroupSchema = z.object({
     id: z.uuid("Invalid group ID"),
});

const DeleteMyTaskSchema = z.object({
     id: z.uuid("Invalid task ID"),
});

export async function getMyTasks(): Promise<ApiResponse> {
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

     return executeServiceAction(() => personalTaskService.getMyTasks(user.id));
}

export async function getAssignedTasks(): Promise<ApiResponse> {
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

     return executeServiceAction(() => taskService.getAssignedTasks(user.id));
}

export async function createMyTask(
     input: z.infer<typeof CreateMyTaskSchema>,
): Promise<ApiResponse> {
     const validation = CreateMyTaskSchema.safeParse(input);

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
          personalTaskService.createMyTask(user.id, validation.data),
     );
}

export async function updateMyTask(
     input: z.infer<typeof UpdateMyTaskSchema>,
): Promise<ApiResponse> {
     const validation = UpdateMyTaskSchema.safeParse(input);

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

     const { id, ...updateData } = validation.data;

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
          personalTaskService.updateMyTask(user.id, id, updateData),
     );
}

export async function deleteMyTask(
     input: z.infer<typeof DeleteMyTaskSchema>,
): Promise<ApiResponse> {
     const validation = DeleteMyTaskSchema.safeParse(input);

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
          personalTaskService.deleteMyTask(user.id, id),
     );
}

export async function getMyTaskGroups(): Promise<ApiResponse> {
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
          personalTaskService.getMyTaskGroups(user.id),
     );
}

export async function createMyTaskGroup(
     input: z.infer<typeof CreateMyTaskGroupSchema>,
): Promise<ApiResponse> {
     const validation = CreateMyTaskGroupSchema.safeParse(input);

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

     const { name } = validation.data;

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
          personalTaskService.createMyTaskGroup(user.id, name),
     );
}

export async function updateMyTaskGroup(
     input: z.infer<typeof UpdateMyTaskGroupSchema>,
): Promise<ApiResponse> {
     const validation = UpdateMyTaskGroupSchema.safeParse(input);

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

     const { id, name } = validation.data;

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
          personalTaskService.updateMyTaskGroup(user.id, id, name),
     );
}

export async function deleteMyTaskGroup(
     input: z.infer<typeof DeleteMyTaskGroupSchema>,
): Promise<ApiResponse> {
     const validation = DeleteMyTaskGroupSchema.safeParse(input);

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
          personalTaskService.deleteMyTaskGroup(user.id, id),
     );
}
