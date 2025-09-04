import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { getUserDisplayName } from '@/lib/auth';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/dashboard': 'Dashboard',
  '/tasks': 'Tarefas',
  '/analytics': 'Análises',
  '/settings': 'Configurações',
};

export function Header() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const pageTitle = pageTitles[location] || 'TaskFlow Pro';

  return (
    <header className="header glass-effect border-b border-border px-8 py-6 flex items-center justify-between sticky top-0 z-40">
      <div className="header-left flex items-center gap-6">
        <h1 className="text-2xl font-bold gradient-text" data-testid="text-page-title">
          {pageTitle}
        </h1>
      </div>
      
      <div className="header-right flex items-center gap-6">
        {/* Search Box */}
        <div className="search-box relative hidden md:block">
          <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
          <input 
            type="text"
            placeholder="Buscar tarefas..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-10 pr-4 py-2 w-80 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            data-testid="input-search"
          />
        </div>
        
        <div className="header-actions flex items-center gap-3">
          {/* Notifications */}
          <button className="action-btn relative p-2 glass-effect rounded-lg text-muted-foreground hover:text-foreground transition-colors">
            <i className="fas fa-bell"></i>
            <span className="badge absolute -top-1 -right-1 bg-gradient-secondary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
              0
            </span>
          </button>
          
          {/* Theme Toggle */}
          <button className="action-btn p-2 glass-effect rounded-lg text-muted-foreground hover:text-foreground transition-colors">
            <i className="fas fa-moon"></i>
          </button>
          
          {/* User Menu */}
          <div className="relative">
            <button 
              className="user-avatar w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white transition-all hover:scale-105"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              data-testid="button-user-menu"
            >
              <i className="fas fa-user"></i>
            </button>
            
            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 glass-effect rounded-lg p-2 z-50">
                <div className="px-3 py-2 border-b border-border">
                  <div className="font-semibold text-foreground text-sm">
                    {user?.username.toUpperCase()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {getUserDisplayName(user?.userType || '')}
                  </div>
                </div>
                <button 
                  className="w-full text-left p-2 hover:bg-muted rounded text-sm transition-colors flex items-center gap-2"
                  onClick={logout}
                  data-testid="button-logout"
                >
                  <i className="fas fa-sign-out-alt"></i>
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
