import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Home, Terminal, Users, FolderOpen, Grid3x3 } from 'lucide-react';
import { cn } from '@/lib/utils';

const tabs = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/console', label: 'Console', icon: Terminal },
  { path: '/players', label: 'Players', icon: Users },
  { path: '/worlds', label: 'Worlds', icon: FolderOpen },
  { path: '/more', label: 'More', icon: Grid3x3 },
];

export function BottomTabs() {
  const navigate = useNavigate();
  const router = useRouterState();
  const currentPath = router.location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-card border-t border-border/50 z-50">
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPath === tab.path;
          
          return (
            <button
              key={tab.path}
              onClick={() => navigate({ to: tab.path })}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full transition-colors btn-press',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className={cn('w-5 h-5', isActive && 'neon-glow')} />
              <span className="text-xs mt-1">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
