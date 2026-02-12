import { useState } from 'react';
import { useGetMotd, useUpdateMotd, useClearCache, useExportSettings, useImportSettings, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Download, Upload, Trash2 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { data: isAdmin } = useIsCallerAdmin();
  const { data: motd = '', isLoading: motdLoading } = useGetMotd();
  const updateMotd = useUpdateMotd();
  const clearCache = useClearCache();
  const exportSettings = useExportSettings();
  const importSettings = useImportSettings();

  const [motdValue, setMotdValue] = useState(motd);

  const handleExport = async () => {
    const result = await exportSettings.mutateAsync();
    const blob = new Blob([result], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pixelpanel-settings-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        await importSettings.mutateAsync(text);
      } catch (error) {
        toast.error('Failed to import settings');
      }
    };
    input.click();
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="glass-card p-6 rounded-lg">
        <h1 className="text-3xl font-bold gradient-text mb-6">Settings</h1>

        <Tabs defaultValue="app">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="app">App Settings</TabsTrigger>
            {isAdmin && <TabsTrigger value="server">Server Settings</TabsTrigger>}
          </TabsList>

          <TabsContent value="app" className="space-y-6 mt-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Theme</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Cache Management</Label>
                <Button
                  variant="outline"
                  onClick={() => clearCache.mutate()}
                  disabled={clearCache.isPending}
                >
                  {clearCache.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
                  Clear Cache
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Settings Backup</Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleExport}
                    disabled={exportSettings.isPending}
                  >
                    {exportSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Download className="w-4 h-4 mr-2" />}
                    Export Settings
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleImport}
                    disabled={importSettings.isPending}
                  >
                    {importSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                    Import Settings
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {isAdmin && (
            <TabsContent value="server" className="space-y-6 mt-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Message of the Day (MOTD)</Label>
                  <Textarea
                    value={motdValue}
                    onChange={(e) => setMotdValue(e.target.value)}
                    placeholder="Enter server MOTD"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    Supports color codes: &a (green), &b (aqua), &c (red), etc.
                  </p>
                  <Button
                    onClick={() => updateMotd.mutate(motdValue)}
                    disabled={updateMotd.isPending}
                  >
                    {updateMotd.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save MOTD
                  </Button>
                </div>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
