import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type Task, type InsertTask } from '@shared/schema';
import { useTasks } from '@/hooks/use-tasks';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
}

export function TaskModal({ isOpen, onClose, task }: TaskModalProps) {
  const { user } = useAuth();
  const { createTask, updateTask, isCreating, isUpdating } = useTasks();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: task?.name || '',
    description: task?.description || '',
    category: task?.category || 'work',
    priority: task?.priority || 'high',
    quantity: task?.quantity || 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: "Erro",
        description: "Nome da tarefa é obrigatório",
        variant: "destructive",
      });
      return;
    }

    if (!user) return;

    if (task) {
      // Update existing task
      updateTask({
        id: task.id,
        updates: {
          ...formData,
          updatedAt: new Date().toISOString(),
        }
      });
      toast({
        title: "Sucesso",
        description: "Tarefa atualizada com sucesso!",
      });
    } else {
      // Create new task
      const newTask: InsertTask = {
        ...formData,
        status: 'pending',
        userId: user.id,
        timeSpent: 0,
      };
      createTask(newTask);
      toast({
        title: "Sucesso",
        description: "Tarefa criada com sucesso!",
      });
    }

    onClose();
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'work',
      priority: 'high',
      quantity: 1,
    });
  };

  const handleClose = () => {
    onClose();
    if (!task) {
      resetForm();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="modal-content glass-effect max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-foreground">
            {task ? 'Editar Tarefa' : 'Nova Tarefa'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="form-group">
            <Label htmlFor="taskName" className="text-foreground font-medium">
              Nome da Tarefa
            </Label>
            <Input
              id="taskName"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Digite o nome da tarefa..."
              className="bg-input border-border text-foreground"
              required
              data-testid="input-task-name"
            />
          </div>
          
          <div className="form-group">
            <Label htmlFor="taskDescription" className="text-foreground font-medium">
              Descrição
            </Label>
            <Textarea
              id="taskDescription"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Descreva a tarefa..."
              rows={3}
              className="bg-input border-border text-foreground resize-none"
              data-testid="input-task-description"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <Label htmlFor="taskCategory" className="text-foreground font-medium">
                Categoria
              </Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as any }))}
              >
                <SelectTrigger className="bg-input border-border text-foreground" data-testid="select-task-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="work">Trabalho</SelectItem>
                  <SelectItem value="personal">Pessoal</SelectItem>
                  <SelectItem value="study">Estudo</SelectItem>
                  <SelectItem value="health">Saúde</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="form-group">
              <Label htmlFor="taskQuantity" className="text-foreground font-medium">
                Quantidade
              </Label>
              <Input
                id="taskQuantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
                className="bg-input border-border text-foreground"
                data-testid="input-task-quantity"
              />
            </div>
          </div>
          
          <div className="form-group">
            <Label className="text-foreground font-medium mb-3 block">
              Prioridade
            </Label>
            <div className="priority-buttons flex gap-2">
              {['high', 'medium', 'low'].map((priority) => (
                <button
                  key={priority}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, priority: priority as any }))}
                  className={cn(
                    "priority-btn flex-1 py-2 px-4 text-sm font-medium rounded-lg border transition-all",
                    formData.priority === priority 
                      ? priority === 'high' 
                        ? 'bg-gradient-danger text-white border-transparent'
                        : priority === 'medium'
                        ? 'bg-gradient-warning text-white border-transparent'
                        : 'bg-gradient-success text-white border-transparent'
                      : 'bg-muted text-muted-foreground border-border hover:border-border-hover'
                  )}
                  data-testid={`button-priority-${priority}`}
                >
                  {priority === 'high' ? 'Alta' : priority === 'medium' ? 'Média' : 'Baixa'}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-6 border-t border-border">
            <Button 
              type="button" 
              onClick={handleClose}
              variant="outline"
              className="bg-muted text-muted-foreground border-border"
              data-testid="button-cancel-task"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="btn-premium"
              disabled={isCreating || isUpdating}
              data-testid="button-save-task"
            >
              <i className="fas fa-save mr-2"></i>
              {isCreating || isUpdating ? 'Salvando...' : 'Salvar Tarefa'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
