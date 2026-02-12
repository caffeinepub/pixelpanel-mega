import { useState } from 'react';
import { useGetAllBackups, useCreateBackup, useRestoreBackup, useDeleteBackup, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Loader2, Archive, Trash2, RotateCcw, Plus } from 'lucide-react';
import { BackupType } from '../../backend';

export default function BackupsPage() {
  const [createDialog, setCreateDialog] = useState(false);
  const [restoreConfirm, setRestoreConfirm] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [backupName, setBackupName] = useState('');
  const [backupType, setBackupType] = useState<BackupType>(BackupType.manual);

  const { data: backups = [], isLoading } = useGetAllBackups();
  const { data: isAdmin } = useIsCallerAdmin();
  const createBackup = useCreateBackup();
  const restoreBackup = useRestoreBackup();
  const deleteBackup = useDeleteBackup();

  const handleCreate = async () => {
    await createBackup.mutateAsync({ name: backupName, backupType, excludePatterns: [] });
    setCreateDialog(false);
    setBackupName('');
  };

  const getBackupColor = (type: BackupType) => {
    switch (type) {
      case BackupType.manual: return 'bg-blue-500';
      case BackupType.auto: return 'bg-green-500';
      case BackupType.scheduled: return 'bg-purple-500';
      default: return 'bg-muted';
    }
  };

  const getBackupLabel = (type: BackupType) => {
    switch (type) {
      case BackupType.manual: return 'manual';
      case BackupType.auto: return 'auto';
      case BackupType.scheduled: return 'scheduled';
      default: return 'unknown';
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="glass-card p-6 rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold gradient-text">Backups</h1>
          {isAdmin && (
            <Button onClick={() => setCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Backup
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          </div>
        ) : backups.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No backups found</p>
        ) : (
          <div className="space-y-3">
            {backups.map((backup) => (
              <div key={backup.id} className="glass-card p-4 rounded-lg flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Archive className="w-8 h-8 text-primary" />
                  <div>
                    <h3 className="font-semibold">{backup.name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Badge className={getBackupColor(backup.backupType)}>
                        {getBackupLabel(backup.backupType)}
                      </Badge>
                      <span>{(Number(backup.sizeBytes) / (1024 * 1024)).toFixed(2)} MB</span>
                      <span>•</span>
                      <span>{new Date(Number(backup.timestamp) / 1000000).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRestoreConfirm(backup.id)}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteConfirm(backup.id)}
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

      {/* Create Backup Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Backup</DialogTitle>
            <DialogDescription>Create a new server backup</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Backup Name</Label>
              <Input
                placeholder="Enter backup name"
                value={backupName}
                onChange={(e) => setBackupName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Backup Type</Label>
              <Select value={backupType} onValueChange={(v) => setBackupType(v as BackupType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={BackupType.manual}>Manual</SelectItem>
                  <SelectItem value={BackupType.auto}>Auto</SelectItem>
                  <SelectItem value={BackupType.scheduled}>Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!backupName.trim() || createBackup.isPending}>
              {createBackup.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Confirmation */}
      <AlertDialog open={!!restoreConfirm} onOpenChange={() => setRestoreConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Backup</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to restore this backup? This will overwrite current server data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (restoreConfirm) {
                  await restoreBackup.mutateAsync(restoreConfirm);
                  setRestoreConfirm(null);
                }
              }}
            >
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Backup</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this backup? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteConfirm) {
                  await deleteBackup.mutateAsync(deleteConfirm);
                  setDeleteConfirm(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
