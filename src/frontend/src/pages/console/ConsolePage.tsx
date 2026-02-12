import { useState, useEffect, useRef } from 'react';
import { useGetConsoleLog, useExecuteCommand, useGetCommandHistory, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Download, Copy, Trash2, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { LogEntry, LogType } from '../../backend';

export default function ConsolePage() {
  const [autoScroll, setAutoScroll] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | LogType>('all');
  const [command, setCommand] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { data: logs = [] } = useGetConsoleLog(0, 1000);
  const { data: history = [] } = useGetCommandHistory(50);
  const { data: isAdmin } = useIsCallerAdmin();
  const executeCommand = useExecuteCommand();

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const filteredLogs = logs.filter(log => {
    if (filterType !== 'all' && log.logType !== filterType) return false;
    if (searchTerm && !log.message.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleExecuteCommand = async () => {
    if (!command.trim()) return;
    await executeCommand.mutateAsync(command);
    setCommand('');
  };

  const handleExport = () => {
    const text = filteredLogs.map(log => `[${new Date(Number(log.timestamp) / 1000000).toLocaleString()}] ${log.message}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `console-log-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Console log exported');
  };

  const handleCopy = () => {
    const text = filteredLogs.map(log => log.message).join('\n');
    navigator.clipboard.writeText(text);
    toast.success('Console log copied to clipboard');
  };

  const getLogColor = (type: LogType) => {
    switch (type) {
      case 'error': return 'text-red-500';
      case 'warning': return 'text-yellow-500';
      case 'info': return 'text-blue-500';
      case 'chat': return 'text-white';
      default: return 'text-muted-foreground';
    }
  };

  const quickCommands = ['say', 'kick', 'ban', 'op', 'deop', 'whitelist', 'save-all', 'stop'];

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="glass-card p-6 rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold gradient-text">Console</h1>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={(v) => setFilterType(v as any)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Logs</SelectItem>
              <SelectItem value="error">Errors</SelectItem>
              <SelectItem value="warning">Warnings</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="chat">Chat</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div 
          ref={scrollRef}
          onClick={() => setAutoScroll(!autoScroll)}
          className="glass-card p-4 rounded-lg h-96 overflow-y-auto font-mono-terminal text-sm custom-scrollbar cursor-pointer"
        >
          {filteredLogs.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No logs to display</p>
          ) : (
            filteredLogs.map((log) => (
              <div key={Number(log.id)} className={cn('py-1', getLogColor(log.logType))}>
                <span className="text-muted-foreground mr-2">
                  [{new Date(Number(log.timestamp) / 1000000).toLocaleTimeString()}]
                </span>
                {log.message}
              </div>
            ))
          )}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          {autoScroll ? 'Auto-scroll enabled. Click to pause.' : 'Auto-scroll paused. Click to resume.'}
        </p>

        {isAdmin && (
          <>
            <div className="flex gap-2">
              <Input
                placeholder="Enter command..."
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleExecuteCommand()}
                className="flex-1"
              />
              <Button onClick={handleExecuteCommand} disabled={!command.trim() || executeCommand.isPending}>
                <Send className="w-4 h-4 mr-2" />
                Send
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {quickCommands.map((cmd) => (
                <Button
                  key={cmd}
                  variant="outline"
                  size="sm"
                  onClick={() => setCommand(cmd + ' ')}
                >
                  {cmd}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
