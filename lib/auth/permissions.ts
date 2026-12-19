import { permissionService } from "@/lib/features/permissions";
import { SupabaseClient } from "@supabase/supabase-js";

export async function getUserPermissions(
     supabase: SupabaseClient,
     projectId: string,
): Promise<string[]> {
     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) return [];

     return permissionService.getUserPermissionStrings(user.id, projectId);
}
