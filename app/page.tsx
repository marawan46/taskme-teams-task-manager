import { HeroWorkspacePreview } from "@/components/landing/hero-workspace-preview";
import { Button } from "@/components/ui/button";
import {
     ArrowRight,
     ChartLine,
     CheckCircle2,
     KeyRound,
     ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export default function Home() {
     return (
          <div className="relative min-h-dvh flex flex-col bg-background text-foreground selection:bg-primary/15 selection:text-primary">
               {/* Subtle architectural dot grid backdrop (top fade only) */}
               <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black_35%,transparent_100%)] opacity-70"
               />

               {/* Sticky Header */}
               <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
                         <Link
                              href="/"
                              className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                         >
                              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                   <ChartLine className="size-4" />
                              </div>
                              <span className="font-heading text-base font-bold tracking-tight text-foreground">
                                   TaskMe
                              </span>
                         </Link>

                         <nav
                              aria-label="Primary"
                              className="flex items-center gap-2 sm:gap-3"
                         >
                              <Button
                                   nativeButton={false}
                                   variant="ghost"
                                   className="h-9 px-3.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                                   render={<Link href="/signup" />}
                              >
                                   Sign up
                              </Button>
                              <Button
                                   nativeButton={false}
                                   className="h-9 px-4 text-sm font-semibold"
                                   render={<Link href="/login" />}
                              >
                                   Log in
                                   <ArrowRight className="size-3.5" />
                              </Button>
                         </nav>
                    </div>
               </header>

               {/* Centered Editorial Hero + Interactive Product Showcase */}
               <main className="relative z-10 flex-1">
                    <section
                         aria-labelledby="hero-heading"
                         className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-14 pb-20 sm:pt-20 sm:pb-28"
                    >
                         {/* Editorial copy block (Plane-inspired spacing & hierarchy) */}
                         <div className="mx-auto flex max-w-3xl flex-col items-start sm:items-center text-left sm:text-center">
                              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground">
                                   <span
                                        aria-hidden="true"
                                        className="size-1.5 rounded-full bg-primary"
                                   />
                                   <span>
                                        Milestones, task approvals &amp; personal
                                        focus
                                   </span>
                              </div>

                              <h1
                                   id="hero-heading"
                                   className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.08]"
                              >
                                   Plan milestones, review tasks, and ship as
                                   one team.
                              </h1>

                              <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground">
                                   TaskMe brings project milestones, role-based
                                   task approvals, team invitations, and private
                                   to-do lists into one focused workspace built
                                   for clear ownership.
                              </p>

                              {/* Action Row */}
                              <div className="mt-8 flex flex-wrap items-center gap-3 sm:justify-center">
                                   <Button
                                        nativeButton={false}
                                        size="lg"
                                        className="h-11 px-6 text-sm font-semibold transition-colors duration-150"
                                        render={<Link href="/login" />}
                                   >
                                        Log in to Workspace
                                        <ArrowRight className="size-4" />
                                   </Button>
                                   <Button
                                        nativeButton={false}
                                        variant="outline"
                                        size="lg"
                                        className="h-11 px-6 text-sm font-medium bg-card transition-colors duration-150"
                                        render={<Link href="/signup" />}
                                   >
                                        Create Free Account
                                   </Button>
                              </div>

                              {/* Quiet capability strip */}
                              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground sm:justify-center">
                                   <span className="inline-flex items-center gap-1.5">
                                        <ShieldCheck className="size-3.5 text-primary" />
                                        Role-based access control
                                   </span>
                                   <span className="inline-flex items-center gap-1.5">
                                        <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                        Built-in review &amp; approval workflow
                                   </span>
                                   <span className="inline-flex items-center gap-1.5">
                                        <KeyRound className="size-3.5 text-muted-foreground" />
                                        Demo account ready on login
                                   </span>
                              </div>
                         </div>

                         {/* Full-Width Interactive Workspace Showcase */}
                         <div className="mt-12 sm:mt-16">
                              <HeroWorkspacePreview />
                         </div>
                    </section>
               </main>

               {/* Minimal Footer */}
               <footer className="relative z-10 border-t border-border/80 bg-background">
                    <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-6 text-xs text-muted-foreground">
                         <div className="flex items-center gap-2">
                              <span className="font-heading font-semibold text-foreground">
                                   TaskMe
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>Team Task &amp; Milestone Manager</span>
                         </div>
                         <div className="flex items-center gap-5">
                              <Link
                                   href="/login"
                                   className="font-medium text-foreground hover:text-primary transition-colors"
                              >
                                   Log in
                              </Link>
                              <Link
                                   href="/signup"
                                   className="hover:text-foreground transition-colors"
                              >
                                   Create account
                              </Link>
                         </div>
                    </div>
               </footer>
          </div>
     );
}
