import { DashboardHeader } from './DashboardHeader';
import { ServerControlCards } from './ServerControlCards';
import { StatsGrid } from './StatsGrid';
import { PerformanceCharts } from './PerformanceCharts';
import { DiskUsageBars } from './DiskUsageBars';

export default function DashboardPage() {
  return (
    <div className="min-h-screen">
      <DashboardHeader />
      
      <div className="container mx-auto px-4 py-6 space-y-6">
        <ServerControlCards />
        <StatsGrid />
        <PerformanceCharts />
        <DiskUsageBars />
      </div>
    </div>
  );
}
