import type { ApiResponse } from "@/types/index.types";

export class ServiceError extends Error {
     public readonly code: number;

     constructor(code: number, message: string) {
          super(message);
          this.name = "ServiceError";
          this.code = code;
     }
}

export async function executeServiceAction<T>(
     fn: () => Promise<T>,
): Promise<ApiResponse> {
     try {
          const data = await fn();
          return {
               status: "success",
               data: data ?? null,
               error: null,
          };
     } catch (err) {
          if (err instanceof ServiceError) {
               return {
                    status: "error",
                    data: null,
                    error: {
                         code: err.code,
                         message: err.message,
                    },
               };
          }
          const message =
               err instanceof Error ? err.message : "An unexpected error occurred";
          return {
               status: "error",
               data: null,
               error: {
                    code: 400,
                    message,
               },
          };
     }
}

