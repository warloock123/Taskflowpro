import { type User, type Task, type InsertTask, type TimerSession, type Settings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  
  // Tasks
  getTasks(userId: string): Promise<Task[]>;
  getTask(id: string, userId: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>, userId: string): Promise<Task | undefined>;
  deleteTask(id: string, userId: string): Promise<boolean>;
  
  // Timer Sessions
  getTimerSessions(userId: string): Promise<TimerSession[]>;
  createTimerSession(session: Omit<TimerSession, 'id'>): Promise<TimerSession>;
  
  // Settings
  getSettings(userId: string): Promise<Settings | undefined>;
  updateSettings(userId: string, settings: Partial<Settings>): Promise<Settings>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private tasks: Map<string, Task> = new Map();
  private timerSessions: Map<string, TimerSession> = new Map();
  private settings: Map<string, Settings> = new Map();

  constructor() {
    // Initialize default users
    this.users.set("user1", { id: "user1", username: "clt", userType: "clt" });
    this.users.set("user2", { id: "user2", username: "advogado", userType: "advogado" });
    this.users.set("user3", { id: "user3", username: "admin", userType: "admin" });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getTasks(userId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.userId === userId);
  }

  async getTask(id: string, userId: string): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    return task && task.userId === userId ? task : undefined;
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const task: Task = {
      ...insertTask,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>, userId: string): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task || task.userId !== userId) return undefined;
    
    const updatedTask = {
      ...task,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: string, userId: string): Promise<boolean> {
    const task = this.tasks.get(id);
    if (!task || task.userId !== userId) return false;
    
    this.tasks.delete(id);
    return true;
  }

  async getTimerSessions(userId: string): Promise<TimerSession[]> {
    return Array.from(this.timerSessions.values()).filter(session => session.userId === userId);
  }

  async createTimerSession(sessionData: Omit<TimerSession, 'id'>): Promise<TimerSession> {
    const id = randomUUID();
    const session: TimerSession = { ...sessionData, id };
    this.timerSessions.set(id, session);
    return session;
  }

  async getSettings(userId: string): Promise<Settings | undefined> {
    return Array.from(this.settings.values()).find(setting => setting.userId === userId);
  }

  async updateSettings(userId: string, settingsUpdate: Partial<Settings>): Promise<Settings> {
    const existing = await this.getSettings(userId);
    const settings: Settings = existing 
      ? { ...existing, ...settingsUpdate }
      : {
          id: randomUUID(),
          userId,
          notifications: true,
          autoSave: true,
          theme: "dark",
          ...settingsUpdate,
        };
    
    this.settings.set(settings.id, settings);
    return settings;
  }
}

export const storage = new MemStorage();
