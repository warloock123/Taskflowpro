import { type Task } from '@shared/schema';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTasks } from '@/hooks/use-tasks';
import { useTimer } from '@/hooks/use-timer';
import { useToast } from '@/hooks/use-toast';
import { canUseTimer } from '@/lib/auth';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const statusConfig = {
  pending: {
    icon: 'fas fa-clock',
    color: '#fbbf24',
    label: 'Pendente',
  },
  'in-progress': {
    icon: 'fas fa-play',
    color: '#3b82f6',
    label: 'Em Andamento',
  },
  completed: {
    icon: 'fas fa-check-circle',
    color: '#10b981',
    label: 'Concluída',
  },
};

const priorityConfig = {
  high: { color: '#ef4444', label: 'Alta' },
  medium: { color: '#f59e0b', label: 'Média' },
  low: { color: '#10b981', label: 'Baixa' },
};

const categoryNames = {
  work: 'Trabalho',
  personal: 'Pessoal',
  study: 'Estudo',
  health: 'Saúde',
};

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const { user } = useAuth();
  const { updateTask, formatTime } = useTasks();
  const { startTimer } = useTimer();
  const { toast } = useToast();

  const statusInfo = statusConfig[task.status];
  const priorityInfo = priorityConfig[task.priority];
  const showTimer = canUseTimer(user?.userType);

  const handleStatusChange = () => {
    const statusCycle: Array<Task['status']> = ['pending', 'in-progress', 'completed'];
    const currentIndex = statusCycle.indexOf(task.status);
    const newStatus = statusCycle[(currentIndex + 1) % statusCycle.length];
    
    const updates: Partial<Task> = {
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    
    if (newStatus === 'completed') {
      updates.completedAt = new Date().toISOString();
      toast({
        title: "Tarefa concluída! 🎉",
        description: "Parabéns pela conclusão!",
      });
    }
    
    updateTask({ id: task.id, updates });
  };

  const handleTimerStart = () => {
    if (startTimer(task.id, task.name)) {
      toast({
        title: "Timer iniciado",
        description: `Cronometrando: ${task.name}`,
      });
    }
  };

  const handleEdit = () => {
    onEdit(task);
  };

  const handleDelete = () => {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
      onDelete(task.id);
      toast({
        title: "Tarefa excluída",
        description: "A tarefa foi removida com sucesso",
      });
    }
  };

  return (
    <GlassCard className={cn(
      "task-card p-6 transition-all duration-300 hover:translate-x-1",
      `priority-${task.priority}`
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-foreground text-lg">
              {task.name}
            </h3>
            <Badge
              style={{ 
                backgroundColor: `${priorityInfo.color}20`, 
                color: priorityInfo.color,
                border: `1px solid ${priorityInfo.color}30`
              }}
              className="text-xs font-medium"
            >
              {priorityInfo.label}
            </Badge>
          </div>
          
          {task.description && (
            <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
              {task.description}
            </p>
          )}
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <i className="fas fa-folder"></i>
              {categoryNames[task.category]}
            </span>
            <span className="flex items-center gap-1">
              <i className="fas fa-calendar"></i>
              {new Date(task.createdAt).toLocaleDateString('pt-BR')}
            </span>
            {showTimer && task.timeSpent && (
              <span className="flex items-center gap-1">
                <i className="fas fa-stopwatch"></i>
                {formatTime(task.timeSpent)}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 ml-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleStatusChange}
            className="task-action-btn p-2 hover:bg-glass"
            title="Alterar status"
            data-testid={`button-status-${task.id}`}
          >
            <i 
              className={statusInfo.icon} 
              style={{ color: statusInfo.color }}
            />
          </Button>
          
          {showTimer && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleTimerStart}
              className="task-action-btn p-2 hover:bg-glass"
              title="Iniciar timer"
              data-testid={`button-timer-${task.id}`}
            >
              <i className="fas fa-play"></i>
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleEdit}
            className="task-action-btn p-2 hover:bg-glass"
            title="Editar"
            data-testid={`button-edit-${task.id}`}
          >
            <i className="fas fa-edit"></i>
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            className="task-action-btn p-2 hover:bg-glass hover:text-destructive"
            title="Excluir"
            data-testid={`button-delete-${task.id}`}
          >
            <i className="fas fa-trash"></i>
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}
