import { CASLProvider } from "@/components/providers/CASLProvider";
import { projectService } from "@/lib/features/projects";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export default async function ProjectLayout({
     children,
     params,
}: {
     children: React.ReactNode;
     params: Promise<{ projectId: string }>;
}) {
     const { projectId } = await params;
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);

     const {
          data: { user },
     } = await supabase.auth.getUser();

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
