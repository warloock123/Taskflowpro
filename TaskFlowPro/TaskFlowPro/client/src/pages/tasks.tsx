import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTasks } from '@/hooks/use-tasks';
import { TaskCard } from '@/components/tasks/task-card';
import { TaskModal } from '@/components/tasks/task-modal';
import { GlassCard } from '@/components/ui/glass-card';
import { type Task } from '@shared/schema';
import { cn } from '@/lib/utils';

export default function Tasks() {
  const { tasks, deleteTask, isLoading } = useTasks();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = useMemo(() => {
    let filtered = [...tasks];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    if (categoryFilter) {
      filtered = filtered.filter(task => task.category === categoryFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(task =>
        task.name.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [tasks, statusFilter, categoryFilter, searchQuery]);

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  const statusFilters = [
    { value: 'all', label: 'Todas' },
    { value: 'pending', label: 'Pendentes' },
    { value: 'in-progress', label: 'Em Andamento' },
    { value: 'completed', label: 'Concluídas' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <i className="fas fa-spinner animate-spin text-4xl text-primary mb-4"></i>
          <p className="text-muted-foreground">Carregando tarefas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="tasks-header flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold gradient-text">Gerenciar Tarefas</h2>
        <Button 
          onClick={() => setIsTaskModalOpen(true)}
          className="btn-premium px-6 py-3"
          data-testid="button-add-task"
        >
          <i className="fas fa-plus mr-2"></i>
          Nova Tarefa
        </Button>
      </div>

      {/* Filters */}
      <div className="task-filters flex items-center gap-4 mb-6 flex-wrap">
        <div className="filter-group flex gap-2">
          {statusFilters.map((filter) => (
            <Button
              key={filter.value}
              variant={statusFilter === filter.value ? "default" : "outline"}
              onClick={() => setStatusFilter(filter.value)}
              className={cn(
                "filter-btn transition-all",
                statusFilter === filter.value 
                  ? "bg-gradient-primary text-primary-foreground border-transparent" 
                  : "bg-card text-muted-foreground border-border hover:border-border-hover"
              )}
              data-testid={`button-filter-${filter.value}`}
            >
              {filter.label}
            </Button>
          ))}
        </div>
        
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="filter-select w-48 bg-card border-border text-foreground" data-testid="select-category-filter">
            <SelectValue placeholder="Todas as categorias" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="">Todas as categorias</SelectItem>
            <SelectItem value="work">Trabalho</SelectItem>
            <SelectItem value="personal">Pessoal</SelectItem>
            <SelectItem value="study">Estudo</SelectItem>
            <SelectItem value="health">Saúde</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tasks Grid */}
      {filteredTasks.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <div className="text-center">
            {tasks.length === 0 ? (
              <>
                <i className="fas fa-tasks text-4xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold text-foreground mb-2">Nenhuma tarefa ainda</h3>
                <p className="text-muted-foreground mb-4">Crie sua primeira tarefa para começar!</p>
                <Button 
                  onClick={() => setIsTaskModalOpen(true)}
                  className="btn-premium"
                  data-testid="button-create-first-task"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Criar Primeira Tarefa
                </Button>
              </>
            ) : (
              <>
                <i className="fas fa-search text-4xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold text-foreground mb-2">Nenhuma tarefa encontrada</h3>
                <p className="text-muted-foreground">Tente ajustar os filtros de busca</p>
              </>
            )}
          </div>
        </GlassCard>
      ) : (
        <div className="tasks-grid space-y-4" data-testid="tasks-grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={handleEditTask}
              onDelete={deleteTask}
            />
          ))}
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={handleCloseModal}
        task={editingTask}
      />

      {/* Floating Action Button */}
      <Button
        onClick={() => setIsTaskModalOpen(true)}
        className="floating-action fixed bottom-8 right-8 w-15 h-15 rounded-full bg-gradient-primary hover:scale-110 transition-transform z-50"
        data-testid="button-floating-add"
      >
        <i className="fas fa-plus text-xl"></i>
      </Button>
    </div>
  );
}
