import { Link, useLocation } from 'wouter';
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getUserDisplayName } from '@/lib/auth';
import { cn } from '@/lib/utils';

const navigationItems = [
  { path: '/', label: 'Dashboard', icon: 'fas fa-home' },
  { path: '/tasks', label: 'Tarefas', icon: 'fas fa-list-check' },
  { path: '/analytics', label: 'Análises', icon: 'fas fa-chart-line' },
  { path: '/settings', label: 'Configurações', icon: 'fas fa-cog' },
];

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  if (!user) return null;

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "sidebar glass-effect fixed left-0 top-0 h-screen z-50 flex flex-col transition-all duration-300",
          isCollapsed ? "sidebar-collapsed" : "sidebar-width",
          "md:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
        data-testid="sidebar"
      >
        {/* Header */}
        <div className="sidebar-header p-6 border-b border-border flex items-center justify-between">
          <div className="logo flex items-center gap-3">
            <i className="fas fa-tasks text-xl gradient-text"></i>
            {!isCollapsed && (
              <span className="text-xl font-bold text-foreground">TaskFlow Pro</span>
            )}
          </div>
          <button
            className="p-2 text-muted-foreground hover:text-foreground transition-colors hidden md:flex"
            onClick={() => setIsCollapsed(!isCollapsed)}
            data-testid="button-sidebar-toggle"
          >
            <i className="fas fa-bars"></i>
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav flex-1 py-6">
          <ul className="space-y-1">
            {navigationItems.map((item) => (
              <li key={item.path} className="nav-item">
                <Link 
                  href={item.path}
                  className={cn(
                    "nav-link flex items-center gap-4 px-6 py-4 text-muted-foreground hover:text-foreground hover:bg-glass transition-all relative",
                    location === item.path && "text-foreground bg-glass"
                  )}
                  data-testid={`link-nav-${item.label.toLowerCase()}`}
                >
                  {location === item.path && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-primary rounded-r"></div>
                  )}
                  <i className={`${item.icon} text-lg w-6 text-center`}></i>
                  {!isCollapsed && <span className="font-medium">{item.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Profile */}
        <div className="sidebar-footer p-6 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white">
              <i className="fas fa-user"></i>
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-foreground text-sm truncate">
                  {user.username.toUpperCase()}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {getUserDisplayName(user.userType)}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile menu button */}
      <button
        className="fixed top-6 left-6 z-50 md:hidden p-2 glass-effect rounded-lg text-muted-foreground hover:text-foreground transition-colors"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        data-testid="button-mobile-menu"
      >
        <i className="fas fa-bars"></i>
      </button>
    </>
  );
}
