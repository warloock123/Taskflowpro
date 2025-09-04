import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/hooks/use-auth';
import { getUserDisplayName } from '@/lib/auth';
import { LocalStorage } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

export default function Settings() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  
  const [settings, setSettings] = useState({
    notifications: true,
    autoSave: true,
    theme: 'dark',
  });

  useEffect(() => {
    if (user) {
      const savedSettings = LocalStorage.getSettings(user.id);
      if (savedSettings) {
        setSettings({
          notifications: savedSettings.notifications,
          autoSave: savedSettings.autoSave,
          theme: savedSettings.theme,
        });
      }
    }
  }, [user]);

  const handleSettingChange = (key: string, value: boolean | string) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    if (user) {
      LocalStorage.saveSettings({
        id: user.id + '_settings',
        userId: user.id,
        ...newSettings,
      });
      
      toast({
        title: "Configurações salvas",
        description: "Suas preferências foram atualizadas",
      });
    }
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso",
    });
  };

  if (!user) return null;

  return (
    <div className="animate-fade-in max-w-4xl">
      <h2 className="text-2xl font-bold gradient-text mb-6">Configurações</h2>
      
      <div className="settings-grid grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Preferences */}
        <GlassCard className="setting-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">
            Preferências do Sistema
          </h3>
          <div className="space-y-6">
            <div className="setting-item flex items-center justify-between">
              <div>
                <div className="font-medium text-foreground">Notificações</div>
                <div className="text-sm text-muted-foreground">
                  Receber notificações do sistema
                </div>
              </div>
              <Switch
                checked={settings.notifications}
                onCheckedChange={(checked) => handleSettingChange('notifications', checked)}
                data-testid="switch-notifications"
              />
            </div>
            
            <div className="setting-item flex items-center justify-between">
              <div>
                <div className="font-medium text-foreground">Auto Save</div>
                <div className="text-sm text-muted-foreground">
                  Salvar automaticamente as alterações
                </div>
              </div>
              <Switch
                checked={settings.autoSave}
                onCheckedChange={(checked) => handleSettingChange('autoSave', checked)}
                data-testid="switch-auto-save"
              />
            </div>
          </div>
        </GlassCard>

        {/* User Profile */}
        <GlassCard className="setting-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">
            Informações do Usuário
          </h3>
          <div className="user-profile space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center text-white text-xl">
                <i className="fas fa-user"></i>
              </div>
              <div>
                <div className="font-semibold text-foreground text-lg">
                  {user.username.toUpperCase()}
                </div>
                <div className="text-sm text-muted-foreground">
                  {getUserDisplayName(user.userType)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Online • Última atividade: agora
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border">
              <Button 
                onClick={handleLogout}
                variant="destructive"
                className="w-full bg-gradient-danger hover:opacity-90 transition-opacity"
                data-testid="button-logout-settings"
              >
                <i className="fas fa-sign-out-alt mr-2"></i>
                Fazer Logout
              </Button>
            </div>
          </div>
        </GlassCard>

        {/* App Information */}
        <GlassCard className="setting-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">
            Sobre o TaskFlow Pro
          </h3>
          <div className="space-y-4 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>Versão:</span>
              <span className="text-foreground">2.0.0 Premium</span>
            </div>
            <div className="flex justify-between">
              <span>Última atualização:</span>
              <span className="text-foreground">Janeiro 2024</span>
            </div>
            <div className="flex justify-between">
              <span>Licença:</span>
              <span className="text-foreground">Premium</span>
            </div>
          </div>
        </GlassCard>

        {/* Storage Info */}
        <GlassCard className="setting-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">
            Armazenamento
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Tarefas salvas:</span>
              <span className="text-foreground font-medium">
                {JSON.parse(localStorage.getItem('taskflow_tasks') || '[]').length}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Espaço usado:</span>
              <span className="text-foreground font-medium">
                {Math.round(new Blob([localStorage.getItem('taskflow_tasks') || '']).size / 1024)}KB
              </span>
            </div>
            
            <Button 
              variant="outline"
              className="w-full mt-4 border-border text-muted-foreground hover:text-foreground"
              onClick={() => {
                if (confirm('Isso irá remover todos os seus dados. Continuar?')) {
                  LocalStorage.clear();
                  window.location.reload();
                }
              }}
              data-testid="button-clear-data"
            >
              <i className="fas fa-trash mr-2"></i>
              Limpar Todos os Dados
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
