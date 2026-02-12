import { useGetServerState, useStartServer, useStopServer, useRestartServer, useForceKillServer, useSetMaintenanceMode, useSaveWorld, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Play, Square, RotateCw, Skull, Wrench, Save, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ServerControlCards() {
  const { data: serverState } = useGetServerState();
  const { data: isAdmin } = useIsCallerAdmin();
  const startServer = useStartServer();
  const stopServer = useStopServer();
  const restartServer = useRestartServer();
  const forceKill = useForceKillServer();
  const setMaintenance = useSetMaintenanceMode();
  const saveWorld = useSaveWorld();

  const isRunning = serverState === 'running';
  const isOffline = serverState === 'offline';
  const isMaintenance = serverState === 'maintenance';
  const isTransitioning = serverState === 'starting' || serverState === 'stopping' || serverState === 'restarting';

  return (
    <div className="glass-card p-6 rounded-lg space-y-6">
      <h2 className="text-2xl font-bold">Server Control</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button
          size="lg"
          onClick={() => startServer.mutate()}
          disabled={!isAdmin || !isOffline || startServer.isPending || isTransitioning}
          className={cn(
            'h-20 text-lg font-semibold btn-press',
            isOffline && 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600'
          )}
        >
          {startServer.isPending ? (
            <Loader2 className="w-6 h-6 mr-2 animate-spin" />
          ) : (
            <Play className="w-6 h-6 mr-2" />
          )}
          START
        </Button>
        
        <Button
          size="lg"
          variant="destructive"
          onClick={() => stopServer.mutate()}
          disabled={!isAdmin || isOffline || stopServer.isPending || isTransitioning}
          className="h-20 text-lg font-semibold btn-press"
        >
          {stopServer.isPending ? (
            <Loader2 className="w-6 h-6 mr-2 animate-spin" />
          ) : (
            <Square className="w-6 h-6 mr-2" />
          )}
          STOP
        </Button>
        
        <Button
          size="lg"
          variant="outline"
          onClick={() => restartServer.mutate()}
          disabled={!isAdmin || isOffline || restartServer.isPending || isTransitioning}
          className="h-20 text-lg font-semibold btn-press"
        >
          {restartServer.isPending ? (
            <Loader2 className="w-6 h-6 mr-2 animate-spin" />
          ) : (
            <RotateCw className="w-6 h-6 mr-2" />
          )}
          RESTART
        </Button>
      </div>
      
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => forceKill.mutate()}
          disabled={!isAdmin || isOffline || forceKill.isPending}
          className="btn-press"
        >
          <Skull className="w-4 h-4 mr-2" />
          Force Kill
        </Button>
        
        <Button
          variant="outline"
          onClick={() => setMaintenance.mutate(!isMaintenance)}
          disabled={!isAdmin || setMaintenance.isPending}
          className="btn-press"
        >
          <Wrench className="w-4 h-4 mr-2" />
          {isMaintenance ? 'Exit Maintenance' : 'Maintenance Mode'}
        </Button>
        
        <Button
          variant="outline"
          onClick={() => saveWorld.mutate()}
          disabled={!isAdmin || !isRunning || saveWorld.isPending}
          className="btn-press"
        >
          <Save className="w-4 h-4 mr-2" />
          Save World
        </Button>
      </div>
    </div>
  );
}
