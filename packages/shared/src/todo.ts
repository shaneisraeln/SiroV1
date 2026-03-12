import { z } from "zod";

export const TodoTypeSchema = z.enum(["PERSONAL", "TASK_LINKED"]);
export type TodoType = z.infer<typeof TodoTypeSchema>;

