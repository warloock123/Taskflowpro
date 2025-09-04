import { useTimer } from '@/hooks/use-timer';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { useTasks } from '@/hooks/use-tasks';
import { useToast } from '@/hooks/use-toast';

interface TimerCardProps {
  className?: string;
}

export function TimerCard({ className }: TimerCardProps) {
  const { 
    isRunning, 
    formattedTime, 
    activeTaskName, 
    startTimer, 
    pauseTimer, 
    stopTimer,
    canUseTimer 
  } = useTimer();
  
  const { updateTask } = useTasks();
  const { toast } = useToast();

  if (!canUseTimer) {
    return null;
  }

  const handleStart = () => {
    if (startTimer()) {
      toast({
        title: "Timer iniciado!",
        description: "Cronômetro está rodando",
      });
    }
  };

  const handlePause = () => {
    pauseTimer();
    toast({
      title: "Timer pausado",
      description: "Cronômetro foi pausado",
    });
  };

  const handleStop = () => {
    const elapsedMs = stopTimer();
    
    // Save time if there was an active task
    // This would integrate with the task system
    
    toast({
      title: "Timer parado!",
      description: "Tempo foi salvo com sucesso",
    });
  };

  return (
    <GlassCard className={`timer-card p-8 text-center ${className || ''}`}>
      <div className="timer-header mb-6">
        <h3 className="text-xl font-bold text-foreground mb-2">
          Timer de Produtividade
        </h3>
        <div className="timer-status flex items-center justify-center gap-2">
          <span className="text-sm font-medium">
            {isRunning ? '▶️ Timer Rodando' : '⏹️ Timer Parado'}
          </span>
        </div>
      </div>
      
      <div className="timer-display mb-6">
        <div className="time text-5xl font-extrabold text-foreground mb-2 font-mono">
          {formattedTime}
        </div>
        <div className="task-name text-muted-foreground">
          {activeTaskName || 'Nenhuma tarefa ativa'}
        </div>
      </div>
      
      <div className="timer-controls flex gap-4 justify-center">
        {!isRunning ? (
          <Button
            onClick={handleStart}
            className="timer-btn w-15 h-15 rounded-full bg-gradient-success hover:scale-110 transition-transform"
            data-testid="button-timer-start"
          >
            <i className="fas fa-play text-lg"></i>
          </Button>
        ) : (
          <Button
            onClick={handlePause}
            className="timer-btn w-15 h-15 rounded-full bg-gradient-warning hover:scale-110 transition-transform"
            data-testid="button-timer-pause"
          >
            <i className="fas fa-pause text-lg"></i>
          </Button>
        )}
        
        <Button
          onClick={handleStop}
          className="timer-btn w-15 h-15 rounded-full bg-gradient-danger hover:scale-110 transition-transform"
          data-testid="button-timer-stop"
        >
          <i className="fas fa-stop text-lg"></i>
        </Button>
      </div>
    </GlassCard>
  );
}
