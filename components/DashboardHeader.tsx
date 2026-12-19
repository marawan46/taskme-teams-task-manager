import { getCurrentUser } from "@/lib/auth/session";
import { profileService } from "@/lib/features/profiles";
import { NavUser } from "./nav-user";
import { NotificationDropdown } from "./notification-dropdown";
import { SidebarTrigger } from "./ui/sidebar";

export default async function DashboardHeader() {
     const user = await getCurrentUser();

     const profile = user
          ? await profileService.getProfileById(user.id)
          : null;

     const fullName =
          profile?.full_name ??
          user?.name ??
          user?.email?.split("@")[0] ??
          "User";

     const email = profile?.email ?? user?.email ?? "";
     const avatarUrl = profile?.avatar_url ?? user?.image ?? "";

     const userData = {
          id: user?.id,
          name: fullName,
          email,
          avatar: avatarUrl,
     };

     return (
          <header className="border-b *:border-border sticky top-0 z-40 bg-background">
               <div className="flex items-center justify-between px-4 py-2">
                    <div className="flex items-center gap-4">
                         <SidebarTrigger className="-ml-1" />
                    </div>
                    <div className="flex items-center gap-4">
                         <NotificationDropdown />
                         <NavUser user={userData} />
                    </div>
               </div>
          </header>
     );
}
