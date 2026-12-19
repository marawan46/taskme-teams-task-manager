import { personalTaskService } from "@/lib/features/personal-tasks";
import { projectService } from "@/lib/features/projects";
import { taskService } from "@/lib/features/tasks";
import { ApiResponse, type MyTask, type Task } from "@/types/index.types";
import { SupabaseClient } from "@supabase/supabase-js";

export const fetchProjects = async (
     supabaseClient: SupabaseClient,
): Promise<ApiResponse> => {
     const {
          data: { user },
     } = await supabaseClient.auth.getUser();

     if (!user) {
          return {
               status: "error",
               error: {
                    code: 401,
                    message: "Authentication required",
               },
               data: null,
          };
     }

     try {
          const data = await projectService.getProjectsByCreator(user.id);
          return {
               error: null,
               status: "success",
               data,
          };
     } catch {
          return {
               status: "error",
               error: {
                    code: 400,
                    message: "Something went wrong while fetching projects",
               },
               data: null,
          };
     }
};

export type ProjectTaskRow = Task & {
     projects: { name: string } | null;
     profiles: { full_name: string | null; avatar_url: string | null } | null;
};

export async function fetchProjectTasks(
     supabase: SupabaseClient,
): Promise<{ data: ProjectTaskRow[] | null; error: string | null }> {
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          return { data: [], error: null };
     }

     try {
          const data = await taskService.getAssignedTasks(user.id);
          return { data: data as ProjectTaskRow[], error: null };
     } catch (err) {
          return {
               data: null,
               error:
                    err instanceof Error ? err.message : "Failed to fetch tasks",
          };
     }
}

export async function fetchMyTasks(
     supabase: SupabaseClient,
): Promise<{ data: MyTask[] | null; error: string | null }> {
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          return { data: [], error: null };
     }

     try {
          const data = await personalTaskService.getMyTasksOrderedByCreated(
               user.id,
          );
          return { data: data as MyTask[], error: null };
     } catch (err) {
          return {
               data: null,
               error:
                    err instanceof Error
                         ? err.message
                         : "Failed to fetch personal tasks",
          };
     }
}
