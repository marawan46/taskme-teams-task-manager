"use client";

import { cn } from "@/lib/utils";
import {
     ChartLine,
     Check,
     CheckCircle2,
     ChevronRight,
     ClipboardCheck,
     Clock,
     FolderOpen,
     LayoutPanelLeft,
     ShieldCheck,
     Sparkles,
     Users,
} from "lucide-react";
import { useState } from "react";

type DemoStatus = "TODO" | "IN_PROGRESS" | "UNDER_REVIEW" | "DONE";

interface DemoTask {
     id: string;
     code: string;
     title: string;
     milestone: string;
     assignee: string;
     assigneeName: string;
     priority: "High" | "Medium" | "Low";
     status: DemoStatus;
     due: string;
}

const INITIAL_TASKS: DemoTask[] = [
     {
          id: "t-1",
          code: "TM-101",
          title: "Design system color tokens & typography",
          milestone: "Design Phase",
          assignee: "MW",
          assigneeName: "Marawan Walied",
          priority: "High",
          status: "DONE",
          due: "Done",
     },
     {
          id: "t-2",
          code: "TM-104",
          title: "Set up authenticated REST & Server Actions",
          milestone: "Backend Setup",
          assignee: "AO",
          assigneeName: "Alice Owner",
          priority: "High",
          status: "UNDER_REVIEW",
          due: "Today",
     },
     {
          id: "t-3",
          code: "TM-108",
          title: "Dashboard milestone progress bar & filters",
          milestone: "Design Phase",
          assignee: "MW",
          assigneeName: "Marawan Walied",
          priority: "Medium",
          status: "IN_PROGRESS",
          due: "2d left",
     },
     {
          id: "t-4",
          code: "TM-112",
          title: "Role-based invitation acceptance flow",
          milestone: "Backend Setup",
          assignee: "SR",
          assigneeName: "Sara Reed",
          priority: "Medium",
          status: "TODO",
          due: "4d left",
     },
];

const DEMO_MEMBERS = [
     {
          initials: "MW",
          name: "Marawan Walied",
          email: "marawan@example.com",
          role: "OWNER",
          roleTag: "Tech Lead",
          permissions: ["All 14 permissions", "approve:tasks", "delete:project"],
     },
     {
          initials: "AO",
          name: "Alice Owner",
          email: "owner@example.com",
          role: "MANAGER",
          roleTag: "Product",
          permissions: ["approve:tasks", "invite:members", "add:milestones"],
     },
     {
          initials: "SR",
          name: "Sara Reed",
          email: "sara@example.com",
          role: "COLLABORATOR",
          roleTag: "UI/UX",
          permissions: ["read:tasks", "transition assigned tasks"],
     },
];

const INITIAL_PERSONAL_TASKS = [
     { id: "p-1", group: "Work", name: "Review PR #42 before standup", done: true, due: "Today" },
     { id: "p-2", group: "Work", name: "Prepare v1.0.0-beta release notes", done: false, due: "Tomorrow" },
     { id: "p-3", group: "Personal", name: "Read Prisma & Better Auth docs", done: false, due: "Fri" },
];

const STATUS_META: Record<
     DemoStatus,
     { label: string; badgeClass: string; nextStatus?: DemoStatus; nextLabel?: string }
> = {
     TODO: {
          label: "To do",
          badgeClass: "bg-muted text-muted-foreground border-border",
          nextStatus: "IN_PROGRESS",
          nextLabel: "Start",
     },
     IN_PROGRESS: {
          label: "In progress",
          badgeClass: "bg-primary/10 text-primary border-primary/20",
          nextStatus: "UNDER_REVIEW",
          nextLabel: "Submit review",
     },
     UNDER_REVIEW: {
          label: "Under review",
          badgeClass:
               "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
          nextStatus: "DONE",
          nextLabel: "Approve",
     },
     DONE: {
          label: "Done",
          badgeClass:
               "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
     },
};

const PRIORITY_DOT: Record<DemoTask["priority"], string> = {
     High: "bg-rose-500",
     Medium: "bg-amber-500",
     Low: "bg-muted-foreground/50",
};

const ROLE_BADGE: Record<string, string> = {
     OWNER: "bg-primary/10 text-primary border-primary/20",
     MANAGER:
          "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
     COLLABORATOR: "bg-muted text-muted-foreground border-border",
};

type ActiveTab = "tasks" | "members" | "personal";

export function HeroWorkspacePreview() {
     const [activeTab, setActiveTab] = useState<ActiveTab>("tasks");
     const [tasks, setTasks] = useState<DemoTask[]>(INITIAL_TASKS);
     const [personalTasks, setPersonalTasks] = useState(INITIAL_PERSONAL_TASKS);

     const doneCount = tasks.filter((t) => t.status === "DONE").length;
     const reviewCount = tasks.filter((t) => t.status === "UNDER_REVIEW").length;
     const progressPercent = Math.round((doneCount / tasks.length) * 100);

     const advanceTask = (id: string) => {
          setTasks((prev) =>
               prev.map((task) => {
                    if (task.id !== id) return task;
                    const next = STATUS_META[task.status].nextStatus;
                    if (!next) return task;
                    return {
                         ...task,
                         status: next,
                         due: next === "DONE" ? "Done" : task.due,
                    };
               }),
          );
     };

     const togglePersonalTask = (id: string) => {
          setPersonalTasks((prev) =>
               prev.map((item) =>
                    item.id === id ? { ...item, done: !item.done } : item,
               ),
          );
     };

     return (
          <div className="relative mx-auto w-full max-w-5xl">
               {/* Subtle outer architectural frame */}
               <div className="rounded-2xl border border-border/80 bg-muted/40 p-2 sm:p-3 shadow-xl shadow-foreground/5">
                    <div className="overflow-hidden rounded-xl border border-border bg-card">
                         {/* Window chrome bar */}
                         <div className="flex items-center justify-between border-b border-border bg-muted/35 px-4 py-2.5">
                              <div className="flex items-center gap-2">
                                   <span
                                        aria-hidden="true"
                                        className="size-2.5 rounded-full bg-border"
                                   />
                                   <span
                                        aria-hidden="true"
                                        className="size-2.5 rounded-full bg-border"
                                   />
                                   <span
                                        aria-hidden="true"
                                        className="size-2.5 rounded-full bg-border"
                                   />
                                   <span className="ml-2 hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                                        <span>taskme.app</span>
                                        <ChevronRight className="size-3" />
                                        <span className="text-foreground font-medium">
                                             projects / website-redesign
                                        </span>
                                   </span>
                              </div>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                   <Sparkles className="size-3 text-primary" />
                                   Interactive preview
                              </span>
                         </div>

                         {/* App shell: sidebar + workspace */}
                         <div className="grid grid-cols-1 md:grid-cols-12 min-h-[410px]">
                              {/* Left sidebar (desktop) */}
                              <aside
                                   aria-label="Workspace navigation preview"
                                   className="hidden md:flex md:col-span-3 flex-col justify-between border-r border-border bg-sidebar p-3.5 text-sidebar-foreground"
                              >
                                   <div className="space-y-5">
                                        {/* Workspace brand */}
                                        <div className="flex items-center gap-2.5 px-1.5 py-1">
                                             <div className="flex size-7 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                                                  <ChartLine className="size-3.5" />
                                             </div>
                                             <div className="min-w-0">
                                                  <p className="truncate font-heading text-xs font-bold leading-tight">
                                                       TaskMe
                                                  </p>
                                                  <p className="truncate text-[11px] text-muted-foreground">
                                                       Product Team
                                                  </p>
                                             </div>
                                        </div>

                                        {/* Primary nav */}
                                        <nav className="space-y-1">
                                             <button
                                                  type="button"
                                                  onClick={() =>
                                                       setActiveTab("tasks")
                                                  }
                                                  className={cn(
                                                       "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                       activeTab === "tasks"
                                                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                                                            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                                                  )}
                                             >
                                                  <FolderOpen className="size-3.5" />
                                                  Projects &amp; Tasks
                                             </button>
                                             <button
                                                  type="button"
                                                  onClick={() =>
                                                       setActiveTab("members")
                                                  }
                                                  className={cn(
                                                       "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                       activeTab === "members"
                                                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                                                            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                                                  )}
                                             >
                                                  <Users className="size-3.5" />
                                                  Members &amp; Roles
                                             </button>
                                             <button
                                                  type="button"
                                                  onClick={() =>
                                                       setActiveTab("personal")
                                                  }
                                                  className={cn(
                                                       "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                       activeTab === "personal"
                                                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                                                            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                                                  )}
                                             >
                                                  <ClipboardCheck className="size-3.5" />
                                                  My Tasks
                                             </button>
                                        </nav>

                                        {/* Active projects list */}
                                        <div className="space-y-1.5 pt-2 border-t border-sidebar-border">
                                             <p className="px-2.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                                                  Projects
                                             </p>
                                             <div className="space-y-0.5 text-xs">
                                                  <div className="flex items-center justify-between rounded-md bg-primary/10 px-2.5 py-1.5 font-medium text-primary">
                                                       <span className="truncate">
                                                            Website Redesign
                                                       </span>
                                                       <span className="font-mono text-[10px] tabular-nums">
                                                            {progressPercent}%
                                                       </span>
                                                  </div>
                                                  <div className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-muted-foreground">
                                                       <span className="truncate">
                                                            Mobile App MVP
                                                       </span>
                                                       <span className="font-mono text-[10px] tabular-nums">
                                                            45%
                                                       </span>
                                                  </div>
                                                  <div className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-muted-foreground">
                                                       <span className="truncate">
                                                            API Integration
                                                       </span>
                                                       <span className="font-mono text-[10px] tabular-nums">
                                                            80%
                                                       </span>
                                                  </div>
                                             </div>
                                        </div>
                                   </div>

                                   {/* Sidebar footer user pill */}
                                   <div className="flex items-center gap-2.5 rounded-lg border border-sidebar-border bg-background px-2.5 py-2">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                                             MW
                                        </span>
                                        <div className="min-w-0 flex-1">
                                             <p className="truncate text-xs font-medium text-foreground">
                                                  Marawan Walied
                                             </p>
                                             <p className="truncate text-[10px] text-muted-foreground">
                                                  Owner
                                             </p>
                                        </div>
                                   </div>
                              </aside>

                              {/* Right main content area */}
                              <div className="md:col-span-9 flex flex-col">
                                   {/* Workspace header & mobile tabs */}
                                   <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                                        <div className="space-y-0.5">
                                             <div className="flex items-center gap-2">
                                                  <LayoutPanelLeft className="size-4 text-primary" />
                                                  <h2 className="font-heading text-sm sm:text-base font-bold tracking-tight text-foreground">
                                                       {activeTab === "tasks" &&
                                                            "Website Redesign"}
                                                       {activeTab === "members" &&
                                                            "Project Members & Permissions"}
                                                       {activeTab ===
                                                            "personal" &&
                                                            "My Personal Tasks"}
                                                  </h2>
                                             </div>
                                             <p className="text-xs text-muted-foreground">
                                                  {activeTab === "tasks" &&
                                                       "Click any action button below to advance a task through the review state machine."}
                                                  {activeTab === "members" &&
                                                       "Granular permissions enforced for Owner, Manager, and Collaborator roles."}
                                                  {activeTab === "personal" &&
                                                       "Private task groups visible only to you alongside your assigned project work."}
                                             </p>
                                        </div>

                                        {/* Compact progress pill */}
                                        <div className="flex items-center gap-3">
                                             <div className="text-right">
                                                  <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                                                       Milestone Progress
                                                  </p>
                                                  <div className="mt-1 flex items-center gap-2">
                                                       <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                                                            <div
                                                                 className="h-full w-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none"
                                                                 style={{
                                                                      transform: `scaleX(${progressPercent / 100})`,
                                                                 }}
                                                            />
                                                       </div>
                                                       <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                                                            {progressPercent}%
                                                       </span>
                                                  </div>
                                             </div>
                                        </div>
                                   </div>

                                   {/* Mobile tab switcher */}
                                   <div
                                        role="tablist"
                                        aria-label="Preview sections"
                                        className="flex md:hidden border-b border-border bg-muted/25 px-3 py-1.5 gap-1"
                                   >
                                        {(
                                             [
                                                  { id: "tasks", label: "Tasks" },
                                                  {
                                                       id: "members",
                                                       label: "Roles",
                                                  },
                                                  {
                                                       id: "personal",
                                                       label: "My Tasks",
                                                  },
                                             ] as const
                                        ).map((tab) => (
                                             <button
                                                  key={tab.id}
                                                  type="button"
                                                  role="tab"
                                                  aria-selected={
                                                       activeTab === tab.id
                                                  }
                                                  onClick={() =>
                                                       setActiveTab(tab.id)
                                                  }
                                                  className={cn(
                                                       "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                                                       activeTab === tab.id
                                                            ? "bg-card text-foreground shadow-2xs border border-border"
                                                            : "text-muted-foreground hover:text-foreground",
                                                  )}
                                             >
                                                  {tab.label}
                                             </button>
                                        ))}
                                   </div>

                                   {/* Tab 1: Tasks & State Machine */}
                                   {activeTab === "tasks" && (
                                        <div className="flex-1 flex flex-col justify-between">
                                             <div>
                                                  {/* State pipeline summary bar */}
                                                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/25 px-5 py-2 text-[11px] font-mono text-muted-foreground">
                                                       <div className="flex items-center gap-1.5 uppercase tracking-wider">
                                                            <span>Todo</span>
                                                            <span aria-hidden="true">
                                                                 →
                                                            </span>
                                                            <span className="text-primary font-semibold">
                                                                 In Progress
                                                            </span>
                                                            <span aria-hidden="true">
                                                                 →
                                                            </span>
                                                            <span className="text-amber-700 dark:text-amber-400 font-semibold">
                                                                 Under Review (
                                                                 {reviewCount})
                                                            </span>
                                                            <span aria-hidden="true">
                                                                 →
                                                            </span>
                                                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                                                 Done ({doneCount}
                                                                 /{tasks.length})
                                                            </span>
                                                       </div>
                                                  </div>

                                                  {/* Task rows */}
                                                  <ul className="divide-y divide-border/70">
                                                       {tasks.map((task) => {
                                                            const meta =
                                                                 STATUS_META[
                                                                      task
                                                                           .status
                                                                 ];
                                                            return (
                                                                 <li
                                                                      key={
                                                                           task.id
                                                                      }
                                                                      className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-muted/25"
                                                                 >
                                                                      <div className="min-w-0 flex-1 space-y-1">
                                                                           <div className="flex items-center gap-2">
                                                                                <span
                                                                                     title={`Priority: ${task.priority}`}
                                                                                     className={cn(
                                                                                          "size-2 shrink-0 rounded-full",
                                                                                          PRIORITY_DOT[
                                                                                               task
                                                                                                    .priority
                                                                                          ],
                                                                                     )}
                                                                                />
                                                                                <span className="font-mono text-[11px] text-muted-foreground">
                                                                                     {
                                                                                          task.code
                                                                                     }
                                                                                </span>
                                                                                <p
                                                                                     className={cn(
                                                                                          "truncate text-sm font-medium",
                                                                                          task.status ===
                                                                                               "DONE"
                                                                                               ? "line-through text-muted-foreground"
                                                                                               : "text-foreground",
                                                                                     )}
                                                                                >
                                                                                     {
                                                                                          task.title
                                                                                     }
                                                                                </p>
                                                                           </div>
                                                                           <div className="flex items-center gap-2.5 pl-4 text-xs text-muted-foreground">
                                                                                <span>
                                                                                     {
                                                                                          task.milestone
                                                                                     }
                                                                                </span>
                                                                                <span>
                                                                                     ·
                                                                                </span>
                                                                                <span className="inline-flex items-center gap-1">
                                                                                     <Clock className="size-3" />
                                                                                     {
                                                                                          task.due
                                                                                     }
                                                                                </span>
                                                                           </div>
                                                                      </div>

                                                                      <div className="flex items-center gap-2.5 shrink-0">
                                                                           <span
                                                                                className={cn(
                                                                                     "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                                                                                     meta.badgeClass,
                                                                                )}
                                                                           >
                                                                                {
                                                                                     meta.label
                                                                                }
                                                                           </span>

                                                                           {meta.nextStatus ? (
                                                                                <button
                                                                                     type="button"
                                                                                     onClick={() =>
                                                                                          advanceTask(
                                                                                               task.id,
                                                                                          )
                                                                                     }
                                                                                     className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                                                >
                                                                                     {
                                                                                          meta.nextLabel
                                                                                     }
                                                                                     <ChevronRight className="size-3" />
                                                                                </button>
                                                                           ) : (
                                                                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                                                                     <CheckCircle2 className="size-3.5" />
                                                                                     Approved
                                                                                </span>
                                                                           )}
                                                                      </div>
                                                                 </li>
                                                            );
                                                       })}
                                                  </ul>
                                             </div>
                                        </div>
                                   )}

                                   {/* Tab 2: Members & Permissions */}
                                   {activeTab === "members" && (
                                        <ul className="divide-y divide-border/70 flex-1">
                                             {DEMO_MEMBERS.map((member) => (
                                                  <li
                                                       key={member.email}
                                                       className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                                                  >
                                                       <div className="flex items-center gap-3 min-w-0">
                                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                                                 {
                                                                      member.initials
                                                                 }
                                                            </span>
                                                            <div className="min-w-0">
                                                                 <div className="flex items-center gap-2">
                                                                      <p className="truncate text-sm font-medium text-foreground">
                                                                           {
                                                                                member.name
                                                                           }
                                                                      </p>
                                                                      <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                                                           {
                                                                                member.roleTag
                                                                           }
                                                                      </span>
                                                                 </div>
                                                                 <p className="truncate text-xs text-muted-foreground">
                                                                      {
                                                                           member.email
                                                                      }
                                                                 </p>
                                                            </div>
                                                       </div>

                                                       <div className="flex flex-wrap items-center gap-2">
                                                            {member.permissions.map(
                                                                 (perm) => (
                                                                      <span
                                                                           key={
                                                                                perm
                                                                           }
                                                                           className="rounded-md border border-border bg-muted/40 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                                                                      >
                                                                           {
                                                                                perm
                                                                           }
                                                                      </span>
                                                                 ),
                                                            )}
                                                            <span
                                                                 className={cn(
                                                                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                                                                      ROLE_BADGE[
                                                                           member
                                                                                .role
                                                                      ],
                                                                 )}
                                                            >
                                                                 <ShieldCheck className="size-3" />
                                                                 {member.role}
                                                            </span>
                                                       </div>
                                                  </li>
                                             ))}
                                        </ul>
                                   )}

                                   {/* Tab 3: Personal Tasks */}
                                   {activeTab === "personal" && (
                                        <ul className="divide-y divide-border/70 flex-1">
                                             {personalTasks.map((item) => (
                                                  <li
                                                       key={item.id}
                                                       className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted/25 transition-colors"
                                                  >
                                                       <button
                                                            type="button"
                                                            onClick={() =>
                                                                 togglePersonalTask(
                                                                      item.id,
                                                                 )
                                                            }
                                                            className="flex items-center gap-3 text-left flex-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
                                                       >
                                                            <span
                                                                 className={cn(
                                                                      "flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                                                                      item.done
                                                                           ? "border-primary bg-primary text-primary-foreground"
                                                                           : "border-border bg-background",
                                                                 )}
                                                            >
                                                                 {item.done && (
                                                                      <Check className="size-3" />
                                                                 )}
                                                            </span>
                                                            <div className="min-w-0">
                                                                 <p
                                                                      className={cn(
                                                                           "truncate text-sm font-medium",
                                                                           item.done
                                                                                ? "line-through text-muted-foreground"
                                                                                : "text-foreground",
                                                                      )}
                                                                 >
                                                                      {
                                                                           item.name
                                                                      }
                                                                 </p>
                                                                 <p className="text-xs text-muted-foreground">
                                                                      Group:{" "}
                                                                      {
                                                                           item.group
                                                                      }
                                                                 </p>
                                                            </div>
                                                       </button>
                                                       <span className="font-mono text-xs text-muted-foreground shrink-0">
                                                            {item.due}
                                                       </span>
                                                  </li>
                                             ))}
                                        </ul>
                                   )}
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     );
}
