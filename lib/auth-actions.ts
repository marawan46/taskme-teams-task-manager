"use server";

import { auth } from "@/lib/auth";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type FormState = {
     error: string | null;
     success: boolean;
};

export async function login(
     prevState: FormState,
     formData: FormData,
): Promise<FormState> {
     const email = (formData.get("email") as string)?.trim();
     const password = formData.get("password") as string;

     if (!email || !password) {
          return {
               error: "Email and password are required",
               success: false,
          };
     }

     try {
          await auth.api.signInEmail({
               body: {
                    email,
                    password,
               },
               headers: await headers(),
          });
     } catch (err) {
          const message =
               err instanceof APIError
                    ? err.message
                    : err instanceof Error
                      ? err.message
                      : "Invalid email or password";
          return {
               error: message,
               success: false,
          };
     }

     return {
          error: null,
          success: true,
     };
}

export async function signup(
     prevState: FormState,
     formData: FormData,
): Promise<FormState> {
     const firstName = ((formData.get("first-name") as string) ?? "").trim();
     const lastName = ((formData.get("last-name") as string) ?? "").trim();
     const fullName = `${firstName} ${lastName}`.trim();
     const email = ((formData.get("email") as string) ?? "").trim();
     const password = (formData.get("password") as string) ?? "";
     const confirmPassword =
          (formData.get("confirm-password") as string) ?? "";

     if (!fullName || !email || !password) {
          return {
               error: "All fields are required",
               success: false,
          };
     }

     if (confirmPassword && password !== confirmPassword) {
          return {
               error: "Passwords do not match",
               success: false,
          };
     }

     try {
          await auth.api.signUpEmail({
               body: {
                    email,
                    password,
                    name: fullName,
               },
               headers: await headers(),
          });
     } catch (err) {
          const message =
               err instanceof APIError
                    ? err.message
                    : err instanceof Error
                      ? err.message
                      : "Failed to create account";
          return {
               error: message,
               success: false,
          };
     }

     return {
          error: null,
          success: true,
     };
}

export async function signout() {
     try {
          await auth.api.signOut({
               headers: await headers(),
          });
     } catch (err) {
          console.error("Sign out error:", err);
          redirect("/error");
     }

     redirect("/login");
}
