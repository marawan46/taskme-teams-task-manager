import { prisma, serializeDates } from "@/lib/db/prisma";
import { sendInvitationEmail } from "@/lib/email";
import { membersRepository } from "@/lib/features/members/members.repository";
import { permissionService } from "@/lib/features/permissions/permissions.service";
import { profilesRepository } from "@/lib/features/profiles/profiles.repository";
import { projectsRepository } from "@/lib/features/projects/projects.repository";
import { ServiceError } from "@/lib/shared/errors";
import { ProjectPermission, ProjectRole } from "@prisma/client";
import { createHash, randomBytes } from "crypto";
import { invitationsRepository } from "./invitations.repository";
import type {
     AcceptInvitationResult,
     AuthenticatedInvitationUser,
     InviteMemberInput,
} from "./invitations.types";

function generateInvitationToken(): { token: string; tokenHash: string } {
     const token = randomBytes(32).toString("base64url");
     const tokenHash = createHash("sha256").update(token).digest("hex");
     return { token, tokenHash };
}

export const invitationService = {
     async inviteMember(userId: string, input: InviteMemberInput) {
          await permissionService.requirePermission(
               userId,
               input.projectId,
               ProjectPermission.INVITE_MEMBERS,
               "You do not have permission to invite members",
          );

          const normalizedEmail = input.email.trim().toLowerCase();

          const existingProfile =
               await profilesRepository.findByEmailCaseInsensitive(
                    normalizedEmail,
               );
          if (existingProfile) {
               const existingMember = await membersRepository.findMember(
                    input.projectId,
                    existingProfile.id,
               );
               if (existingMember) {
                    throw new ServiceError(400, "email_already_member");
               }
          }

          const existingPending =
               await invitationsRepository.findPendingByProjectAndEmail(
                    input.projectId,
                    normalizedEmail,
               );
          if (existingPending) {
               throw new ServiceError(
                    400,
                    "A pending invitation already exists for this email",
               );
          }

          const { token, tokenHash } = generateInvitationToken();
          const dbRole =
               input.role === "manager"
                    ? ProjectRole.MANAGER
                    : ProjectRole.COLLABORATOR;

          const invitation = await invitationsRepository.create({
               project_id: input.projectId,
               email: normalizedEmail,
               role: dbRole,
               role_tag: input.role_tag,
               invited_by: userId,
               token_hash: tokenHash,
          });

          const [project, inviterProfile] = await Promise.all([
               projectsRepository.findById(input.projectId),
               profilesRepository.findById(userId),
          ]);

          const emailResult = await sendInvitationEmail({
               to: invitation.email,
               projectName: project?.name ?? "a project",
               inviterName: inviterProfile?.full_name ?? null,
               token,
               expiresAt: invitation.expires_at,
          });

          if (!emailResult.ok) {
               await invitationsRepository.deleteById(invitation.id);
               throw new ServiceError(
                    500,
                    emailResult.error ?? "Failed to send invitation email",
               );
          }

          return invitation;
     },

     async getProjectInvitations(
          userId: string,
          userEmail: string | null | undefined,
          projectId: string,
     ) {
          const canInvite = await permissionService.hasPermission(
               userId,
               projectId,
               ProjectPermission.INVITE_MEMBERS,
          );
          const allInvitations =
               await invitationsRepository.findByProject(projectId);

          if (canInvite) {
               return allInvitations;
          }

          const normalizedUserEmail = userEmail?.toLowerCase();
          if (!normalizedUserEmail) {
               return [];
          }

          return allInvitations.filter(
               (inv) => inv.email.toLowerCase() === normalizedUserEmail,
          );
     },

     async acceptInvitation(
          user: AuthenticatedInvitationUser | null,
          rawToken: string,
     ): Promise<AcceptInvitationResult> {
          if (!user) {
               return {
                    ok: false,
                    code: "not_authenticated",
                    message: "authentication required",
                    invitation: null,
               };
          }

          const verifiedEmail =
               user.email && user.email_confirmed_at
                    ? user.email.toLowerCase()
                    : null;
          if (!verifiedEmail) {
               return {
                    ok: false,
                    code: "email_verification_required",
                    message: "verified email is required",
                    invitation: null,
               };
          }

          const tokenHash = createHash("sha256")
               .update(rawToken)
               .digest("hex");

          return prisma.$transaction(async (tx) => {
               const invitation =
                    await invitationsRepository.findPendingByTokenHash(
                         tokenHash,
                         tx,
                    );

               if (!invitation) {
                    return {
                         ok: false,
                         code: "not_found_or_used",
                         message: "invitation not found or already used",
                         invitation: null,
                    };
               }

               if (invitation.expires_at.getTime() <= Date.now()) {
                    const expiredInv = await invitationsRepository.updateStatus(
                         invitation.id,
                         "EXPIRED",
                         undefined,
                         tx,
                    );
                    return {
                         ok: false,
                         code: "expired",
                         message: "invitation expired",
                         invitation: expiredInv,
                    };
               }

               if (verifiedEmail !== invitation.email.toLowerCase()) {
                    return {
                         ok: false,
                         code: "wrong_account",
                         message: "invitation was sent to a different verified email",
                         invitation: null,
                    };
               }

               const existingMember = await membersRepository.findMember(
                    invitation.project_id,
                    user.id,
                    tx,
               );
               if (existingMember) {
                    return {
                         ok: false,
                         code: "already_member",
                         message: "project member already exists",
                         invitation: serializeDates(invitation),
                    };
               }

               await membersRepository.addMember(
                    {
                         project_id: invitation.project_id,
                         user_id: user.id,
                         role: invitation.role,
                         role_tag: invitation.role_tag,
                    },
                    tx,
               );

               await permissionService.applyDefaultPermissionsForRole(
                    invitation.project_id,
                    user.id,
                    invitation.role,
                    { clearExisting: false },
                    tx,
               );

               const acceptedInv = await invitationsRepository.updateStatus(
                    invitation.id,
                    "ACCEPTED",
                    new Date(),
                    tx,
               );

               return {
                    ok: true,
                    code: null,
                    message: null,
                    invitation: acceptedInv,
               };
          });
     },

     async voidInvitation(
          userId: string,
          invitationId: string,
     ): Promise<boolean> {
          const invitation = await invitationsRepository.findById(invitationId);
          if (!invitation) return false;

          const canInvite = await permissionService.hasPermission(
               userId,
               invitation.project_id,
               ProjectPermission.INVITE_MEMBERS,
          );
          if (invitation.invited_by !== userId && !canInvite) {
               return false;
          }

          await invitationsRepository.deleteById(invitationId);
          return true;
     },

     async sweepExpiredInvitations(): Promise<number> {
          return invitationsRepository.expireOverduePending();
     },

     async getProjectMembersPageData(
          userId: string,
          userEmail: string | null | undefined,
          projectId: string,
     ) {
          const project = await projectsRepository.findByIdForUser(
               projectId,
               userId,
          );
          if (!project) return null;

          const [permissions, members, invitations] = await Promise.all([
               permissionService.getUserPermissionStrings(userId, projectId),
               membersRepository.findByProject(projectId),
               this.getProjectInvitations(userId, userEmail, projectId),
          ]);

          const inviterIds = [
               ...new Set(invitations.map((inv) => inv.invited_by)),
          ];
          const inviterProfiles = await profilesRepository.findByIds(inviterIds);
          const inviterNames: Record<string, string | null> = {};
          for (const profile of inviterProfiles) {
               inviterNames[profile.id] = profile.full_name;
          }

          return {
               project,
               permissions,
               members,
               invitations,
               inviterNames,
          };
     },
};

