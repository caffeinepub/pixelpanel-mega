import { useGetAllPlugins, useTogglePlugin, useDeletePlugin, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Loader2, Trash2, Puzzle } from 'lucide-react';
import { useState } from 'react';

export default function PluginsPage() {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { data: plugins = [], isLoading } = useGetAllPlugins();
  const { data: isAdmin } = useIsCallerAdmin();
  const togglePlugin = useTogglePlugin();
  const deletePlugin = useDeletePlugin();

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="glass-card p-6 rounded-lg space-y-4">
        <h1 className="text-3xl font-bold gradient-text">Plugins</h1>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          </div>
        ) : plugins.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No plugins installed</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plugins.map((plugin) => (
              <div key={plugin.id} className="glass-card p-4 rounded-lg space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Puzzle className="w-8 h-8 text-primary" />
                    <div>
                      <h3 className="font-semibold">{plugin.name}</h3>
                      <p className="text-sm text-muted-foreground">v{plugin.version}</p>
                    </div>
                  </div>
                  <Badge variant={plugin.enabled ? 'default' : 'secondary'}>
                    {plugin.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>

                {isAdmin && (
                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={plugin.enabled}
                        onCheckedChange={(checked) =>
                          togglePlugin.mutate({ pluginId: plugin.id, enabled: checked })
                        }
                      />
                      <span className="text-sm">Enable</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteConfirm(plugin.id)}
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

      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Plugin</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this plugin? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteConfirm) {
                  await deletePlugin.mutateAsync(deleteConfirm);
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
