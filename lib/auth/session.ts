import { auth, type AuthSession, type AuthUser } from "@/lib/auth";
import { headers } from "next/headers";

export async function getServerSession(): Promise<AuthSession | null> {
     return auth.api.getSession({
          headers: await headers(),
     });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
     const session = await getServerSession();
     return session?.user ?? null;
}
