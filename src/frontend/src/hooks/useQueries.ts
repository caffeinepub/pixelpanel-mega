import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';
import type { 
  ServerState, 
  Player, 
  World, 
  WorldSettings, 
  Plugin, 
  Backup, 
  BackupType,
  ScheduledTask,
  Rule,
  Announcement,
  Report,
  ReportStatus,
  ServerProperty,
  LogEntry,
  UserProfile,
  UserRole
} from '../backend';

// ============================================================================
// AUTH & PROFILE
// ============================================================================

export function useAuthenticate() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['authenticate'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.authenticate();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['callerUserRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ============================================================================
// SERVER STATE & CONTROL
// ============================================================================

export function useGetServerState() {
  const { actor, isFetching } = useActor();

  return useQuery<ServerState>({
    queryKey: ['serverState'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getServerState();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useGetServerStats() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['serverStats'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getServerStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000, // Poll every 10 seconds
  });
}

export function useStartServer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.startServer();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serverState'] });
      toast.success('Server started successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to start server: ${error.message}`);
    },
  });
}

export function useStopServer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.stopServer();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serverState'] });
      toast.success('Server stopped successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to stop server: ${error.message}`);
    },
  });
}

export function useRestartServer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.restartServer();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serverState'] });
      queryClient.invalidateQueries({ queryKey: ['serverStats'] });
      toast.success('Server restarted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to restart server: ${error.message}`);
    },
  });
}

export function useForceKillServer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.forceKillServer();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serverState'] });
      queryClient.invalidateQueries({ queryKey: ['serverStats'] });
      toast.warning('Server force killed');
    },
    onError: (error: Error) => {
      toast.error(`Failed to kill server: ${error.message}`);
    },
  });
}

export function useSetMaintenanceMode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (enabled: boolean) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setMaintenanceMode(enabled);
    },
    onSuccess: (_, enabled) => {
      queryClient.invalidateQueries({ queryKey: ['serverState'] });
      toast.success(`Maintenance mode ${enabled ? 'enabled' : 'disabled'}`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to set maintenance mode: ${error.message}`);
    },
  });
}

export function useSaveWorld() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveWorld();
    },
    onSuccess: () => {
      toast.success('World saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save world: ${error.message}`);
    },
  });
}

// ============================================================================
// CONSOLE & LOGS
// ============================================================================

export function useGetConsoleLog(fromId: number, count: number) {
  const { actor, isFetching } = useActor();

  return useQuery<LogEntry[]>({
    queryKey: ['consoleLog', fromId, count],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConsoleLog(BigInt(fromId), BigInt(count));
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000, // Poll every 2 seconds
  });
}

export function useExecuteCommand() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (command: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.executeCommand(command);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consoleLog'] });
      queryClient.invalidateQueries({ queryKey: ['commandHistory'] });
    },
    onError: (error: Error) => {
      toast.error(`Command failed: ${error.message}`);
    },
  });
}

export function useGetCommandHistory(count: number) {
  const { actor, isFetching } = useActor();

  return useQuery<string[]>({
    queryKey: ['commandHistory', count],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCommandHistory(BigInt(count));
    },
    enabled: !!actor && !isFetching,
  });
}

// ============================================================================
// PLAYERS
// ============================================================================

export function useGetAllPlayers() {
  const { actor, isFetching } = useActor();

  return useQuery<Player[]>({
    queryKey: ['players'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPlayers();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useKickPlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ playerId, reason }: { playerId: string; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.kickPlayer(playerId, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast.success('Player kicked');
    },
    onError: (error: Error) => {
      toast.error(`Failed to kick player: ${error.message}`);
    },
  });
}

export function useBanPlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ playerId, reason }: { playerId: string; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.banPlayer(playerId, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast.success('Player banned');
    },
    onError: (error: Error) => {
      toast.error(`Failed to ban player: ${error.message}`);
    },
  });
}

export function useMessagePlayer() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ playerId, message }: { playerId: string; message: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.messagePlayer(playerId, message);
    },
    onSuccess: () => {
      toast.success('Message sent');
    },
    onError: (error: Error) => {
      toast.error(`Failed to send message: ${error.message}`);
    },
  });
}

// ============================================================================
// WORLDS
// ============================================================================

export function useGetAllWorlds() {
  const { actor, isFetching } = useActor();

  return useQuery<World[]>({
    queryKey: ['worlds'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorlds();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetWorldSettings(worldName: string) {
  const { actor, isFetching } = useActor();

  return useQuery<WorldSettings | null>({
    queryKey: ['worldSettings', worldName],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getWorldSettings(worldName);
    },
    enabled: !!actor && !isFetching && !!worldName,
  });
}

export function useUpdateWorldSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ worldName, settings }: { worldName: string; settings: WorldSettings }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateWorldSettings(worldName, settings);
    },
    onSuccess: (_, { worldName }) => {
      queryClient.invalidateQueries({ queryKey: ['worldSettings', worldName] });
      toast.success('World settings updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update world settings: ${error.message}`);
    },
  });
}

export function useDeleteWorld() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (worldName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteWorld(worldName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worlds'] });
      toast.success('World deleted');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete world: ${error.message}`);
    },
  });
}

// ============================================================================
// PLUGINS
// ============================================================================

export function useGetAllPlugins() {
  const { actor, isFetching } = useActor();

  return useQuery<Plugin[]>({
    queryKey: ['plugins'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPlugins();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTogglePlugin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ pluginId, enabled }: { pluginId: string; enabled: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.togglePlugin(pluginId, enabled);
    },
    onSuccess: (_, { enabled }) => {
      queryClient.invalidateQueries({ queryKey: ['plugins'] });
      toast.success(`Plugin ${enabled ? 'enabled' : 'disabled'}`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to toggle plugin: ${error.message}`);
    },
  });
}

export function useDeletePlugin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pluginId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deletePlugin(pluginId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plugins'] });
      toast.success('Plugin deleted');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete plugin: ${error.message}`);
    },
  });
}

// ============================================================================
// BACKUPS
// ============================================================================

export function useGetAllBackups() {
  const { actor, isFetching } = useActor();

  return useQuery<Backup[]>({
    queryKey: ['backups'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBackups();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateBackup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, backupType, excludePatterns }: { name: string; backupType: BackupType; excludePatterns: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createBackup(name, backupType, excludePatterns);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['backups'] });
      toast.success('Backup created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create backup: ${error.message}`);
    },
  });
}

export function useRestoreBackup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (backupId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.restoreBackup(backupId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worlds'] });
      toast.success('Backup restored successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to restore backup: ${error.message}`);
    },
  });
}

export function useDeleteBackup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (backupId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteBackup(backupId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['backups'] });
      toast.success('Backup deleted');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete backup: ${error.message}`);
    },
  });
}

// ============================================================================
// SCHEDULED TASKS
// ============================================================================

export function useGetAllScheduledTasks() {
  const { actor, isFetching } = useActor();

  return useQuery<ScheduledTask[]>({
    queryKey: ['scheduledTasks'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllScheduledTasks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateScheduledTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (task: ScheduledTask) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createScheduledTask(task);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduledTasks'] });
      toast.success('Task created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create task: ${error.message}`);
    },
  });
}

export function useUpdateScheduledTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, task }: { taskId: string; task: ScheduledTask }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateScheduledTask(taskId, task);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduledTasks'] });
      toast.success('Task updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update task: ${error.message}`);
    },
  });
}

export function useDeleteScheduledTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteScheduledTask(taskId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduledTasks'] });
      toast.success('Task deleted');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete task: ${error.message}`);
    },
  });
}

export function useToggleScheduledTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, enabled }: { taskId: string; enabled: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.toggleScheduledTask(taskId, enabled);
    },
    onSuccess: (_, { enabled }) => {
      queryClient.invalidateQueries({ queryKey: ['scheduledTasks'] });
      toast.success(`Task ${enabled ? 'enabled' : 'disabled'}`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to toggle task: ${error.message}`);
    },
  });
}

// ============================================================================
// RULES & ANNOUNCEMENTS
// ============================================================================

export function useGetAllRules() {
  const { actor, isFetching } = useActor();

  return useQuery<Rule[]>({
    queryKey: ['rules'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRules();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateRule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rule: Rule) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createRule(rule);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rules'] });
      toast.success('Rule created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create rule: ${error.message}`);
    },
  });
}

export function useUpdateRule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ruleId, rule }: { ruleId: string; rule: Rule }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateRule(ruleId, rule);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rules'] });
      toast.success('Rule updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update rule: ${error.message}`);
    },
  });
}

export function useDeleteRule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ruleId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteRule(ruleId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rules'] });
      toast.success('Rule deleted');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete rule: ${error.message}`);
    },
  });
}

export function useGetAllAnnouncements() {
  const { actor, isFetching } = useActor();

  return useQuery<Announcement[]>({
    queryKey: ['announcements'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAnnouncements();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateAnnouncement() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (announcement: Announcement) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createAnnouncement(announcement);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success('Announcement created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create announcement: ${error.message}`);
    },
  });
}

export function useUpdateAnnouncement() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ announcementId, announcement }: { announcementId: string; announcement: Announcement }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateAnnouncement(announcementId, announcement);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success('Announcement updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update announcement: ${error.message}`);
    },
  });
}

export function useDeleteAnnouncement() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (announcementId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteAnnouncement(announcementId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success('Announcement deleted');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete announcement: ${error.message}`);
    },
  });
}

// ============================================================================
// REPORTS
// ============================================================================

export function useGetAllReports() {
  const { actor, isFetching } = useActor();

  return useQuery<Report[]>({
    queryKey: ['allReports'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllReports();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMyReports() {
  const { actor, isFetching } = useActor();

  return useQuery<Report[]>({
    queryKey: ['myReports'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyReports();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitReport() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, description, evidenceRef }: { title: string; description: string; evidenceRef: string | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitReport(title, description, evidenceRef);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myReports'] });
      toast.success('Report submitted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to submit report: ${error.message}`);
    },
  });
}

export function useUpdateReportStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reportId, status }: { reportId: string; status: ReportStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateReportStatus(reportId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allReports'] });
      toast.success('Report status updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update report status: ${error.message}`);
    },
  });
}

// ============================================================================
// SETTINGS
// ============================================================================

export function useGetAllServerProperties() {
  const { actor, isFetching } = useActor();

  return useQuery<ServerProperty[]>({
    queryKey: ['serverProperties'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllServerProperties();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateServerProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ key, value, category }: { key: string; value: string; category: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateServerProperty(key, value, category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serverProperties'] });
      toast.success('Property updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update property: ${error.message}`);
    },
  });
}

export function useGetMotd() {
  const { actor, isFetching } = useActor();

  return useQuery<string>({
    queryKey: ['motd'],
    queryFn: async () => {
      if (!actor) return '';
      return actor.getMotd();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateMotd() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (motd: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateMotd(motd);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['motd'] });
      toast.success('MOTD updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update MOTD: ${error.message}`);
    },
  });
}

export function useClearCache() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.clearCache();
    },
    onSuccess: () => {
      toast.success('Cache cleared');
    },
    onError: (error: Error) => {
      toast.error(`Failed to clear cache: ${error.message}`);
    },
  });
}

export function useExportSettings() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.exportSettings();
    },
    onError: (error: Error) => {
      toast.error(`Failed to export settings: ${error.message}`);
    },
  });
}

export function useImportSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settingsJson: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.importSettings(settingsJson);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success('Settings imported successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to import settings: ${error.message}`);
    },
  });
}

// ============================================================================
// ROLE MANAGEMENT
// ============================================================================

export function useAssignCallerUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, role }: { user: string; role: UserRole }) => {
      if (!actor) throw new Error('Actor not available');
      const principal = { toText: () => user } as any;
      return actor.assignCallerUserRole(principal, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callerUserRole'] });
      queryClient.invalidateQueries({ queryKey: ['isCallerAdmin'] });
      toast.success('Role assigned successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to assign role: ${error.message}`);
    },
  });
}
