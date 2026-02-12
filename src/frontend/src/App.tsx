import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { AuthGate } from './components/auth/AuthGate';
import { ProfileSetupDialog } from './components/auth/ProfileSetupDialog';
import DashboardPage from './pages/dashboard/DashboardPage';
import ConsolePage from './pages/console/ConsolePage';
import PlayersPage from './pages/players/PlayersPage';
import WorldsFilesPage from './pages/worlds/WorldsFilesPage';
import MorePage from './pages/more/MorePage';
import PluginsPage from './pages/more/PluginsPage';
import BackupsPage from './pages/more/BackupsPage';
import ScheduledTasksPage from './pages/more/ScheduledTasksPage';
import RulesAnnouncementsPage from './pages/more/RulesAnnouncementsPage';
import ReportsPage from './pages/more/ReportsPage';
import SettingsPage from './pages/settings/SettingsPage';
import { BottomTabs } from './components/navigation/BottomTabs';
import { SideNav } from './components/navigation/SideNav';

// Root layout with navigation
function RootLayout() {
  return (
    <AuthGate>
      <ProfileSetupDialog />
      <div className="flex h-screen overflow-hidden bg-background">
        {/* Side navigation for larger screens */}
        <div className="hidden lg:block">
          <SideNav />
        </div>
        
        {/* Main content area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
            <Outlet />
          </main>
          
          {/* Bottom tabs for mobile/tablet */}
          <div className="lg:hidden">
            <BottomTabs />
          </div>
        </div>
      </div>
    </AuthGate>
  );
}

// Define routes
const rootRoute = createRootRoute({
  component: RootLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage,
});

const consoleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/console',
  component: ConsolePage,
});

const playersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/players',
  component: PlayersPage,
});

const worldsFilesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/worlds',
  component: WorldsFilesPage,
});

const moreRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/more',
  component: MorePage,
});

const pluginsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/more/plugins',
  component: PluginsPage,
});

const backupsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/more/backups',
  component: BackupsPage,
});

const scheduledTasksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/more/tasks',
  component: ScheduledTasksPage,
});

const rulesAnnouncementsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/more/rules',
  component: RulesAnnouncementsPage,
});

const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/more/reports',
  component: ReportsPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
});

// Create route tree
const routeTree = rootRoute.addChildren([
  dashboardRoute,
  consoleRoute,
  playersRoute,
  worldsFilesRoute,
  moreRoute,
  pluginsRoute,
  backupsRoute,
  scheduledTasksRoute,
  rulesAnnouncementsRoute,
  reportsRoute,
  settingsRoute,
]);

// Create router
const router = createRouter({ routeTree });

// Type declaration for router
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <RouterProvider router={router} />
      <Toaster position="top-center" />
    </ThemeProvider>
  );
}
