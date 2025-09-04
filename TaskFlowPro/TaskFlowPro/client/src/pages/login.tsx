import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/hooks/use-toast';

export default function Login() {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = await login(credentials.username, credentials.password);
      
      if (success) {
        toast({
          title: "Login realizado!",
          description: `Bem-vindo, ${credentials.username.toUpperCase()}!`,
        });
      } else {
        setError('Usuário ou senha inválidos.');
        toast({
          title: "Erro no login",
          description: "Credenciais inválidas",
          variant: "destructive",
        });
      }
    } catch (err) {
      setError('Erro ao fazer login. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container min-h-screen flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 opacity-50"
        style={{
          background: 'linear-gradient(135deg, hsl(240 10% 4%) 0%, hsl(260 84% 8%) 100%)'
        }}
      />
      
      <GlassCard className="login-card relative z-10 w-full max-w-md p-8" hover={false}>
        <div className="login-header text-center mb-8">
          <div className="login-logo w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-primary flex items-center justify-center text-white text-2xl">
            <i className="fas fa-tasks"></i>
          </div>
          <h2 className="login-title text-3xl font-bold gradient-text mb-2">
            TaskFlow Pro
          </h2>
          <p className="login-subtitle text-muted-foreground">
            Sistema Premium de Gestão de Tarefas
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form space-y-6">
          <div className="input-group relative">
            <i className="fas fa-user absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
            <Input
              type="text"
              placeholder="Usuário"
              value={credentials.username}
              onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
              className="pl-12 bg-input border-border text-foreground h-12"
              required
              data-testid="input-username"
            />
          </div>
          
          <div className="input-group relative">
            <i className="fas fa-lock absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
            <Input
              type="password"
              placeholder="Senha"
              value={credentials.password}
              onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
              className="pl-12 bg-input border-border text-foreground h-12"
              required
              data-testid="input-password"
            />
          </div>
          
          <Button 
            type="submit" 
            className="login-btn w-full py-3 text-lg btn-premium"
            disabled={isLoading}
            data-testid="button-login"
          >
            {isLoading ? (
              <>
                <i className="fas fa-spinner animate-spin mr-2"></i>
                Entrando...
              </>
            ) : (
              'Entrar'
            )}
          </Button>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground mb-3">Usuários de teste:</p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p><span className="font-medium text-foreground">CLT:</span> clt/clt123</p>
              <p><span className="font-medium text-foreground">Advogado:</span> advogado/adv123</p>
              <p><span className="font-medium text-foreground">Admin:</span> admin/admin123</p>
            </div>
          </div>
        </form>
        
        {error && (
          <div className="error-message mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-center text-sm">
            {error}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
