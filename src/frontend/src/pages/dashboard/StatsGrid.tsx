import { useGetServerStats, useGetAllPlayers } from '../../hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Zap, Cpu, HardDrive, Clock, AlertTriangle, TrendingUp, Database, Network, Activity } from 'lucide-react';

export function StatsGrid() {
  const { data: stats, isLoading: statsLoading } = useGetServerStats();
  const { data: players, isLoading: playersLoading } = useGetAllPlayers();

  const onlinePlayers = players?.filter(p => p.status === 'online') || [];

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  if (statsLoading || playersLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} className="h-32 skeleton-shimmer" />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      icon: Users,
      label: 'Online Players',
      value: onlinePlayers.length.toString(),
      detail: onlinePlayers.map(p => p.name).join(', ') || 'No players online',
      color: 'text-blue-500',
    },
    {
      icon: Zap,
      label: 'TPS',
      value: stats.tps.toFixed(1),
      detail: 'Target: 20.0',
      color: stats.tps >= 18 ? 'text-green-500' : stats.tps >= 15 ? 'text-yellow-500' : 'text-red-500',
    },
    {
      icon: Cpu,
      label: 'CPU Usage',
      value: `${stats.cpuPercent.toFixed(1)}%`,
      detail: 'System load',
      color: stats.cpuPercent < 70 ? 'text-green-500' : stats.cpuPercent < 90 ? 'text-yellow-500' : 'text-red-500',
    },
    {
      icon: Activity,
      label: 'Memory',
      value: formatBytes(Number(stats.memoryUsed)),
      detail: `/ ${formatBytes(Number(stats.memoryTotal))}`,
      color: 'text-purple-500',
    },
    {
      icon: HardDrive,
      label: 'Disk Usage',
      value: formatBytes(Number(stats.diskUsed)),
      detail: `/ ${formatBytes(Number(stats.diskTotal))}`,
      color: 'text-orange-500',
    },
    {
      icon: Clock,
      label: 'Uptime',
      value: formatUptime(Number(stats.uptime)),
      detail: 'Server running',
      color: 'text-cyan-500',
    },
    {
      icon: AlertTriangle,
      label: 'Crashes',
      value: stats.crashCount.toString(),
      detail: 'Total crashes',
      color: stats.crashCount > BigInt(0) ? 'text-red-500' : 'text-green-500',
    },
    {
      icon: TrendingUp,
      label: 'Peak Players',
      value: stats.peakPlayersToday.toString(),
      detail: `All-time: ${stats.peakPlayersAllTime}`,
      color: 'text-pink-500',
    },
    {
      icon: RotateCw,
      label: 'Restarts',
      value: stats.restartCount.toString(),
      detail: 'Total restarts',
      color: 'text-indigo-500',
    },
    {
      icon: Database,
      label: 'World Size',
      value: formatBytes(Number(stats.worldSize)),
      detail: 'Total world data',
      color: 'text-emerald-500',
    },
    {
      icon: Network,
      label: 'Network',
      value: formatBytes(Number(stats.networkTransferred)),
      detail: 'Data transferred',
      color: 'text-teal-500',
    },
    {
      icon: Activity,
      label: 'Connections',
      value: stats.activeConnections.toString(),
      detail: 'Active connections',
      color: 'text-violet-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {statCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className="glass-card p-4 rounded-lg space-y-2 hover:scale-105 transition-transform">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <Icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="text-xs text-muted-foreground truncate">{card.detail}</div>
          </div>
        );
      })}
    </div>
  );
}

function RotateCw({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
}
