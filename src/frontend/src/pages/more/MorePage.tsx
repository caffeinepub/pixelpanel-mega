import { useNavigate } from '@tanstack/react-router';
import { Puzzle, Archive, Clock, FileText, Flag, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MorePage() {
  const navigate = useNavigate();

  const sections = [
    { icon: Puzzle, label: 'Plugins', path: '/more/plugins', description: 'Manage server plugins' },
    { icon: Archive, label: 'Backups', path: '/more/backups', description: 'Create and restore backups' },
    { icon: Clock, label: 'Scheduled Tasks', path: '/more/tasks', description: 'Automate server tasks' },
    { icon: FileText, label: 'Rules & Announcements', path: '/more/rules', description: 'Server rules and news' },
    { icon: Flag, label: 'Reports', path: '/more/reports', description: 'Player reports and moderation' },
    { icon: Settings, label: 'Settings', path: '/settings', description: 'Server and app settings' },
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="glass-card p-6 rounded-lg space-y-6">
        <h1 className="text-3xl font-bold gradient-text">More</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.path}
                onClick={() => navigate({ to: section.path })}
                className="glass-card p-6 rounded-lg text-left space-y-3 hover:scale-105 transition-transform btn-press"
              >
                <Icon className="w-8 h-8 text-primary" />
                <h3 className="text-xl font-semibold">{section.label}</h3>
                <p className="text-sm text-muted-foreground">{section.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
