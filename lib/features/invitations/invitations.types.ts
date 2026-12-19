import type { SerializedDates } from "@/lib/db/prisma";
import type {
     InvitationStatus,
     ProjectInvitation as PrismaProjectInvitation,
     ProjectRole,
} from "@prisma/client";

export type ProjectInvitationEntity = SerializedDates<PrismaProjectInvitation>;

export type InvitationRoleInput = "manager" | "collaborator";

export interface InviteMemberInput {
     projectId: string;
     email: string;
     role: InvitationRoleInput;
     role_tag: string | null;
}

export interface CreateInvitationRecordInput {
     project_id: string;
     email: string;
     role: ProjectRole;
     role_tag: string | null;
     invited_by: string;
     token_hash: string;
}

export interface AuthenticatedInvitationUser {
     id: string;
     email?: string | null;
     email_confirmed_at?: string | null;
}

export interface AcceptInvitationResult {
     ok: boolean;
     code: string | null;
     message: string | null;
     invitation: ProjectInvitationEntity | null;
}

export type { InvitationStatus, ProjectRole };

