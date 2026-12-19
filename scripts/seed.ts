import "dotenv/config";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { membersRepository } from "@/lib/features/members";
import { milestoneService } from "@/lib/features/milestones";
import { permissionService } from "@/lib/features/permissions";
import { personalTaskService } from "@/lib/features/personal-tasks";
import { projectService } from "@/lib/features/projects";
import { taskService } from "@/lib/features/tasks";
import { ProjectRole, TaskStatus } from "@prisma/client";

function daysFromNow(days: number): Date {
     return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function createUser(email: string, password: string, name: string) {
     const existing = await prisma.user.findUnique({ where: { email } });
     if (existing) {
          return existing;
     }

     const result = await auth.api.signUpEmail({
          body: { email, password, name },
     });

     if (!result?.user) {
          throw new Error(`Failed to create user ${email}`);
     }

     return result.user;
}

async function addMemberWithPermissions(
     projectId: string,
     userId: string,
     role: ProjectRole,
) {
     await prisma.$transaction(async (tx) => {
          await membersRepository.addMember(
               { project_id: projectId, user_id: userId, role },
               tx,
          );
          await permissionService.applyDefaultPermissionsForRole(
               projectId,
               userId,
               role,
               { clearExisting: false },
               tx,
          );
     });
}

async function main() {
     console.log("Seeding database for Marawan Walied...\n");

     const marawan = await createUser(
          "marawan@example.com",
          "password123",
          "Marawan Walied",
     );
     const owner = await createUser(
          "owner@example.com",
          "password123",
          "Alice Owner",
     );

     // --- Project 1: Marawan is OWNER ---
     const project1 = await projectService.createProject(marawan.id, {
          name: "Website Redesign",
          due_date: daysFromNow(30),
     });
     const milestone1 = await milestoneService.createMilestone(marawan.id, {
          project_id: project1.id,
          title: "Design Phase",
          due_date: daysFromNow(20),
     });

     const task1 = await taskService.createTask(marawan.id, {
          project_id: project1.id,
          parent_milestone_id: milestone1.id,
          assigned_to: marawan.id,
          title: "Create wireframes",
          description: "Design wireframes for all pages",
          status: TaskStatus.TODO,
          priority: 2,
          due_date: daysFromNow(14),
     });
     await taskService.createTask(marawan.id, {
          project_id: project1.id,
          parent_milestone_id: milestone1.id,
          parent_task_id: task1.id,
          assigned_to: marawan.id,
          title: "Homepage wireframe",
          status: TaskStatus.TODO,
          priority: 0,
          due_date: daysFromNow(7),
     });
     await taskService.createTask(marawan.id, {
          project_id: project1.id,
          parent_milestone_id: milestone1.id,
          parent_task_id: task1.id,
          assigned_to: marawan.id,
          title: "Dashboard wireframe",
          status: TaskStatus.TODO,
          priority: 0,
          due_date: daysFromNow(7),
     });

     const task2 = await taskService.createTask(marawan.id, {
          project_id: project1.id,
          parent_milestone_id: milestone1.id,
          assigned_to: marawan.id,
          title: "Design system tokens",
          status: TaskStatus.IN_PROGRESS,
          priority: 3,
          due_date: daysFromNow(14),
     });
     await taskService.createTask(marawan.id, {
          project_id: project1.id,
          parent_milestone_id: milestone1.id,
          parent_task_id: task2.id,
          assigned_to: marawan.id,
          title: "Define color palette",
          status: TaskStatus.TODO,
          priority: 0,
          due_date: daysFromNow(7),
     });

     // --- Project 2: Marawan is COLLABORATOR ---
     const project2 = await projectService.createProject(owner.id, {
          name: "Mobile App MVP",
          due_date: daysFromNow(45),
     });
     await addMemberWithPermissions(
          project2.id,
          marawan.id,
          ProjectRole.COLLABORATOR,
     );
     const milestone2 = await milestoneService.createMilestone(owner.id, {
          project_id: project2.id,
          title: "Planning",
          due_date: daysFromNow(25),
     });
     const task3 = await taskService.createTask(owner.id, {
          project_id: project2.id,
          parent_milestone_id: milestone2.id,
          assigned_to: marawan.id,
          title: "Define feature list",
          status: TaskStatus.TODO,
          priority: 3,
          due_date: daysFromNow(14),
     });
     await taskService.createTask(owner.id, {
          project_id: project2.id,
          parent_milestone_id: milestone2.id,
          parent_task_id: task3.id,
          assigned_to: owner.id,
          title: "Research competitor apps",
          status: TaskStatus.TODO,
          priority: 0,
          due_date: daysFromNow(7),
     });
     await taskService.createTask(owner.id, {
          project_id: project2.id,
          parent_milestone_id: milestone2.id,
          parent_task_id: task3.id,
          assigned_to: owner.id,
          title: "Write PRD document",
          status: TaskStatus.TODO,
          priority: 0,
          due_date: daysFromNow(7),
     });

     // --- Project 3: Marawan is MANAGER ---
     const project3 = await projectService.createProject(owner.id, {
          name: "API Integration",
          due_date: daysFromNow(30),
     });
     await addMemberWithPermissions(
          project3.id,
          marawan.id,
          ProjectRole.MANAGER,
     );
     const milestone3 = await milestoneService.createMilestone(owner.id, {
          project_id: project3.id,
          title: "Backend Setup",
          due_date: daysFromNow(20),
     });
     const task4 = await taskService.createTask(marawan.id, {
          project_id: project3.id,
          parent_milestone_id: milestone3.id,
          assigned_to: marawan.id,
          title: "Set up REST endpoints",
          status: TaskStatus.UNDER_REVIEW,
          priority: 2,
          due_date: daysFromNow(14),
     });
     await taskService.createTask(marawan.id, {
          project_id: project3.id,
          parent_milestone_id: milestone3.id,
          parent_task_id: task4.id,
          assigned_to: marawan.id,
          title: "Auth endpoints",
          status: TaskStatus.TODO,
          priority: 0,
          due_date: daysFromNow(7),
     });
     await taskService.createTask(marawan.id, {
          project_id: project3.id,
          parent_milestone_id: milestone3.id,
          parent_task_id: task4.id,
          assigned_to: marawan.id,
          title: "CRUD endpoints",
          status: TaskStatus.TODO,
          priority: 0,
          due_date: daysFromNow(7),
     });

     // --- Private Tasks for Marawan ---
     const personalGroup = await personalTaskService.createMyTaskGroup(
          marawan.id,
          "Personal",
     );
     const workGroup = await personalTaskService.createMyTaskGroup(
          marawan.id,
          "Work",
     );

     await personalTaskService.createMyTask(marawan.id, {
          group_id: personalGroup.id,
          name: "Buy groceries",
          description: "Milk, eggs, bread, coffee",
          priority: 1,
          due_date: daysFromNow(14),
     });
     await personalTaskService.createMyTask(marawan.id, {
          group_id: personalGroup.id,
          name: "Gym session",
          priority: 0,
          due_date: daysFromNow(14),
     });
     await personalTaskService.createMyTask(marawan.id, {
          group_id: personalGroup.id,
          name: "Read documentation",
          description: "Finish reading the Better Auth & Prisma docs",
          priority: 2,
          due_date: daysFromNow(14),
     });
     await personalTaskService.createMyTask(marawan.id, {
          group_id: workGroup.id,
          name: "Review PR #42",
          priority: 2,
          due_date: daysFromNow(2),
     });
     await personalTaskService.createMyTask(marawan.id, {
          group_id: workGroup.id,
          name: "Update deployment docs",
          priority: 1,
          due_date: daysFromNow(14),
     });

     console.log("--- Seed complete ---");
     console.log("  Users: marawan@example.com, owner@example.com (password: password123)");
}

main()
     .catch((err) => {
          console.error("Seed failed:", err);
          process.exit(1);
     })
     .finally(async () => {
          await prisma.$disconnect();
     });
