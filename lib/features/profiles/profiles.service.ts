import { membersRepository } from "@/lib/features/members/members.repository";
import { personalTasksRepository } from "@/lib/features/personal-tasks/personal-tasks.repository";
import { tasksRepository } from "@/lib/features/tasks/tasks.repository";
import { profilesRepository } from "./profiles.repository";
import type { UpdateProfileInput } from "./profiles.types";

export const profileService = {
     async getProfileById(userId: string) {
          return profilesRepository.findById(userId);
     },

     async updateProfile(userId: string, input: UpdateProfileInput) {
          return profilesRepository.update(userId, {
               full_name: input.full_name,
               avatar_url: input.avatar_url || null,
          });
     },

     async getProfilePageData(userId: string) {
          const [profile, memberships, assignedTasks, personalTasks] =
               await Promise.all([
                    profilesRepository.findById(userId),
                    membersRepository.findByUserWithProjects(userId),
                    tasksRepository.findAssignedSummaryByUser(userId),
                    personalTasksRepository.findTasksByUser(userId),
               ]);

          const assignedTasksCount = assignedTasks.length;
          const completedAssignedCount = assignedTasks.filter(
               (t) => t.status === "DONE",
          ).length;
          const personalTasksCount = personalTasks.length;

          return {
               profile,
               memberships,
               assignedTasksCount,
               completedAssignedCount,
               personalTasksCount,
          };
     },
};

