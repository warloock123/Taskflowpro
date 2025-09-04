import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, taskSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    
    const credentials: Record<string, string> = {
      "clt": "clt123",
      "advogado": "adv123", 
      "admin": "admin123"
    };

    if (credentials[username] && credentials[username] === password) {
      const user = await storage.getUserByUsername(username);
      if (user) {
        res.json({ success: true, user });
      } else {
        res.status(401).json({ success: false, message: "User not found" });
      }
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  // Tasks
  app.get("/api/tasks", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const tasks = await storage.getTasks(userId);
    res.json(tasks);
  });

  app.post("/api/tasks", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    try {
      const validatedData = insertTaskSchema.parse({ ...req.body, userId });
      const task = await storage.createTask(validatedData);
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  app.put("/api/tasks/:id", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    const taskId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const updatedTask = await storage.updateTask(taskId, req.body, userId);
    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }
    
    res.json(updatedTask);
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    const taskId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const deleted = await storage.deleteTask(taskId, userId);
    if (!deleted) {
      return res.status(404).json({ error: "Task not found" });
    }
    
    res.json({ success: true });
  });

  // Timer sessions
  app.post("/api/timer/sessions", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const session = await storage.createTimerSession({ ...req.body, userId });
    res.json(session);
  });

  app.get("/api/timer/sessions", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const sessions = await storage.getTimerSessions(userId);
    res.json(sessions);
  });

  // Settings
  app.get("/api/settings", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const settings = await storage.getSettings(userId);
    res.json(settings || { notifications: true, autoSave: true, theme: "dark" });
  });

  app.put("/api/settings", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const settings = await storage.updateSettings(userId, req.body);
    res.json(settings);
  });

  const httpServer = createServer(app);
  return httpServer;
}
