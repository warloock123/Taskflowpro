import { useState, useEffect, useRef } from 'react';
import { useAuth } from './use-auth';

interface TimerState {
  isRunning: boolean;
  elapsedTime: number;
  activeTaskId: string | null;
  activeTaskName: string | null;
}

export function useTimer() {
  const { user } = useAuth();
  const [state, setState] = useState<TimerState>({
    isRunning: false,
    elapsedTime: 0,
    activeTaskId: null,
    activeTaskName: null,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const formatTime = (ms: number): string => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const updateTimer = () => {
    if (startTimeRef.current) {
      const elapsed = Date.now() - startTimeRef.current + state.elapsedTime;
      setState(prev => ({ ...prev, elapsedTime: elapsed }));
    }
  };

  const startTimer = (taskId?: string, taskName?: string) => {
    if (user?.userType === 'advogado') {
      return false; // Timer not available for lawyers
    }

    if (state.isRunning) {
      pauseTimer();
      return true;
    }

    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(updateTimer, 100);
    
    setState(prev => ({
      ...prev,
      isRunning: true,
      activeTaskId: taskId || null,
      activeTaskName: taskName || 'Timer livre',
    }));

    return true;
  };

  const pauseTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = null;
    setState(prev => ({ ...prev, isRunning: false }));
  };

  const stopTimer = (): number => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    const finalElapsed = state.elapsedTime;
    startTimeRef.current = null;
    
    setState({
      isRunning: false,
      elapsedTime: 0,
      activeTaskId: null,
      activeTaskName: null,
    });

    return finalElapsed;
  };

  const resetTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = null;
    setState({
      isRunning: false,
      elapsedTime: 0,
      activeTaskId: null,
      activeTaskName: null,
    });
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    ...state,
    formattedTime: formatTime(state.elapsedTime),
    startTimer,
    pauseTimer,
    stopTimer,
    resetTimer,
    canUseTimer: user?.userType !== 'advogado',
  };
}
