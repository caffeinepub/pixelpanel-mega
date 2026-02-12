import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Bell, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { useGetServerState } from '../../hooks/useQueries';
import { cn } from '@/lib/utils';

export function DashboardHeader() {
  const { data: profile } = useGetCallerUserProfile();
  const { data: serverState } = useGetServerState();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const getStatusColor = () => {
    if (!serverState) return 'bg-muted';
    switch (serverState) {
      case 'running': return 'bg-green-500';
      case 'starting': return 'bg-yellow-500';
      case 'stopping': return 'bg-orange-500';
      case 'crashed': return 'bg-red-500';
      case 'maintenance': return 'bg-blue-500';
      default: return 'bg-muted';
    }
  };

  return (
    <div 
      className="relative h-48 bg-cover bg-center border-b border-border/50"
      style={{ backgroundImage: 'url(/assets/generated/dashboard-banner.dim_1600x500.png)' }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 to-background" />
      
      <div className="relative container mx-auto px-4 h-full flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <h1 className="text-4xl font-bold gradient-text">PixelPanel MEGA</h1>
            <div className="flex items-center space-x-2">
              <div className={cn('w-3 h-3 rounded-full pulse-dot', getStatusColor())} />
              <span className="text-sm text-muted-foreground capitalize">
                {serverState || 'Unknown'}
              </span>
            </div>
          </div>
          {profile && (
            <p className="text-muted-foreground">Welcome back, {profile.name}</p>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" className="btn-press">
            <Bell className="w-5 h-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="btn-press"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
          
          <Button variant="outline" onClick={handleLogout} className="btn-press">
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
