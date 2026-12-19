"use server";

import { getCurrentUser } from "@/lib/auth/session";
import { milestoneService } from "@/lib/features/milestones";
import { executeServiceAction } from "@/lib/shared/errors";
import { ApiResponse } from "@/types/index.types";
import { z } from "zod";

const CreateMilestoneSchema = z.object({
     project_id: z.uuid("Invalid project ID"),
     title: z
          .string()
          .min(1, "Milestone title is required")
          .max(255, "Title must be 255 characters or less"),
     description: z
          .string()
          .max(1000, "Description must be 1000 characters or less")
          .optional()
          .nullable(),
     due_date: z.coerce
          .date()
          .min(new Date(), "Due date must be in the future"),
});

export async function createMilestone(
     input: z.infer<typeof CreateMilestoneSchema>,
): Promise<ApiResponse> {
     const validation = CreateMilestoneSchema.safeParse(input);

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

     const user = await getCurrentUser();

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
          milestoneService.createMilestone(user.id, validation.data),
     );
}
