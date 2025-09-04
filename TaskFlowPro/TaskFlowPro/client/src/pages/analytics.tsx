import { GlassCard } from '@/components/ui/glass-card';
import { useTasks } from '@/hooks/use-tasks';

export default function Analytics() {
  const { tasks, stats } = useTasks();

  const categoryStats = tasks.reduce((acc, task) => {
    acc[task.category] = (acc[task.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const priorityStats = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryNames = {
    work: 'Trabalho',
    personal: 'Pessoal',
    study: 'Estudo',
    health: 'Saúde',
  };

  const priorityNames = {
    high: 'Alta',
    medium: 'Média', 
    low: 'Baixa',
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold gradient-text mb-6">Análises de Produtividade</h2>
      
      <div className="analytics-grid grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress Overview */}
        <GlassCard className="chart-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Visão Geral do Progresso
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Total de Tarefas</span>
              <span className="font-semibold text-foreground">{stats.total}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Concluídas</span>
              <span className="font-semibold text-green-400">{stats.completed}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Em Andamento</span>
              <span className="font-semibold text-blue-400">{stats.inProgress}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Pendentes</span>
              <span className="font-semibold text-yellow-400">{stats.pending}</span>
            </div>
            
            {stats.total > 0 && (
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span>Progresso Geral</span>
                  <span>{Math.round((stats.completed / stats.total) * 100)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div 
                    className="h-3 bg-gradient-primary rounded-full transition-all duration-500"
                    style={{ width: `${(stats.completed / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Category Distribution */}
        <GlassCard className="chart-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Tarefas por Categoria
          </h3>
          <div className="space-y-3">
            {Object.entries(categoryStats).map(([category, count]) => (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-gradient-primary"></div>
                  <span className="text-muted-foreground">
                    {categoryNames[category as keyof typeof categoryNames] || category}
                  </span>
                </div>
                <span className="font-semibold text-foreground">{count}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Priority Distribution */}
        <GlassCard className="chart-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Distribuição por Prioridade
          </h3>
          <div className="space-y-3">
            {Object.entries(priorityStats).map(([priority, count]) => {
              const colors = {
                high: '#ef4444',
                medium: '#f59e0b',
                low: '#10b981',
              };
              return (
                <div key={priority} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: colors[priority as keyof typeof colors] }}
                    ></div>
                    <span className="text-muted-foreground">
                      {priorityNames[priority as keyof typeof priorityNames] || priority}
                    </span>
                  </div>
                  <span className="font-semibold text-foreground">{count}</span>
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Weekly Activity */}
        <GlassCard className="chart-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Atividade Semanal
          </h3>
          <div className="h-48 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <i className="fas fa-chart-line text-4xl mb-4"></i>
              <p>Gráfico de atividade em desenvolvimento</p>
              <p className="text-sm mt-2">Sequência atual: {stats.streak} dias</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
