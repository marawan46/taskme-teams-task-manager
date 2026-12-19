import { permissionService } from "@/lib/features/permissions/permissions.service";
import { ServiceError } from "@/lib/shared/errors";
import { ProjectPermission, TaskStatus } from "@prisma/client";
import { tasksRepository } from "./tasks.repository";
import type { CreateTaskInput, UpdateTaskInput } from "./tasks.types";

export function validateTaskStatusTransition(
     oldStatus: TaskStatus,
     newStatus: TaskStatus,
     canApprove: boolean,
): void {
     if (oldStatus === newStatus) return;

     switch (oldStatus) {
          case TaskStatus.TODO:
               if (newStatus !== TaskStatus.IN_PROGRESS) {
                    throw new ServiceError(
                         400,
                         `TODO can only transition to IN_PROGRESS, got ${newStatus}`,
                    );
               }
               break;
          case TaskStatus.IN_PROGRESS:
               if (newStatus !== TaskStatus.UNDER_REVIEW) {
                    throw new ServiceError(
                         400,
                         `IN_PROGRESS can only transition to UNDER_REVIEW, got ${newStatus}`,
                    );
               }
               break;
          case TaskStatus.UNDER_REVIEW:
               if (
                    (newStatus !== TaskStatus.DONE &&
                         newStatus !== TaskStatus.IN_PROGRESS) ||
                    !canApprove
               ) {
                    throw new ServiceError(
                         400,
                         `UNDER_REVIEW can only transition to DONE or IN_PROGRESS, got ${newStatus}`,
                    );
               }
               break;
          case TaskStatus.DONE:
               throw new ServiceError(
                    400,
                    "DONE is a terminal status — no transitions allowed",
               );
          default:
               throw new ServiceError(400, `unexpected status ${oldStatus}`);
     }
}

export const taskService = {
     async getAssignedTasks(userId: string) {
          return tasksRepository.findAssignedToUser(userId);
     },

     async createTask(userId: string, input: CreateTaskInput) {
          await permissionService.requirePermission(
               userId,
               input.project_id,
               ProjectPermission.ADD_TASKS,
               "You do not have permission to add tasks",
          );

          return tasksRepository.create({
               project_id: input.project_id,
               parent_milestone_id: input.parent_milestone_id,
               parent_task_id: input.parent_task_id ?? null,
               title: input.title,
               description: input.description || null,
               assigned_to: input.assigned_to,
               created_by: userId,
               due_date: input.due_date,
               priority: input.priority,
               status: input.status,
          });
     },

     async updateTask(userId: string, id: string, updateData: UpdateTaskInput) {
          const existing = await tasksRepository.findById(id);
          if (!existing) {
               throw new ServiceError(404, "Task not found");
          }

          await permissionService.requirePermission(
               userId,
               existing.project_id,
               ProjectPermission.UPDATE_TASKS,
               "You do not have permission to update tasks",
          );

          if (
               updateData.status !== undefined &&
               updateData.status !== existing.status
          ) {
               const canApprove = await permissionService.hasPermission(
                    userId,
                    existing.project_id,
                    ProjectPermission.APPROVE_TASKS,
               );
               validateTaskStatusTransition(
                    existing.status,
                    updateData.status,
                    canApprove,
               );
          }

          return tasksRepository.update(id, updateData);
     },

     async transitionTask(userId: string, id: string, newStatus: TaskStatus) {
          const existing = await tasksRepository.findById(id);
          if (!existing) {
               throw new ServiceError(400, "You are not assigned to this task");
          }

          const hasUpdatePerm = await permissionService.hasPermission(
               userId,
               existing.project_id,
               ProjectPermission.UPDATE_TASKS,
          );
          if (existing.assigned_to !== userId && !hasUpdatePerm) {
               throw new ServiceError(400, "You are not assigned to this task");
          }

          const canApprove = await permissionService.hasPermission(
               userId,
               existing.project_id,
               ProjectPermission.APPROVE_TASKS,
          );
          validateTaskStatusTransition(existing.status, newStatus, canApprove);

          return tasksRepository.update(id, { status: newStatus });
     },

     async deleteTask(userId: string, id: string) {
          const existing = await tasksRepository.findById(id);
          if (!existing) {
               throw new ServiceError(404, "Task not found");
          }

          await permissionService.requirePermission(
               userId,
               existing.project_id,
               ProjectPermission.DELETE_TASKS,
               "You do not have permission to delete tasks",
          );

          await tasksRepository.delete(id);
          return null;
     },
};

