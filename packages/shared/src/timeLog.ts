import { z } from "zod";

export const TimeLogSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  projectId: z.string().uuid(),
  taskId: z.string().uuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().nullable(),
  durationSeconds: z.number().int().nonnegative(),
  description: z.string().max(500).optional().nullable(),
  offlineFlag: z.boolean(),
  synced: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type TimeLog = z.infer<typeof TimeLogSchema>;

