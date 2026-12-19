"use client";

import { Button } from "@/components/ui/button";
import {
     Field,
     FieldDescription,
     FieldGroup,
     FieldLabel,
     FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormState, login } from "@/lib/auth-actions";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Spinner } from "./ui/spinner";

const DEMO_EMAIL = "marawan@example.com";
const DEMO_PASSWORD = "password123";

export function LoginForm({
     className,
     ...props
}: React.ComponentProps<"form">) {
     const router = useRouter();
     const [email, setEmail] = useState("");
     const [password, setPassword] = useState("");
     const [socialError, setSocialError] = useState<string | null>(null);
     const initialState: FormState = {
          error: null,
          success: false,
     };
     const [state, formAction, isPending] = useActionState(login, initialState);

     useEffect(() => {
          if (state?.success) {
               router.push("/dashboard");
               router.refresh();
          }
     }, [state?.success, router]);

     const handleGoogleSignIn = async () => {
          setSocialError(null);
          const { error } = await authClient.signIn.social({
               provider: "google",
               callbackURL: "/dashboard",
          });
          if (error) {
               setSocialError(error.message ?? "Google sign-in failed");
          }
     };

     const handleFillDemo = () => {
          setEmail(DEMO_EMAIL);
          setPassword(DEMO_PASSWORD);
     };

     return (
          <form
               action={formAction}
               className={cn("flex flex-col gap-6", className)}
               {...props}
          >
               <FieldGroup>
                    <div className="flex flex-col items-center gap-1 text-center">
                         <h1 className="text-2xl font-bold">
                              Login to your account
                         </h1>
                         <p className="text-sm text-balance text-muted-foreground">
                              Enter your email below to login to your account
                         </p>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/50 p-3 text-xs space-y-1.5">
                         <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-foreground">
                                   Demo Credentials
                              </span>
                              <button
                                   type="button"
                                   onClick={handleFillDemo}
                                   className="font-medium text-primary hover:underline cursor-pointer"
                              >
                                   Auto-fill
                              </button>
                         </div>
                         <div className="text-muted-foreground space-y-0.5 font-mono">
                              <p>Email: {DEMO_EMAIL}</p>
                              <p>Password: {DEMO_PASSWORD}</p>
                         </div>
                    </div>

                    <Field>
                         <FieldLabel htmlFor="email">Email</FieldLabel>
                         <Input
                              id="email"
                              type="email"
                              name="email"
                              placeholder="m@example.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              required
                         />
                    </Field>
                    <Field>
                         <div className="flex items-center">
                              <FieldLabel htmlFor="password">
                                   Password
                              </FieldLabel>
                              <a
                                   href="#"
                                   className="ms-auto text-sm underline-offset-4 hover:underline"
                              >
                                   Forgot your password?
                              </a>
                         </div>
                         <Input
                              id="password"
                              type="password"
                              name="password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              required
                         />
                    </Field>
                    <Field>
                         <Button type="submit" disabled={isPending}>
                              {isPending ? (
                                   <>
                                        Logging in...
                                        <Spinner data-icon="inline-start" />
                                   </>
                              ) : (
                                   "Login"
                              )}
                         </Button>
                         {(state?.error || socialError) && (
                              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
                                   {state?.error || socialError}
                              </div>
                         )}
                    </Field>
                    <FieldSeparator>Or continue with</FieldSeparator>
                    <Field>
                         <Button
                              onClick={handleGoogleSignIn}
                              variant="outline"
                              type="button"
                         >
                              <svg
                                   xmlns="http://www.w3.org/2000/svg"
                                   viewBox="0 0 24 24"
                              >
                                   <path
                                        d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                                        fill="currentColor"
                                   />
                              </svg>
                              Continue with Google
                         </Button>
                         <FieldDescription className="text-center">
                              Don&apos;t have an account?{" "}
                              <a
                                   href="/signup"
                                   className="underline underline-offset-4"
                              >
                                   Sign up
                              </a>
                         </FieldDescription>
                    </Field>
               </FieldGroup>
          </form>
     );
}
