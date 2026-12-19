"use server";

import { invitationService } from "@/lib/features/invitations";
import { executeServiceAction } from "@/lib/shared/errors";
import { ApiResponse } from "@/types/index.types";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";

export type InvitationRole = "manager" | "collaborator";

export type AcceptResult = ApiResponse & {
     projectId?: string;
};

const InviteMemberSchema = z.object({
     projectId: z.uuid("Invalid project ID"),
     role_tag: z
          .string()
          .trim()
          .max(20, "Role tag must be 20 characters or less")
          .nullable(),
     email: z.email("Invalid email address").trim().toLowerCase(),
     role: z.enum(["manager", "collaborator"]),
});

export async function inviteMember(
     input: z.infer<typeof InviteMemberSchema>,
): Promise<ApiResponse> {
     const validation = InviteMemberSchema.safeParse(input);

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
                    message: "Sign in required",
               },
          };
     }

     const response = await executeServiceAction(() =>
          invitationService.inviteMember(user.id, validation.data),
     );

     if (response.status === "success") {
          revalidatePath(`/projects/${validation.data.projectId}/members`);
     }

     return response;
}

export async function getProjectInvitations(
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
                    message: "Sign in required",
               },
          };
     }

     return executeServiceAction(() =>
          invitationService.getProjectInvitations(
               user.id,
               user.email,
               projectId,
          ),
     );
}

export async function acceptInvitation(token: string): Promise<AcceptResult> {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const {
          data: { user },
     } = await supabase.auth.getUser();

     try {
          const result = await invitationService.acceptInvitation(user, token);

          if (result.ok) {
               const projectId = (
                    result.invitation as { project_id?: string } | null
               )?.project_id;
               if (projectId) {
                    revalidatePath(`/projects/${projectId}`);
               }
               revalidatePath("/projects");
               return {
                    error: null,
                    status: "success",
                    data: { projectId },
               };
          }

          return {
               data: null,
               status: "error",
               error: {
                    code: 400,
                    message: result.message ?? "Failed to accept invitation",
               },
          };
     } catch {
          return {
               data: null,
               status: "error",
               error: {
                    code: 400,
                    message: "Failed to accept invitation",
               },
          };
     }
}
