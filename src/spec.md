# Specification

## Summary
**Goal:** Build PixelPanel MEGA as a web-based Minecraft server control panel on the Internet Computer, with a cyberpunk/glassmorphism UI and a Motoko backend that supports authenticated, role-based server management via polling.

**Planned changes:**
- Implement a consistent dark cyberpunk/glassmorphism frontend theme (palette, typography, cards, animations, toasts/modals, skeleton loading).
- Add responsive navigation with 5 tabs (Dashboard, Console, Players, Worlds/Files, More) and routing that preserves the active tab on refresh.
- Integrate Internet Identity sign-in/out and role-based authorization (admin vs non-admin), including an admin-only role management section.
- Build Motoko backend modules with stable persistence for server status/actions, console/logs/chat, players, worlds, plugins, backups, scheduled tasks, economy, rules/announcements, reports, audit log, and settings/properties; expose query/update methods suitable for React Query polling and append audit entries on mutations.
- Implement Dashboard: header (status indicator, notification bell UI, theme toggle), server control cards + quick actions, 12-stat grid + disk usage bars, and 4 animated performance charts driven by backend time series.
- Implement Console: live terminal log viewer with color-coded lines, pause/resume autoscroll, command input + last-50 history, quick command buttons, clear buffer, search (regex + filters) with highlighting/context, and export (download/copy).
- Implement Players: player cards with placeholders, statuses, ping, moderation/actions, player detail modal with stats and admin quick actions, plus basic search and filters.
- Implement Worlds/Files: world list with actions and controls (time/weather/difficulty/gamerules) persisted in backend; add a canister-backed virtual file manager with tree/breadcrumbs, CRUD, and a syntax-highlighting editor with large-file warning.
- Implement More: Plugins + Backups pages (lists and actions) and Scheduled Tasks CRUD with interval selector and last/next run fields.
- Implement MVP Rules & Announcements CRUD and Reports submission (optional image blob/asset reference) with admin resolution workflow.
- Implement Settings: typed server.properties editor, MOTD editor with & color preview, and app settings (theme persistence, notification placeholders, cache clear, export/import JSON).

**User-visible outcome:** Users can sign in with Internet Identity and use a neon cyberpunk control panel to monitor server status, view/search/export console logs, manage players/worlds/files/plugins/backups/schedules, edit rules/announcements/properties/settings, and submit/resolve reports—while admin-only controls are enforced and all updates refresh via polling.
