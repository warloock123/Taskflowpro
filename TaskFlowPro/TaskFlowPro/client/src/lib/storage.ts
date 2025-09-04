import { type Task, type Settings } from "@shared/schema";

const STORAGE_KEYS = {
  TASKS: 'taskflow_tasks',
  SETTINGS: 'taskflow_settings',
  USER: 'taskflow_user',
} as const;

export class LocalStorage {
  static getTasks(userId: string): Task[] {
    try {
      const tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
      return tasks.filter((task: Task) => task.userId === userId);
    } catch {
      return [];
    }
  }

  static saveTasks(tasks: Task[], userId: string): void {
    try {
      const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
      const otherUserTasks = allTasks.filter((task: Task) => task.userId !== userId);
      const updatedTasks = [...otherUserTasks, ...tasks];
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updatedTasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  }

  static getSettings(userId: string): Settings | null {
    try {
      const allSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '[]');
      return allSettings.find((setting: Settings) => setting.userId === userId) || null;
    } catch {
      return null;
    }
  }

  static saveSettings(settings: Settings): void {
    try {
      const allSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '[]');
      const otherUserSettings = allSettings.filter((setting: Settings) => setting.userId !== settings.userId);
      const updatedSettings = [...otherUserSettings, settings];
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  static clear(): void {
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.USER);
  }
}
