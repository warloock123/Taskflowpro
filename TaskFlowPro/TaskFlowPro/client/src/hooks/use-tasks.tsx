import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Task, type InsertTask } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from './use-auth';

export function useTasks() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const tasksQuery = useQuery({
    queryKey: ['/api/tasks'],
    enabled: !!user,
    staleTime: 0,
  });

  const createTaskMutation = useMutation({
    mutationFn: async (task: InsertTask) => {
      const response = await apiRequest('POST', '/api/tasks', task);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      const response = await apiRequest('PUT', `/api/tasks/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
  });

  const tasks = tasksQuery.data || [];

  const stats = {
    total: tasks.length,
    completed: tasks.filter((task: Task) => task.status === 'completed').length,
    pending: tasks.filter((task: Task) => task.status === 'pending').length,
    inProgress: tasks.filter((task: Task) => task.status === 'in-progress').length,
    totalTime: tasks.reduce((sum: number, task: Task) => sum + (task.timeSpent || 0), 0),
  };

  const calculateStreak = () => {
    if (tasks.length === 0) return 0;
    
    const today = new Date();
    let streak = 0;
    let currentDate = new Date(today);
    
    while (streak < 365) {
      const dateStr = currentDate.toDateString();
      const dayTasks = tasks.filter((task: Task) => {
        return task.completedAt && new Date(task.completedAt).toDateString() === dateStr;
      });
      
      if (dayTasks.length > 0) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const formatTime = (ms: number): string => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  const exportTasks = () => {
    if (tasks.length === 0) {
      return false;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Nome,Descrição,Categoria,Prioridade,Status,Criado em,Tempo Gasto\n";

    tasks.forEach((task: Task) => {
      const timeFormatted = formatTime(task.timeSpent || 0);
      const categoryNames = {
        'work': 'Trabalho',
        'personal': 'Pessoal', 
        'study': 'Estudo',
        'health': 'Saúde'
      };
      
      const row = [
        `"${task.name}"`,
        `"${task.description || ''}"`,
        categoryNames[task.category] || task.category,
        task.priority,
        task.status,
        new Date(task.createdAt).toLocaleDateString('pt-BR'),
        timeFormatted
      ];
      csvContent += row.join(',') + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tarefas_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
  };

  return {
    tasks,
    stats: { ...stats, streak: calculateStreak() },
    isLoading: tasksQuery.isLoading,
    createTask: createTaskMutation.mutate,
    updateTask: updateTaskMutation.mutate,
    deleteTask: deleteTaskMutation.mutate,
    isCreating: createTaskMutation.isPending,
    isUpdating: updateTaskMutation.isPending,
    isDeleting: deleteTaskMutation.isPending,
    formatTime,
    exportTasks,
  };
}
