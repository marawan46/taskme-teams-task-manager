import { prisma } from "@/lib/db/prisma";
import { membersRepository } from "@/lib/features/members/members.repository";
import { memberService } from "@/lib/features/members/members.service";
import type { UpdateMemberInfoInput } from "@/lib/features/members/members.types";
import { milestonesRepository } from "@/lib/features/milestones/milestones.repository";
import { permissionService } from "@/lib/features/permissions/permissions.service";
import { tasksRepository } from "@/lib/features/tasks/tasks.repository";
import { ServiceError } from "@/lib/shared/errors";
import { ProjectPermission, ProjectRole } from "@prisma/client";
import { projectsRepository } from "./projects.repository";
import type {
     CreateProjectInput,
     MilestoneProgressStatus,
     UpdateProjectInput,
} from "./projects.types";

export const projectService = {
     async getProjects(userId: string) {
          const data = await projectsRepository.findAllForUser(userId);
          return data.map((project) => {
               const members = project.project_members.map((pm) => ({
                    full_name: pm.profiles?.full_name ?? null,
                    avatar_url: pm.profiles?.avatar_url ?? null,
                    role: pm.role,
                    role_tag: pm.role_tag ?? null,
               }));
               return {
                    ...project,
                    members,
                    memberCount: project.project_members.length,
               };
          });
     },

     async getProjectsByCreator(userId: string) {
          return projectsRepository.findByCreatedBy(userId);
     },

     async getProjectDetails(userId: string, projectId: string) {
          const project = await projectsRepository.findByIdForUser(
               projectId,
               userId,
          );
          if (!project) {
               throw new ServiceError(404, "Project not found");
          }

          const [milestones, tasks, members] = await Promise.all([
               milestonesRepository.findByProject(projectId),
               tasksRepository.findByProject(projectId),
               membersRepository.findByProject(projectId),
          ]);

          const activeTasks = tasks.filter((t) => t.status !== "DONE").length;
          const doneTasks = tasks.filter((t) => t.status === "DONE").length;
          const totalTasks = tasks.length;
          const progress =
               totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

          const milestonesWithStatus = milestones.map((m) => {
               const milestoneTasks = tasks.filter(
                    (t) => t.parent_milestone_id === m.id,
               );
               const milestoneDone = milestoneTasks.filter(
                    (t) => t.status === "DONE",
               ).length;
               const milestoneTotal = milestoneTasks.length;
               const milestoneProgress =
                    milestoneTotal > 0
                         ? Math.round((milestoneDone / milestoneTotal) * 100)
                         : 0;

               let status: MilestoneProgressStatus = "upcoming";
               if (milestoneProgress === 100 && milestoneTotal > 0) {
                    status = "completed";
               } else if (milestoneTotal > 0) {
                    status = "in_progress";
               }

               return {
                    ...m,
                    status,
                    taskCount: milestoneTotal,
                    progress: milestoneProgress,
                    tasks: milestoneTasks,
               };
          });

          const memberData = members.map((m) => ({
               user_id: m.user_id,
               role: m.role,
               role_tag: m.role_tag ?? null,
               full_name: m.profiles?.full_name ?? null,
               avatar_url: m.profiles?.avatar_url ?? null,
          }));

          return {
               project,
               milestones: milestonesWithStatus,
               activeTasks,
               totalTasks,
               progress,
               members: memberData,
               memberCount: memberData.length,
          };
     },

     async createProject(userId: string, input: CreateProjectInput) {
          return prisma.$transaction(async (tx) => {
               const project = await projectsRepository.create(
                    {
                         name: input.name,
                         description: input.description || null,
                         due_date: input.due_date,
                         created_by: userId,
                    },
                    tx,
               );

               await membersRepository.addMember(
                    {
                         project_id: project.id,
                         user_id: userId,
                         role: ProjectRole.OWNER,
                    },
                    tx,
               );

               await permissionService.applyDefaultPermissionsForRole(
                    project.id,
                    userId,
                    ProjectRole.OWNER,
                    { clearExisting: false },
                    tx,
               );

               return project;
          });
     },

     async updateProject(
          userId: string,
          id: string,
          updateData: UpdateProjectInput,
     ) {
          await permissionService.requirePermission(
               userId,
               id,
               ProjectPermission.UPDATE_PROJECT,
               "You do not have permission to update this project",
          );

          return projectsRepository.update(id, {
               ...(updateData.name !== undefined && { name: updateData.name }),
               ...(updateData.description !== undefined && {
                    description: updateData.description,
               }),
               ...(updateData.due_date !== undefined && {
                    due_date: updateData.due_date,
               }),
               updated_at: new Date(),
          });
     },

     async deleteProject(userId: string, id: string) {
          const role = await permissionService.getProjectRole(userId, id);
          const canDelete = await permissionService.hasPermission(
               userId,
               id,
               ProjectPermission.DELETE_PROJECT,
          );

          if (!role || !canDelete) {
               throw new ServiceError(
                    400,
                    "You do not have permission to delete this project",
               );
          }

          await projectsRepository.delete(id);
          return null;
     },

     async updateMemberInfo(callerId: string, input: UpdateMemberInfoInput) {
          return memberService.updateMemberInfo(callerId, input);
     },

     async verifyAccessAndGetPermissions(
          userId: string | undefined,
          projectId: string,
     ) {
          if (!userId) return null;
          const project = await projectsRepository.findByIdForUser(
               projectId,
               userId,
          );
          if (!project) return null;
          const permissions = await permissionService.getUserPermissionStrings(
               userId,
               projectId,
          );
          return { project, permissions };
     },
};

