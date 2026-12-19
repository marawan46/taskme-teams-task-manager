import { profilesRepository } from "@/lib/features/profiles";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
     const cookieStore = await cookies();
     const { searchParams, origin } = new URL(request.url);

     // 1. OAuth passes a 'code', not a 'token_hash'
     const code = searchParams.get("code");

     if (code) {
          const supabase = createClient(cookieStore);

          // 2. Exchange the temporary code for a secure, cookie-backed session
          const { data, error } =
               await supabase.auth.exchangeCodeForSession(code);

          if (!error) {
               if (data.user) {
                    await profilesRepository.ensureExists({
                         id: data.user.id,
                         email: data.user.email,
                         full_name:
                              (data.user.user_metadata?.full_name as
                                   | string
                                   | undefined) ?? null,
                         avatar_url:
                              (data.user.user_metadata?.avatar_url as
                                   | string
                                   | undefined) ?? null,
                    });
               }
               // Securely forward the user to their intended page (e.g., dashboard or home)
               return NextResponse.redirect(`${origin}/dashboard`);
          }
          console.error("OAuth exchange error:", error.message);
     }

     // Return the user to an error page if the exchange fails
     return NextResponse.redirect(`${origin}/error`);
}
