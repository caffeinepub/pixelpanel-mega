import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface WorldSettings {
    gameRules: Array<[string, boolean]>;
    difficulty: string;
    time: bigint;
    weather: string;
}
export interface Player {
    id: string;
    status: PlayerStatus;
    name: string;
    ping: bigint;
    lastActive: Time;
}
export type Time = bigint;
export interface Backup {
    id: string;
    name: string;
    backupType: BackupType;
    timestamp: Time;
    sizeBytes: bigint;
}
export interface ServerProperty {
    key: string;
    value: string;
    category: string;
}
export interface Plugin {
    id: string;
    name: string;
    version: string;
    enabled: boolean;
}
export interface Report {
    id: string;
    status: ReportStatus;
    title: string;
    createdAt: Time;
    submittedBy: Principal;
    description: string;
    resolvedAt?: Time;
    evidenceRef?: string;
}
export interface Rule {
    id: string;
    title: string;
    createdAt: Time;
    description: string;
    category: string;
    severity: RuleSeverity;
}
export interface LogEntry {
    id: bigint;
    logType: LogType;
    message: string;
    timestamp: Time;
}
export interface Announcement {
    id: string;
    title: string;
    announcementType: AnnouncementType;
    scheduledTime?: Time;
    createdAt: Time;
    message: string;
}
export interface ScheduledTask {
    id: string;
    name: string;
    taskType: TaskType;
    enabled: boolean;
    command?: string;
    nextRun?: Time;
    schedule: string;
    lastRun?: Time;
}
export interface World {
    name: string;
    isActive: boolean;
    lastModified: Time;
    sizeBytes: bigint;
}
export interface UserProfile {
    notificationPreferences: {
        serverEvents: boolean;
        systemAlerts: boolean;
        playerEvents: boolean;
    };
    name: string;
    email?: string;
}
export enum AnnouncementType {
    warning = "warning",
    alert = "alert",
    info = "info",
    event = "event"
}
export enum BackupType {
    scheduled = "scheduled",
    auto = "auto",
    manual = "manual"
}
export enum LogType {
    warning = "warning",
    chat = "chat",
    info = "info",
    error = "error"
}
export enum PlayerStatus {
    afk = "afk",
    online = "online"
}
export enum ReportStatus {
    resolved = "resolved",
    pending = "pending",
    dismissed = "dismissed"
}
export enum RuleSeverity {
    low = "low",
    high = "high",
    critical = "critical",
    medium = "medium"
}
export enum ServerState {
    restarting = "restarting",
    starting = "starting",
    maintenance = "maintenance",
    stopping = "stopping",
    crashed = "crashed",
    offline = "offline",
    running = "running"
}
export enum TaskType {
    backup = "backup",
    save = "save",
    stop = "stop",
    restart = "restart",
    command = "command",
    broadcast = "broadcast"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    authenticate(): Promise<boolean>;
    backupWorld(worldName: string): Promise<void>;
    banPlayer(playerId: string, reason: string): Promise<void>;
    clearCache(): Promise<void>;
    clearPlayerInventory(playerId: string): Promise<void>;
    createAnnouncement(announcement: Announcement): Promise<string>;
    createBackup(name: string, backupType: BackupType, excludePatterns: Array<string>): Promise<string>;
    createFolder(path: string, name: string): Promise<void>;
    createRule(rule: Rule): Promise<string>;
    createScheduledTask(task: ScheduledTask): Promise<string>;
    createWorld(name: string): Promise<void>;
    deleteAnnouncement(announcementId: string): Promise<void>;
    deleteBackup(backupId: string): Promise<void>;
    deleteFile(path: string): Promise<void>;
    deletePlugin(pluginId: string): Promise<void>;
    deleteRule(ruleId: string): Promise<void>;
    deleteScheduledTask(taskId: string): Promise<void>;
    deleteWorld(worldName: string): Promise<void>;
    executeCommand(command: string): Promise<void>;
    exportSettings(): Promise<string>;
    feedPlayer(playerId: string): Promise<void>;
    forceKillServer(): Promise<void>;
    getAllAnnouncements(): Promise<Array<Announcement>>;
    getAllBackups(): Promise<Array<Backup>>;
    getAllFiles(): Promise<Array<ExternalBlob>>;
    getAllPlayers(): Promise<Array<Player>>;
    getAllPlugins(): Promise<Array<Plugin>>;
    getAllReports(): Promise<Array<Report>>;
    getAllRules(): Promise<Array<Rule>>;
    getAllScheduledTasks(): Promise<Array<ScheduledTask>>;
    getAllServerProperties(): Promise<Array<ServerProperty>>;
    getAllWorlds(): Promise<Array<World>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCommandHistory(count: bigint): Promise<Array<string>>;
    getConsoleLog(fromId: bigint, count: bigint): Promise<Array<LogEntry>>;
    getMotd(): Promise<string>;
    getMyReports(): Promise<Array<Report>>;
    getPlayer(playerId: string): Promise<Player | null>;
    getServerState(): Promise<ServerState>;
    getServerStats(): Promise<{
        tps: number;
        peakPlayersToday: bigint;
        cpuPercent: number;
        crashCount: bigint;
        peakPlayersAllTime: bigint;
        diskUsed: bigint;
        onlinePlayers: bigint;
        worldSize: bigint;
        networkTransferred: bigint;
        activeConnections: bigint;
        restartCount: bigint;
        uptime: bigint;
        memoryTotal: bigint;
        memoryUsed: bigint;
        diskTotal: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWorld(worldName: string): Promise<World | null>;
    getWorldSettings(worldName: string): Promise<WorldSettings | null>;
    healPlayer(playerId: string): Promise<void>;
    importSettings(settingsJson: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    kickPlayer(playerId: string, reason: string): Promise<void>;
    messagePlayer(playerId: string, message: string): Promise<void>;
    readFile(path: string): Promise<string | null>;
    renameFile(path: string, newName: string): Promise<void>;
    renameWorld(oldName: string, newName: string): Promise<void>;
    restartServer(): Promise<void>;
    restoreBackup(backupId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveWorld(): Promise<void>;
    setMaintenanceMode(enabled: boolean): Promise<void>;
    setPlayerGamemode(playerId: string, gamemode: string): Promise<void>;
    startServer(): Promise<void>;
    stopServer(): Promise<void>;
    submitReport(title: string, description: string, evidenceRef: string | null): Promise<string>;
    teleportPlayer(playerId: string, x: bigint, y: bigint, z: bigint): Promise<void>;
    togglePlugin(pluginId: string, enabled: boolean): Promise<void>;
    toggleScheduledTask(taskId: string, enabled: boolean): Promise<void>;
    updateAnnouncement(announcementId: string, announcement: Announcement): Promise<void>;
    updateMotd(motd: string): Promise<void>;
    updateReportStatus(reportId: string, status: ReportStatus): Promise<void>;
    updateRule(ruleId: string, rule: Rule): Promise<void>;
    updateScheduledTask(taskId: string, task: ScheduledTask): Promise<void>;
    updateServerProperty(key: string, value: string, category: string): Promise<void>;
    updateWorldSettings(worldName: string, settings: WorldSettings): Promise<void>;
    writeFile(path: string, content: string): Promise<void>;
}
