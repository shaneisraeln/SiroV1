import { z } from "zod";

export const UserRoleSchema = z.enum([
  "WORKER",
  "MANAGER",
  "HR",
  "FINANCE",
  "ADMIN",
]);

export type UserRole = z.infer<typeof UserRoleSchema>;

