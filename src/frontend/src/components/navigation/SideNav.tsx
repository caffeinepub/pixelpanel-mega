import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Home, Terminal, Users, FolderOpen, Grid3x3, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/console', label: 'Console', icon: Terminal },
  { path: '/players', label: 'Players', icon: Users },
  { path: '/worlds', label: 'Worlds', icon: FolderOpen },
  { path: '/more', label: 'More', icon: Grid3x3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function SideNav() {
  const navigate = useNavigate();
  const router = useRouterState();
  const currentPath = router.location.pathname;

  return (
    <aside className="w-64 glass-card border-r border-border/50 h-screen flex flex-col">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center space-x-3">
          <img 
            src="/assets/generated/pixelpanel-mega-logo.dim_1024x1024.png" 
            alt="PixelPanel MEGA" 
            className="w-10 h-10 rounded-lg neon-glow"
          />
          <h1 className="text-xl font-bold gradient-text">PixelPanel</h1>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path || (item.path !== '/' && currentPath.startsWith(item.path));
          
          return (
            <button
              key={item.path}
              onClick={() => navigate({ to: item.path })}
              className={cn(
                'flex items-center space-x-3 w-full px-4 py-3 rounded-lg transition-all btn-press',
                isActive 
                  ? 'bg-primary/20 text-primary border border-primary/30' 
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon className={cn('w-5 h-5', isActive && 'neon-glow')} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-border/50 text-xs text-center text-muted-foreground">
        <p>© {new Date().getFullYear()}</p>
        <p className="mt-1">
          Built with ❤️ using{' '}
          <a 
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </aside>
  );
}
