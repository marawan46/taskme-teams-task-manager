import { ServiceError } from "@/lib/shared/errors";
import { personalTasksRepository } from "./personal-tasks.repository";
import type {
     CreatePersonalTaskInput,
     UpdatePersonalTaskInput,
} from "./personal-tasks.types";

export const personalTaskService = {
     async getMyTasks(userId: string) {
          return personalTasksRepository.findTasksByUser(userId);
     },

     async getMyTasksOrderedByCreated(userId: string) {
          return personalTasksRepository.findTasksByUserOrderedByCreated(
               userId,
          );
     },

     async createMyTask(userId: string, input: CreatePersonalTaskInput) {
          const group = await personalTasksRepository.findGroupByIdAndUser(
               input.group_id,
               userId,
          );
          if (!group) {
               throw new ServiceError(400, "Task group not found");
          }

          return personalTasksRepository.createTask({
               user_id: userId,
               name: input.name,
               description: input.description || null,
               priority: input.priority,
               due_date: input.due_date,
               group_id: input.group_id,
          });
     },

     async updateMyTask(
          userId: string,
          id: string,
          updateData: UpdatePersonalTaskInput,
     ) {
          const existing = await personalTasksRepository.findTaskByIdAndUser(
               id,
               userId,
          );
          if (!existing) {
               throw new ServiceError(404, "Task not found");
          }

          if (updateData.group_id) {
               const group = await personalTasksRepository.findGroupByIdAndUser(
                    updateData.group_id,
                    userId,
               );
               if (!group) {
                    throw new ServiceError(400, "Task group not found");
               }
          }

          return personalTasksRepository.updateTask(id, updateData);
     },

     async deleteMyTask(userId: string, id: string) {
          const existing = await personalTasksRepository.findTaskByIdAndUser(
               id,
               userId,
          );
          if (!existing) {
               throw new ServiceError(404, "Task not found");
          }

          await personalTasksRepository.deleteTask(id);
          return null;
     },

     async getMyTaskGroups(userId: string) {
          return personalTasksRepository.findGroupsByUser(userId);
     },

     async createMyTaskGroup(userId: string, name: string) {
          return personalTasksRepository.createGroup({
               user_id: userId,
               name,
          });
     },

     async updateMyTaskGroup(userId: string, id: string, name: string) {
          const existing = await personalTasksRepository.findGroupByIdAndUser(
               id,
               userId,
          );
          if (!existing) {
               throw new ServiceError(404, "Task group not found");
          }

          return personalTasksRepository.updateGroup(id, { name });
     },

     async deleteMyTaskGroup(userId: string, id: string) {
          const existing = await personalTasksRepository.findGroupByIdAndUser(
               id,
               userId,
          );
          if (!existing) {
               throw new ServiceError(404, "Task group not found");
          }

          await personalTasksRepository.deleteGroup(id);
          return null;
     },
};

