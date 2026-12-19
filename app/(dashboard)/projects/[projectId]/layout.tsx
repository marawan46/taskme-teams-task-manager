import { CASLProvider } from "@/components/providers/CASLProvider";
import { getCurrentUser } from "@/lib/auth/session";
import { projectService } from "@/lib/features/projects";
import { notFound } from "next/navigation";

export default async function ProjectLayout({
     children,
     params,
}: {
     children: React.ReactNode;
     params: Promise<{ projectId: string }>;
}) {
     const { projectId } = await params;
     const user = await getCurrentUser();

     const access = await projectService.verifyAccessAndGetPermissions(
          user?.id,
          projectId,
     );

     if (!access) {
          notFound();
     }

     return (
          <CASLProvider permissions={access.permissions}>
               {children}
          </CASLProvider>
     );
}
