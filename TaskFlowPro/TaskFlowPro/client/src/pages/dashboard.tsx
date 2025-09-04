import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { TimerCard } from '@/components/timer/timer-card';
import { useTasks } from '@/hooks/use-tasks';
import { useAuth } from '@/hooks/use-auth';
import { canUseTimer } from '@/lib/auth';
import { useState } from 'react';
import { TaskModal } from '@/components/tasks/task-modal';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const { stats, formatTime, exportTasks } = useTasks();
  const { toast } = useToast();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  
  const showTimer = canUseTimer(user?.userType);

  const handleExport = () => {
    const success = exportTasks();
    if (success) {
      toast({
        title: "Exportação realizada!",
        description: "Dados exportados com sucesso",
      });
    } else {
      toast({
        title: "Erro na exportação",
        description: "Nenhuma tarefa para exportar",
        variant: "destructive",
      });
    }
  };

  const quickActions = [
    {
      title: 'Nova Tarefa',
      description: 'Criar uma nova tarefa',
      icon: 'fas fa-plus',
      gradient: 'bg-gradient-primary',
      action: () => setIsTaskModalOpen(true),
    },
    ...(showTimer ? [{
      title: 'Iniciar Timer',
      description: 'Começar a cronometrar',
      icon: 'fas fa-play',
      gradient: 'bg-gradient-success',
      action: () => toast({
        title: "Timer",
        description: "Use o timer abaixo para começar",
      }),
    }] : []),
    {
      title: 'Exportar',
      description: 'Baixar dados CSV',
      icon: 'fas fa-download',
      gradient: 'bg-gradient-secondary',
      action: handleExport,
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Stats Grid */}
      <div className="stats-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <GlassCard className="stat-card p-6" hover>
          <div className="flex items-center gap-4">
            <div className="stat-icon w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white text-xl">
              <i className="fas fa-tasks"></i>
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground" data-testid="stat-total-tasks">
                {stats.total}
              </div>
              <div className="text-muted-foreground text-sm">Total de Tarefas</div>
            </div>
          </div>
        </GlassCard>
        
        <GlassCard className="stat-card p-6" hover>
          <div className="flex items-center gap-4">
            <div className="stat-icon w-12 h-12 rounded-xl bg-gradient-success flex items-center justify-center text-white text-xl">
              <i className="fas fa-check-circle"></i>
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground" data-testid="stat-completed-tasks">
                {stats.completed}
              </div>
              <div className="text-muted-foreground text-sm">Concluídas</div>
            </div>
          </div>
        </GlassCard>
        
        {showTimer && (
          <GlassCard className="stat-card p-6" hover>
            <div className="flex items-center gap-4">
              <div className="stat-icon w-12 h-12 rounded-xl bg-gradient-secondary flex items-center justify-center text-white text-xl">
                <i className="fas fa-clock"></i>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground" data-testid="stat-total-time">
                  {formatTime(stats.totalTime)}
                </div>
                <div className="text-muted-foreground text-sm">Tempo Total</div>
              </div>
            </div>
          </GlassCard>
        )}
        
        <GlassCard className="stat-card p-6" hover>
          <div className="flex items-center gap-4">
            <div className="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl"
                 style={{ background: 'linear-gradient(135deg, #ff6b6b, #feca57)' }}>
              <i className="fas fa-fire"></i>
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground" data-testid="stat-streak">
                {stats.streak}
              </div>
              <div className="text-muted-foreground text-sm">Sequência</div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions mb-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground mb-2">Ações Rápidas</h2>
          <p className="text-muted-foreground">Acesse rapidamente as principais funcionalidades</p>
        </div>
        <div className="action-buttons grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              onClick={action.action}
              className="p-6 h-auto text-left hover:scale-105 transition-transform btn-premium"
              data-testid={`button-quick-${action.title.toLowerCase().replace(' ', '-')}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${action.gradient}`}>
                  <i className={action.icon}></i>
                </div>
                <div>
                  <div className="font-semibold text-foreground">{action.title}</div>
                  <div className="text-sm text-muted-foreground">{action.description}</div>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Timer Section */}
      {showTimer && <TimerCard className="mb-8" />}

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
      />
    </div>
  );
}
