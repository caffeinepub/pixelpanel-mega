import { useGetServerStats } from '../../hooks/useQueries';
import { useEffect, useRef, useState } from 'react';

interface DataPoint {
  timestamp: number;
  value: number;
}

export function PerformanceCharts() {
  const { data: stats } = useGetServerStats();
  const [tpsHistory, setTpsHistory] = useState<DataPoint[]>([]);
  const [memoryHistory, setMemoryHistory] = useState<DataPoint[]>([]);
  const [cpuHistory, setCpuHistory] = useState<DataPoint[]>([]);
  const [playerHistory, setPlayerHistory] = useState<DataPoint[]>([]);

  useEffect(() => {
    if (!stats) return;

    const now = Date.now();
    const maxPoints = 60;

    setTpsHistory(prev => [...prev, { timestamp: now, value: stats.tps }].slice(-maxPoints));
    setMemoryHistory(prev => [...prev, { timestamp: now, value: Number(stats.memoryUsed) / Number(stats.memoryTotal) * 100 }].slice(-maxPoints));
    setCpuHistory(prev => [...prev, { timestamp: now, value: stats.cpuPercent }].slice(-maxPoints));
    setPlayerHistory(prev => [...prev, { timestamp: now, value: Number(stats.onlinePlayers) }].slice(-maxPoints));
  }, [stats]);

  return (
    <div className="glass-card p-6 rounded-lg space-y-6">
      <h2 className="text-2xl font-bold">Performance Charts</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="TPS History" data={tpsHistory} color="#22c55e" maxValue={20} />
        <ChartCard title="Memory Usage %" data={memoryHistory} color="#a855f7" maxValue={100} />
        <ChartCard title="CPU Usage %" data={cpuHistory} color="#f97316" maxValue={100} />
        <ChartCard title="Player Count" data={playerHistory} color="#ec4899" maxValue={20} type="bar" />
      </div>
    </div>
  );
}

function ChartCard({ 
  title, 
  data, 
  color, 
  maxValue,
  type = 'line' 
}: { 
  title: string; 
  data: DataPoint[]; 
  color: string; 
  maxValue: number;
  type?: 'line' | 'bar';
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;

    ctx.clearRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding + (height - 2 * padding) * i / 4;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw data
    if (type === 'line') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      data.forEach((point, index) => {
        const x = padding + (width - 2 * padding) * index / (data.length - 1 || 1);
        const y = height - padding - (height - 2 * padding) * (point.value / maxValue);
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      // Fill area
      ctx.lineTo(width - padding, height - padding);
      ctx.lineTo(padding, height - padding);
      ctx.closePath();
      ctx.fillStyle = color + '20';
      ctx.fill();
    } else {
      // Bar chart
      const barWidth = (width - 2 * padding) / data.length * 0.8;
      ctx.fillStyle = color;

      data.forEach((point, index) => {
        const x = padding + (width - 2 * padding) * index / data.length;
        const barHeight = (height - 2 * padding) * (point.value / maxValue);
        const y = height - padding - barHeight;
        
        ctx.fillRect(x, y, barWidth, barHeight);
      });
    }

    // Draw labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const value = maxValue * (4 - i) / 4;
      const y = padding + (height - 2 * padding) * i / 4;
      ctx.fillText(value.toFixed(0), padding - 10, y + 4);
    }
  }, [data, color, maxValue, type]);

  return (
    <div className="glass-card p-4 rounded-lg space-y-2">
      <h3 className="text-sm font-semibold text-muted-foreground">{title}</h3>
      <canvas 
        ref={canvasRef} 
        width={600} 
        height={300} 
        className="w-full h-auto"
      />
    </div>
  );
}
