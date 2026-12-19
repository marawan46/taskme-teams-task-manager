import { permissionService } from "@/lib/features/permissions/permissions.service";
import { ServiceError } from "@/lib/shared/errors";
import { ProjectPermission } from "@prisma/client";
import { membersRepository } from "./members.repository";
import type { UpdateMemberInfoInput } from "./members.types";

export const memberService = {
     async updateMemberInfo(callerId: string, input: UpdateMemberInfoInput) {
          const canUpdate = await permissionService.hasPermission(
               callerId,
               input.projectId,
               ProjectPermission.UPDATE_MEMBERS,
          );

          if (!canUpdate) {
               throw new ServiceError(
                    400,
                    "You do not have permission to edit member info",
               );
          }

          await membersRepository.updateRoleTag(
               input.projectId,
               input.userId,
               input.roleTag ?? null,
          );
          return null;
     },
};

