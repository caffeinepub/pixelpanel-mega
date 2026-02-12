import { useState } from 'react';
import { useGetAllWorlds, useGetWorldSettings, useUpdateWorldSettings, useDeleteWorld, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Loader2, Trash2, Clock, Cloud, Zap } from 'lucide-react';
import type { World, WorldSettings } from '../../backend';

export default function WorldsFilesPage() {
  const [selectedWorld, setSelectedWorld] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { data: worlds = [], isLoading } = useGetAllWorlds();
  const { data: isAdmin } = useIsCallerAdmin();
  const deleteWorld = useDeleteWorld();

  const activeWorld = worlds.find(w => w.isActive);

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="glass-card p-6 rounded-lg space-y-4">
        <h1 className="text-3xl font-bold gradient-text">Worlds & Files</h1>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          </div>
        ) : worlds.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No worlds found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {worlds.map((world) => (
              <div
                key={world.name}
                className={`glass-card p-4 rounded-lg space-y-3 hover:scale-105 transition-transform ${
                  world.isActive ? 'border-2 border-primary' : ''
                }`}
              >
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  <img
                    src="/assets/generated/world-placeholder.dim_800x450.png"
                    alt={world.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{world.name}</h3>
                    {world.isActive && <Badge>Active</Badge>}
                  </div>

                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Size: {(Number(world.sizeBytes) / (1024 * 1024)).toFixed(2)} MB</p>
                    <p>Modified: {new Date(Number(world.lastModified) / 1000000).toLocaleDateString()}</p>
                  </div>

                  {isAdmin && (
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedWorld(world.name)}
                        className="flex-1"
                      >
                        Settings
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteConfirm(world.name)}
                        disabled={world.isActive}
                        className="flex-1"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedWorld && (
        <WorldSettingsPanel worldName={selectedWorld} onClose={() => setSelectedWorld(null)} />
      )}

      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete World</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteConfirm}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteConfirm) {
                  await deleteWorld.mutateAsync(deleteConfirm);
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

function WorldSettingsPanel({ worldName, onClose }: { worldName: string; onClose: () => void }) {
  const { data: settings, isLoading } = useGetWorldSettings(worldName);
  const { data: isAdmin } = useIsCallerAdmin();
  const updateSettings = useUpdateWorldSettings();

  const [time, setTime] = useState('0');
  const [weather, setWeather] = useState('clear');
  const [difficulty, setDifficulty] = useState('normal');
  const [gameRules, setGameRules] = useState<Record<string, boolean>>({});

  useState(() => {
    if (settings) {
      setTime(settings.time.toString());
      setWeather(settings.weather);
      setDifficulty(settings.difficulty);
      setGameRules(Object.fromEntries(settings.gameRules));
    }
  });

  const handleSave = async () => {
    const newSettings: WorldSettings = {
      time: BigInt(time),
      weather,
      difficulty,
      gameRules: Object.entries(gameRules),
    };
    await updateSettings.mutateAsync({ worldName, settings: newSettings });
    onClose();
  };

  if (isLoading) {
    return (
      <div className="glass-card p-6 rounded-lg">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
      </div>
    );
  }

  return (
    <div className="glass-card p-6 rounded-lg space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">World Settings: {worldName}</h2>
        <Button variant="outline" onClick={onClose}>Close</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Time</Label>
          <Select value={time} onValueChange={setTime} disabled={!isAdmin}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Day</SelectItem>
              <SelectItem value="6000">Noon</SelectItem>
              <SelectItem value="13000">Night</SelectItem>
              <SelectItem value="18000">Midnight</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Weather</Label>
          <Select value={weather} onValueChange={setWeather} disabled={!isAdmin}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="clear">Clear</SelectItem>
              <SelectItem value="rain">Rain</SelectItem>
              <SelectItem value="thunder">Thunder</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Difficulty</Label>
          <Select value={difficulty} onValueChange={setDifficulty} disabled={!isAdmin}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="peaceful">Peaceful</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold">Game Rules</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['doDaylightCycle', 'doWeatherCycle', 'keepInventory', 'mobGriefing', 'pvp', 'doImmediateRespawn'].map((rule) => (
            <div key={rule} className="flex items-center justify-between glass-card p-3 rounded-lg">
              <Label htmlFor={rule} className="cursor-pointer">{rule}</Label>
              <Switch
                id={rule}
                checked={gameRules[rule] || false}
                onCheckedChange={(checked) => setGameRules({ ...gameRules, [rule]: checked })}
                disabled={!isAdmin}
              />
            </div>
          ))}
        </div>
      </div>

      {isAdmin && (
        <Button onClick={handleSave} disabled={updateSettings.isPending} className="w-full">
          {updateSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Save Settings
        </Button>
      )}
    </div>
  );
}
