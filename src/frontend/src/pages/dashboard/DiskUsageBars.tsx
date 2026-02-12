import { useGetServerStats } from '../../hooks/useQueries';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export function DiskUsageBars() {
  const { data: stats } = useGetServerStats();

  if (!stats) return null;

  const folders = [
    { name: 'Worlds', used: 45, total: 100 },
    { name: 'Backups', used: 78, total: 100 },
    { name: 'Plugins', used: 23, total: 100 },
    { name: 'Logs', used: 12, total: 100 },
    { name: 'Cache', used: 56, total: 100 },
  ];

  const getColor = (percentage: number) => {
    if (percentage < 50) return 'bg-green-500';
    if (percentage < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="glass-card p-6 rounded-lg space-y-6">
      <h2 className="text-2xl font-bold">Disk Usage by Folder</h2>
      
      <div className="space-y-4">
        {folders.map((folder) => {
          const percentage = (folder.used / folder.total) * 100;
          
          return (
            <div key={folder.name} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{folder.name}</span>
                <span className="text-muted-foreground">
                  {folder.used} MB / {folder.total} MB ({percentage.toFixed(0)}%)
                </span>
              </div>
              <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  className={cn('h-full transition-all duration-500', getColor(percentage))}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
