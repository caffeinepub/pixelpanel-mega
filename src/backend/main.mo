import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Int "mo:core/Int";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // Include prefabricated mixins
  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type
  public type UserProfile = {
    name : Text;
    email : ?Text;
    notificationPreferences : {
      serverEvents : Bool;
      playerEvents : Bool;
      systemAlerts : Bool;
    };
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Server lifecycle states
  type ServerState = {
    #offline;
    #starting;
    #running;
    #restarting;
    #stopping;
    #maintenance;
    #crashed;
  };

  // Console log entry types
  type LogType = {
    #error;
    #warning;
    #info;
    #chat;
  };

  type LogEntry = {
    id : Nat;
    timestamp : Time.Time;
    message : Text;
    logType : LogType;
  };

  // Player model
  type PlayerStatus = { #online; #afk };

  type Player = {
    id : Text;
    name : Text;
    lastActive : Time.Time;
    status : PlayerStatus;
    ping : Nat;
  };

  // World model
  type World = {
    name : Text;
    lastModified : Time.Time;
    isActive : Bool;
    sizeBytes : Nat;
  };

  type WorldSettings = {
    time : Nat;
    weather : Text;
    difficulty : Text;
    gameRules : [(Text, Bool)];
  };

  // Plugin model
  type Plugin = {
    id : Text;
    name : Text;
    version : Text;
    enabled : Bool;
  };

  // Backup model
  type BackupType = { #manual; #scheduled; #auto };

  type Backup = {
    id : Text;
    name : Text;
    timestamp : Time.Time;
    backupType : BackupType;
    sizeBytes : Nat;
  };

  // Scheduled task model
  type TaskType = {
    #restart;
    #backup;
    #stop;
    #save;
    #broadcast;
    #command;
  };

  type ScheduledTask = {
    id : Text;
    name : Text;
    taskType : TaskType;
    schedule : Text;
    enabled : Bool;
    lastRun : ?Time.Time;
    nextRun : ?Time.Time;
    command : ?Text;
  };

  // Rules model
  type RuleSeverity = { #low; #medium; #high; #critical };

  type Rule = {
    id : Text;
    title : Text;
    description : Text;
    category : Text;
    severity : RuleSeverity;
    createdAt : Time.Time;
  };

  // Announcement model
  type AnnouncementType = { #info; #warning; #alert; #event };

  type Announcement = {
    id : Text;
    title : Text;
    message : Text;
    announcementType : AnnouncementType;
    scheduledTime : ?Time.Time;
    createdAt : Time.Time;
  };

  // Report model
  type ReportStatus = { #pending; #resolved; #dismissed };

  type Report = {
    id : Text;
    submittedBy : Principal;
    title : Text;
    description : Text;
    evidenceRef : ?Text;
    status : ReportStatus;
    createdAt : Time.Time;
    resolvedAt : ?Time.Time;
  };

  // Server settings
  type ServerProperty = {
    key : Text;
    value : Text;
    category : Text;
  };

  // Storage
  let players = Map.empty<Text, Player>();
  let worlds = Map.empty<Text, World>();
  let worldSettings = Map.empty<Text, WorldSettings>();
  let plugins = Map.empty<Text, Plugin>();
  let backups = Map.empty<Text, Backup>();
  let scheduledTasks = Map.empty<Text, ScheduledTask>();
  let rules = Map.empty<Text, Rule>();
  let announcements = Map.empty<Text, Announcement>();
  let reports = Map.empty<Text, Report>();
  let serverProperties = Map.empty<Text, ServerProperty>();
  let consoleLog = List.empty<LogEntry>();
  var commandHistory = List.empty<Text>();

  // Server state
  var serverState : ServerState = #offline;
  var nextLogId : Nat = 0;
  var serverMotd : Text = "Welcome to PixelPanel MEGA";

  // Statistics (would be updated by server monitoring in production)
  var serverStats = {
    onlinePlayers : Nat = 0;
    tps : Float = 20.0;
    cpuPercent : Float = 0.0;
    memoryUsed : Nat = 0;
    memoryTotal : Nat = 8192;
    diskUsed : Nat = 0;
    diskTotal : Nat = 102400;
    uptime : Nat = 0;
    crashCount : Nat = 0;
    peakPlayersToday : Nat = 0;
    peakPlayersAllTime : Nat = 0;
    restartCount : Nat = 0;
    worldSize : Nat = 0;
    networkTransferred : Nat = 0;
    activeConnections : Nat = 0;
  };

  // ============================================================================
  // USER PROFILE FUNCTIONS (Required by frontend)
  // ============================================================================

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ============================================================================
  // AUTHENTICATION
  // ============================================================================

  public shared ({ caller }) func authenticate() : async Bool {
    if (caller == Principal.fromText("2vxsx-fae")) {
      false; // Anonymous principal
    } else {
      switch (AccessControl.getUserRole(accessControlState, caller)) {
        case (#admin) { true };
        case (#user) { true };
        case (#guest) { false };
      };
    };
  };

  // ============================================================================
  // SERVER STATE & CONTROL (Admin only)
  // ============================================================================

  public query ({ caller }) func getServerState() : async ServerState {
    // Anyone can view server state
    serverState;
  };

  public shared ({ caller }) func startServer() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can start the server");
    };
    serverState := #starting;
    // In production, this would trigger actual server start
    serverState := #running;
  };

  public shared ({ caller }) func stopServer() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can stop the server");
    };
    serverState := #stopping;
    serverState := #offline;
  };

  public shared ({ caller }) func restartServer() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can restart the server");
    };
    serverState := #restarting;
    serverStats := { serverStats with restartCount = serverStats.restartCount + 1 };
    serverState := #running;
  };

  public shared ({ caller }) func forceKillServer() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can force kill the server");
    };
    serverState := #crashed;
    serverStats := { serverStats with crashCount = serverStats.crashCount + 1 };
  };

  public shared ({ caller }) func setMaintenanceMode(enabled : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set maintenance mode");
    };
    if (enabled) {
      serverState := #maintenance;
    } else {
      serverState := #running;
    };
  };

  public shared ({ caller }) func saveWorld() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can save the world");
    };
    // World save logic
  };

  // ============================================================================
  // STATISTICS (Users can view)
  // ============================================================================

  public query ({ caller }) func getServerStats() : async {
    onlinePlayers : Nat;
    tps : Float;
    cpuPercent : Float;
    memoryUsed : Nat;
    memoryTotal : Nat;
    diskUsed : Nat;
    diskTotal : Nat;
    uptime : Nat;
    crashCount : Nat;
    peakPlayersToday : Nat;
    peakPlayersAllTime : Nat;
    restartCount : Nat;
    worldSize : Nat;
    networkTransferred : Nat;
    activeConnections : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view server stats");
    };
    serverStats;
  };

  // ============================================================================
  // CONSOLE & LOGS (Admin only for commands, users can view logs)
  // ============================================================================

  public query ({ caller }) func getConsoleLog(fromId : Nat, count : Nat) : async [LogEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view console logs");
    };
    let logsArray = consoleLog.toArray();
    let startIdx = if (fromId < logsArray.size()) { fromId } else { 0 };
    let endIdx = Nat.min(startIdx + count, logsArray.size());
    Array.tabulate<LogEntry>(
      endIdx - startIdx,
      func(i) { logsArray[startIdx + i] },
    );
  };

  public shared ({ caller }) func executeCommand(command : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can execute commands");
    };
    // Execute command logic
    commandHistory.add(command);
  };

  public query ({ caller }) func getCommandHistory(count : Nat) : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view command history");
    };
    let historyArray = commandHistory.toArray();
    let takeCount = Nat.min(count, historyArray.size());
    Array.tabulate<Text>(takeCount, func(i) { historyArray[i] });
  };

  // ============================================================================
  // PLAYERS (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllPlayers() : async [Player] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view players");
    };
    players.values().toArray();
  };

  public query ({ caller }) func getPlayer(playerId : Text) : async ?Player {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view player details");
    };
    players.get(playerId);
  };

  public shared ({ caller }) func kickPlayer(playerId : Text, reason : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can kick players");
    };
    players.remove(playerId);
  };

  public shared ({ caller }) func banPlayer(playerId : Text, reason : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can ban players");
    };
    // Ban logic
    players.remove(playerId);
  };

  public shared ({ caller }) func messagePlayer(playerId : Text, message : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can message players");
    };
    // Message logic
  };

  public shared ({ caller }) func healPlayer(playerId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can heal players");
    };
    // Heal logic
  };

  public shared ({ caller }) func feedPlayer(playerId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can feed players");
    };
    // Feed logic
  };

  public shared ({ caller }) func clearPlayerInventory(playerId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can clear player inventory");
    };
    // Clear inventory logic
  };

  public shared ({ caller }) func teleportPlayer(playerId : Text, x : Int, y : Int, z : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can teleport players");
    };
    // Teleport logic
  };

  public shared ({ caller }) func setPlayerGamemode(playerId : Text, gamemode : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set player gamemode");
    };
    // Gamemode logic
  };

  // ============================================================================
  // WORLDS (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllWorlds() : async [World] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view worlds");
    };
    worlds.values().toArray();
  };

  public query ({ caller }) func getWorld(worldName : Text) : async ?World {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view world details");
    };
    worlds.get(worldName);
  };

  public query ({ caller }) func getWorldSettings(worldName : Text) : async ?WorldSettings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view world settings");
    };
    worldSettings.get(worldName);
  };

  public shared ({ caller }) func updateWorldSettings(worldName : Text, settings : WorldSettings) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update world settings");
    };
    worldSettings.add(worldName, settings);
  };

  public shared ({ caller }) func createWorld(name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create worlds");
    };
    let world : World = {
      name = name;
      lastModified = Time.now();
      isActive = false;
      sizeBytes = 0;
    };
    worlds.add(name, world);
  };

  public shared ({ caller }) func renameWorld(oldName : Text, newName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can rename worlds");
    };
    switch (worlds.get(oldName)) {
      case (?world) {
        worlds.remove(oldName);
        worlds.add(newName, { world with name = newName });
      };
      case null {};
    };
  };

  public shared ({ caller }) func deleteWorld(worldName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete worlds");
    };
    worlds.remove(worldName);
    worldSettings.remove(worldName);
  };

  public shared ({ caller }) func backupWorld(worldName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can backup worlds");
    };
    // Backup logic
  };

  // ============================================================================
  // FILES (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllFiles() : async [Storage.ExternalBlob] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view files");
    };
    [];
  };

  public shared ({ caller }) func createFolder(path : Text, name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create folders");
    };
    // Folder creation logic
  };

  public shared ({ caller }) func renameFile(path : Text, newName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can rename files");
    };
    // Rename logic
  };

  public shared ({ caller }) func deleteFile(path : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete files");
    };
    // Delete logic
  };

  public query ({ caller }) func readFile(path : Text) : async ?Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can read files");
    };
    // Read logic
    null;
  };

  public shared ({ caller }) func writeFile(path : Text, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can write files");
    };
    // Write logic
  };

  // ============================================================================
  // PLUGINS (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllPlugins() : async [Plugin] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view plugins");
    };
    plugins.values().toArray();
  };

  public shared ({ caller }) func togglePlugin(pluginId : Text, enabled : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle plugins");
    };
    switch (plugins.get(pluginId)) {
      case (?plugin) {
        plugins.add(pluginId, { plugin with enabled = enabled });
      };
      case null {};
    };
  };

  public shared ({ caller }) func deletePlugin(pluginId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete plugins");
    };
    plugins.remove(pluginId);
  };

  // ============================================================================
  // BACKUPS (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllBackups() : async [Backup] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view backups");
    };
    backups.values().toArray();
  };

  public shared ({ caller }) func createBackup(name : Text, backupType : BackupType, excludePatterns : [Text]) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create backups");
    };
    let backupId = "backup_".concat(Time.now().toText());
    let backup : Backup = {
      id = backupId;
      name = name;
      timestamp = Time.now();
      backupType = backupType;
      sizeBytes = 0;
    };
    backups.add(backupId, backup);
    backupId;
  };

  public shared ({ caller }) func restoreBackup(backupId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can restore backups");
    };
    // Restore logic
  };

  public shared ({ caller }) func deleteBackup(backupId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete backups");
    };
    backups.remove(backupId);
  };

  // ============================================================================
  // SCHEDULED TASKS (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllScheduledTasks() : async [ScheduledTask] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view scheduled tasks");
    };
    scheduledTasks.values().toArray();
  };

  public shared ({ caller }) func createScheduledTask(task : ScheduledTask) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create scheduled tasks");
    };
    let taskId = "task_".concat(Time.now().toText());
    scheduledTasks.add(taskId, { task with id = taskId });
    taskId;
  };

  public shared ({ caller }) func updateScheduledTask(taskId : Text, task : ScheduledTask) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update scheduled tasks");
    };
    scheduledTasks.add(taskId, task);
  };

  public shared ({ caller }) func deleteScheduledTask(taskId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete scheduled tasks");
    };
    scheduledTasks.remove(taskId);
  };

  public shared ({ caller }) func toggleScheduledTask(taskId : Text, enabled : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle scheduled tasks");
    };
    switch (scheduledTasks.get(taskId)) {
      case (?task) {
        scheduledTasks.add(taskId, { task with enabled = enabled });
      };
      case null {};
    };
  };

  // ============================================================================
  // RULES (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllRules() : async [Rule] {
    // Anyone can view rules (including guests)
    rules.values().toArray();
  };

  public shared ({ caller }) func createRule(rule : Rule) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create rules");
    };
    let ruleId = "rule_".concat(Time.now().toText());
    rules.add(ruleId, { rule with id = ruleId });
    ruleId;
  };

  public shared ({ caller }) func updateRule(ruleId : Text, rule : Rule) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update rules");
    };
    rules.add(ruleId, rule);
  };

  public shared ({ caller }) func deleteRule(ruleId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete rules");
    };
    rules.remove(ruleId);
  };

  // ============================================================================
  // ANNOUNCEMENTS (Users can view, admins can manage)
  // ============================================================================

  public query ({ caller }) func getAllAnnouncements() : async [Announcement] {
    // Anyone can view announcements (including guests)
    announcements.values().toArray();
  };

  public shared ({ caller }) func createAnnouncement(announcement : Announcement) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create announcements");
    };
    let announcementId = "announcement_".concat(Time.now().toText());
    announcements.add(announcementId, { announcement with id = announcementId });
    announcementId;
  };

  public shared ({ caller }) func updateAnnouncement(announcementId : Text, announcement : Announcement) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update announcements");
    };
    announcements.add(announcementId, announcement);
  };

  public shared ({ caller }) func deleteAnnouncement(announcementId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete announcements");
    };
    announcements.remove(announcementId);
  };

  // ============================================================================
  // REPORTS (Users can submit and view own, admins can manage all)
  // ============================================================================

  public query ({ caller }) func getAllReports() : async [Report] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all reports");
    };
    reports.values().toArray();
  };

  public query ({ caller }) func getMyReports() : async [Report] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their reports");
    };
    reports.values().filter(func(r : Report) : Bool { r.submittedBy == caller }).toArray();
  };

  public shared ({ caller }) func submitReport(title : Text, description : Text, evidenceRef : ?Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit reports");
    };
    let reportId = "report_".concat(Time.now().toText());
    let report : Report = {
      id = reportId;
      submittedBy = caller;
      title = title;
      description = description;
      evidenceRef = evidenceRef;
      status = #pending;
      createdAt = Time.now();
      resolvedAt = null;
    };
    reports.add(reportId, report);
    reportId;
  };

  public shared ({ caller }) func updateReportStatus(reportId : Text, status : ReportStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update report status");
    };
    switch (reports.get(reportId)) {
      case (?report) {
        let resolvedAt = if (status == #resolved or status == #dismissed) {
          ?Time.now();
        } else {
          null;
        };
        reports.add(reportId, { report with status = status; resolvedAt = resolvedAt });
      };
      case null {};
    };
  };

  // ============================================================================
  // SERVER SETTINGS (Admin only)
  // ============================================================================

  public query ({ caller }) func getAllServerProperties() : async [ServerProperty] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view server properties");
    };
    serverProperties.values().toArray();
  };

  public shared ({ caller }) func updateServerProperty(key : Text, value : Text, category : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update server properties");
    };
    let property : ServerProperty = {
      key = key;
      value = value;
      category = category;
    };
    serverProperties.add(key, property);
  };

  public query ({ caller }) func getMotd() : async Text {
    // Anyone can view MOTD
    serverMotd;
  };

  public shared ({ caller }) func updateMotd(motd : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update MOTD");
    };
    serverMotd := motd;
  };

  // ============================================================================
  // APP SETTINGS (Users can manage their own settings)
  // ============================================================================

  public shared ({ caller }) func exportSettings() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can export settings");
    };
    // Export logic - return JSON string
    "{}";
  };

  public shared ({ caller }) func importSettings(settingsJson : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can import settings");
    };
    // Import logic
  };

  public shared ({ caller }) func clearCache() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cache");
    };
    // Cache clear logic
  };
};
