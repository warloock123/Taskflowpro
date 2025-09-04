export class TimerService {
  private static instance: TimerService;
  private interval: NodeJS.Timeout | null = null;
  private startTime: number | null = null;
  private elapsedTime: number = 0;
  private callbacks: ((time: number) => void)[] = [];

  private constructor() {}

  static getInstance(): TimerService {
    if (!TimerService.instance) {
      TimerService.instance = new TimerService();
    }
    return TimerService.instance;
  }

  subscribe(callback: (time: number) => void): () => void {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  private notifyCallbacks(): void {
    const currentTime = this.getCurrentTime();
    this.callbacks.forEach(callback => callback(currentTime));
  }

  start(): void {
    if (this.interval) return;
    
    this.startTime = Date.now() - this.elapsedTime;
    this.interval = setInterval(() => {
      this.notifyCallbacks();
    }, 100);
  }

  pause(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      this.elapsedTime = this.getCurrentTime();
      this.startTime = null;
    }
  }

  stop(): number {
    const finalTime = this.getCurrentTime();
    
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    
    this.startTime = null;
    this.elapsedTime = 0;
    
    return finalTime;
  }

  getCurrentTime(): number {
    if (this.startTime) {
      return Date.now() - this.startTime;
    }
    return this.elapsedTime;
  }

  isRunning(): boolean {
    return this.interval !== null;
  }

  reset(): void {
    this.stop();
    this.elapsedTime = 0;
  }
}
