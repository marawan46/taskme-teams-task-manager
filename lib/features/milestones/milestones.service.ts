import { permissionService } from "@/lib/features/permissions/permissions.service";
import { ProjectPermission } from "@prisma/client";
import { milestonesRepository } from "./milestones.repository";
import type { CreateMilestoneInput } from "./milestones.types";

export const milestoneService = {
     async createMilestone(userId: string, input: CreateMilestoneInput) {
          await permissionService.requirePermission(
               userId,
               input.project_id,
               ProjectPermission.ADD_MILESTONES,
               "You do not have permission to add milestones",
          );

          return milestonesRepository.create({
               project_id: input.project_id,
               created_by: userId,
               title: input.title,
               description: input.description || null,
               due_date: input.due_date,
          });
     },
};

