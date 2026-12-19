import { getCurrentUser } from "@/lib/auth/session";
import { permissionService } from "@/lib/features/permissions";

export async function getUserPermissions(projectId: string): Promise<string[]> {
     const user = await getCurrentUser();
     if (!user) return [];

     return permissionService.getUserPermissionStrings(user.id, projectId);
}
