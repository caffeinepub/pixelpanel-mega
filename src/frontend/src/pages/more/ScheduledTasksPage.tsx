import { useState } from 'react';
import { useGetAllScheduledTasks, useCreateScheduledTask, useUpdateScheduledTask, useDeleteScheduledTask, useToggleScheduledTask, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Loader2, Clock, Plus, Trash2 } from 'lucide-react';
import { TaskType } from '../../backend';
import type { ScheduledTask } from '../../backend';

export default function ScheduledTasksPage() {
  const [editDialog, setEditDialog] = useState<ScheduledTask | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const { data: tasks = [], isLoading } = useGetAllScheduledTasks();
  const { data: isAdmin } = useIsCallerAdmin();
  const createTask = useCreateScheduledTask();
  const updateTask = useUpdateScheduledTask();
  const deleteTask = useDeleteScheduledTask();
  const toggleTask = useToggleScheduledTask();

  const handleOpenCreate = () => {
    setEditDialog({
      id: '',
      name: '',
      taskType: TaskType.backup,
      schedule: 'Every 1 hour',
      enabled: true,
      lastRun: undefined,
      nextRun: undefined,
      command: undefined,
    });
    setIsCreating(true);
  };

  const handleSave = async () => {
    if (!editDialog) return;

    if (isCreating) {
      await createTask.mutateAsync(editDialog);
    } else {
      await updateTask.mutateAsync({ taskId: editDialog.id, task: editDialog });
    }

    setEditDialog(null);
    setIsCreating(false);
  };

  const getTaskTypeLabel = (type: TaskType) => {
    switch (type) {
      case TaskType.restart: return 'restart';
      case TaskType.backup: return 'backup';
      case TaskType.stop: return 'stop';
      case TaskType.save: return 'save';
      case TaskType.broadcast: return 'broadcast';
      case TaskType.command: return 'command';
      default: return 'unknown';
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="glass-card p-6 rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold gradient-text">Scheduled Tasks</h1>
          {isAdmin && (
            <Button onClick={handleOpenCreate}>
              <Plus className="w-4 h-4 mr-2" />
              Create Task
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          </div>
        ) : tasks.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No scheduled tasks</p>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className="glass-card p-4 rounded-lg flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Clock className="w-8 h-8 text-primary" />
                  <div>
                    <h3 className="font-semibold">{task.name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Badge>{getTaskTypeLabel(task.taskType)}</Badge>
                      <span>{task.schedule}</span>
                      {task.lastRun && (
                        <>
                          <span>•</span>
                          <span>Last: {new Date(Number(task.lastRun) / 1000000).toLocaleString()}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={task.enabled}
                      onCheckedChange={(checked) =>
                        toggleTask.mutate({ taskId: task.id, enabled: checked })
                      }
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditDialog(task);
                        setIsCreating(false);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteTask.mutate(task.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit/Create Dialog */}
      <Dialog open={!!editDialog} onOpenChange={() => setEditDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isCreating ? 'Create Task' : 'Edit Task'}</DialogTitle>
            <DialogDescription>Configure scheduled task settings</DialogDescription>
          </DialogHeader>
          {editDialog && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Task Name</Label>
                <Input
                  value={editDialog.name}
                  onChange={(e) => setEditDialog({ ...editDialog, name: e.target.value })}
                  placeholder="Enter task name"
                />
              </div>
              <div className="space-y-2">
                <Label>Task Type</Label>
                <Select
                  value={editDialog.taskType}
                  onValueChange={(v) => setEditDialog({ ...editDialog, taskType: v as TaskType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TaskType.restart}>Restart Server</SelectItem>
                    <SelectItem value={TaskType.backup}>Create Backup</SelectItem>
                    <SelectItem value={TaskType.stop}>Stop Server</SelectItem>
                    <SelectItem value={TaskType.save}>Save World</SelectItem>
                    <SelectItem value={TaskType.broadcast}>Broadcast Message</SelectItem>
                    <SelectItem value={TaskType.command}>Execute Command</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Schedule</Label>
                <Input
                  value={editDialog.schedule}
                  onChange={(e) => setEditDialog({ ...editDialog, schedule: e.target.value })}
                  placeholder="e.g., Every 1 hour"
                />
              </div>
              {editDialog.taskType === TaskType.command && (
                <div className="space-y-2">
                  <Label>Command</Label>
                  <Input
                    value={editDialog.command || ''}
                    onChange={(e) => setEditDialog({ ...editDialog, command: e.target.value })}
                    placeholder="Enter command"
                  />
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={!editDialog?.name.trim() || createTask.isPending || updateTask.isPending}
            >
              {(createTask.isPending || updateTask.isPending) ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {isCreating ? 'Create' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
