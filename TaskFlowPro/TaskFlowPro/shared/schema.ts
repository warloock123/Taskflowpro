import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  username: z.string(),
  userType: z.enum(["clt", "advogado", "admin"]),
});

export const taskSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  category: z.enum(["work", "personal", "study", "health"]),
  priority: z.enum(["low", "medium", "high"]),
  status: z.enum(["pending", "in-progress", "completed"]),
  quantity: z.number().min(1),
  timeSpent: z.number().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
  completedAt: z.string().optional(),
  userId: z.string(),
});

export const insertTaskSchema = taskSchema.omit({ id: true, createdAt: true, updatedAt: true });

export const timerSessionSchema = z.object({
  id: z.string(),
  taskId: z.string().optional(),
  startTime: z.string(),
  endTime: z.string().optional(),
  duration: z.number(),
  userId: z.string(),
});

export const settingsSchema = z.object({
  id: z.string(),
  userId: z.string(),
  notifications: z.boolean().default(true),
  autoSave: z.boolean().default(true),
  theme: z.enum(["light", "dark"]).default("dark"),
});

export type User = z.infer<typeof userSchema>;
export type Task = z.infer<typeof taskSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type TimerSession = z.infer<typeof timerSessionSchema>;
export type Settings = z.infer<typeof settingsSchema>;
