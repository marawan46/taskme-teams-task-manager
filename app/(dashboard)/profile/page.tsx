import { ProfileForm } from "@/components/profile/profile-form";
import { ProfileHeader } from "@/components/profile/profile-header";
import {
     ProfileProjects,
     type MemberProjectItem,
} from "@/components/profile/profile-projects";
import { ProfileStats } from "@/components/profile/profile-stats";
import { SecurityForm } from "@/components/profile/security-form";
import {
     Breadcrumb,
     BreadcrumbItem,
     BreadcrumbLink,
     BreadcrumbList,
     BreadcrumbPage,
     BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { profileService } from "@/lib/features/profiles";
import type { Profile } from "@/types/index.types";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata = {
     title: "User Profile | TaskMe",
     description:
          "Manage your personal profile, credentials, and project roles.",
};

export default async function ProfilePage() {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);

     const {
          data: { user },
     } = await supabase.auth.getUser();

     if (!user) {
          redirect("/login");
     }

     const {
          profile,
          memberships: rawMemberships,
          assignedTasksCount,
          completedAssignedCount,
          personalTasksCount,
     } = await profileService.getProfilePageData(user.id);

     const memberships =
          (rawMemberships as unknown as MemberProjectItem[]) ?? [];

     return (
          <div className="flex bg-primary-foreground min-h-screen flex-col p-6 md:p-8 space-y-8">
               {/* Breadcrumbs */}
               <div>
                    <Breadcrumb>
                         <BreadcrumbList>
                              <BreadcrumbItem>
                                   <BreadcrumbLink href="/dashboard">
                                        Dashboard
                                   </BreadcrumbLink>
                              </BreadcrumbItem>
                              <BreadcrumbSeparator />
                              <BreadcrumbItem>
                                   <BreadcrumbPage>User Profile</BreadcrumbPage>
                              </BreadcrumbItem>
                         </BreadcrumbList>
                    </Breadcrumb>
               </div>

               {/* Top Profile Banner */}
               <ProfileHeader
                    profile={profile as Profile | null}
                    email={profile?.email || user.email || ""}
                    createdAt={user.created_at}
               />

               {/* Workspace Statistics */}
               <ProfileStats
                    projectCount={memberships.length}
                    assignedTasksCount={assignedTasksCount}
                    completedAssignedCount={completedAssignedCount}
                    personalTasksCount={personalTasksCount}
               />

               {/* Profile Forms and Details */}
               <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-7 space-y-8">
                         <ProfileForm
                              profile={profile as Profile | null}
                              email={profile?.email || user.email || ""}
                         />
                         <ProfileProjects memberships={memberships} />
                    </div>

                    <div className="lg:col-span-5 space-y-8">
                         <SecurityForm />
                    </div>
               </div>
          </div>
     );
}
