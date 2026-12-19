import { profilesRepository } from "@/lib/features/profiles";
import { createClient } from "@/utils/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
     const cookieStore = await cookies();
     const { searchParams } = new URL(request.url);
     const token_hash = searchParams.get("token_hash");
     const type = searchParams.get("type") as EmailOtpType | null;
     const next = searchParams.get("next") ?? "/";

     const redirectTo = request.nextUrl.clone();
     redirectTo.pathname = next;
     redirectTo.searchParams.delete("token_hash");
     redirectTo.searchParams.delete("type");

     if (token_hash && type) {
          const supabase = createClient(cookieStore);

          const { data, error } = await supabase.auth.verifyOtp({
               type,
               token_hash,
          });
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
               redirectTo.searchParams.delete("next");
               return NextResponse.redirect(redirectTo);
          }
     }

     // return the user to an error page with some instructions
     redirectTo.pathname = "/error";
     return NextResponse.redirect(redirectTo);
}
