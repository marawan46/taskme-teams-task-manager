"use server";

import { profilesRepository } from "@/lib/features/profiles";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type FormState = {
     error: string | null;
     success: boolean;
};

export async function login(prevState: FormState, formData: FormData) {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);

     const data = {
          email: formData.get("email") as string,
          password: formData.get("password") as string,
     };

     const { data: authData, error } =
          await supabase.auth.signInWithPassword(data);

     if (error) {
          return {
               error: error.message,
               success: false,
          };
     }

     if (authData.user) {
          await profilesRepository.ensureExists({
               id: authData.user.id,
               email: authData.user.email,
               full_name:
                    (authData.user.user_metadata?.full_name as
                         | string
                         | undefined) ?? null,
               avatar_url:
                    (authData.user.user_metadata?.avatar_url as
                         | string
                         | undefined) ?? null,
          });
     }

     return {
          error: null,
          success: true,
     };
}

export async function signup(prevState: FormState, formData: FormData) {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate a delay of 2 seconds

     const firstName = formData.get("first-name") as string;
     const lastName = formData.get("last-name") as string;
     const fullName = `${firstName} ${lastName}`;
     const email = formData.get("email") as string;

     const data = {
          email,
          password: formData.get("password") as string,
          options: {
               data: {
                    full_name: fullName,
                    email,
               },
          },
     };

     const { data: authData, error } = await supabase.auth.signUp(data);

     if (error) {
          return {
               error: error.message,
               success: false,
          };
     }

     if (authData.user) {
          await profilesRepository.ensureExists({
               id: authData.user.id,
               email: authData.user.email ?? email,
               full_name: fullName,
               avatar_url: null,
          });
     }

     return {
          error: null,
          success: true,
     };
}

export async function signout() {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const { error } = await supabase.auth.signOut();
     if (error) {
          console.log(error);
          redirect("/error");
     }

     redirect("/logout");
}

export async function signInWithGoogle() {
     const cookieStore = await cookies();
     const supabase = createClient(cookieStore);
     const { data, error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
               redirectTo: "http://localhost:3000/auth/callback",
               queryParams: {
                    access_type: "offline",
                    prompt: "consent",
               },
          },
     });

     if (error) {
          console.log(error);
          redirect("/error");
     }

     redirect(data.url);
}
