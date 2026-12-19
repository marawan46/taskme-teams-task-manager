<!-- BEGIN:nextjs-agent-rules -->
# Team Task Manager

Stack:
- Next.js 16
- Better Auth + PostgreSQL
- Prisma ORM
- TypeScript

Architecture:
- Feature-Based Clean Architecture: Server Actions -> Feature Services -> Feature Repositories -> Prisma ORM.
- Authentication & sessions are managed by Better Auth (`lib/auth.ts`, `lib/auth-client.ts`, `lib/auth/session.ts`, `app/api/auth/[...all]/route.ts`).
- Each feature lives in `lib/features/<feature>/` containing `<feature>.types.ts`, `<feature>.repository.ts`, `<feature>.service.ts`, and `index.ts`.
- Authorization, domain rules, and multi-step state transitions are enforced in the Service layer (`lib/features/*/*.service.ts`).
- `permissionService` (`lib/features/permissions/permissions.service.ts`) is the central permission module.
- Repositories (`lib/features/*/*.repository.ts`) contain pure Prisma queries and accept an optional transaction client (`DbClient`).
- Server Actions (`lib/actions/*`) are thin controllers that validate input with Zod, resolve the authenticated user via `getCurrentUser()` (`lib/auth/session.ts`), and delegate to Feature Services.

Testing:
- tests/features for Service & Repository domain logic.
- tests/actions for Server Actions.

Rules:
- Use Zod for input validation in Server Actions.
- Keep all business logic, permission checks, and transactions (`prisma.$transaction`) inside Feature Services.
- Keep all Prisma queries inside Feature Repositories.
<!-- END:nextjs-agent-rules -->
