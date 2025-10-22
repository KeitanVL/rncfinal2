import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/protected-route";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { useAuth } from "@/hooks/use-auth";

// Pages
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import RncList from "@/pages/rnc-list";
import CreateRnc from "@/pages/create-rnc";
import Reports from "@/pages/reports";
import Users from "@/pages/users";
import Analysis from "@/pages/analysis";
import ActionPlans from "@/pages/action-plans";
import Status from "@/pages/status";
import NotFound from "@/pages/not-found";
import EditRnc from "@/pages/edit-rnc";
import Settings from "@/pages/settings";
import Profile from "@/pages/profile";
import Configuracoes from "@/pages/configuracoes";
import PlanosAcao from "@/pages/planos-acao";
import Avaliacoes from "@/pages/avaliacoes";
import { ThemeProvider } from "@/hooks/use-theme";

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <MobileNav />
      <div className="flex h-screen">
        <div className="hidden lg:block">
          <Sidebar />
        </div>
        <div className="flex-1 overflow-auto">
          <div className="lg:hidden h-16"></div>
          <div className="p-3 sm:p-4 lg:p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/login">
        {isAuthenticated ? <Redirect to="/dashboard" /> : <Login />}
      </Route>

      {/* Protected routes */}
      <Route path="/dashboard">
        <ProtectedRoute>
          <AppLayout>
            <Dashboard />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/rncs">
        <ProtectedRoute>
          <AppLayout>
            <RncList />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/rnc/:id">
        <ProtectedRoute>
          <AppLayout>
            <EditRnc />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/rncs/:id/edit">
        <ProtectedRoute>
          <AppLayout>
            <EditRnc />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/create-rnc">
        <ProtectedRoute>
          <AppLayout>
            <CreateRnc />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/reports">
        <ProtectedRoute>
          <AppLayout>
            <Reports />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/users">
        <ProtectedRoute>
          <AppLayout>
            <Users />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/analysis">
        <ProtectedRoute>
          <AppLayout>
            <Analysis />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/action-plan">
        <ProtectedRoute>
          <AppLayout>
            <ActionPlans />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/action-plans">
        <ProtectedRoute>
          <AppLayout>
            <ActionPlans />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/status">
        <ProtectedRoute>
          <AppLayout>
            <Status />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/settings">
        <ProtectedRoute>
          <AppLayout>
            <Settings />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/profile">
        <ProtectedRoute>
          <AppLayout>
            <Profile />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/configuracoes">
        <ProtectedRoute>
          <AppLayout>
            <Configuracoes />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/planos-acao">
        <ProtectedRoute>
          <AppLayout>
            <PlanosAcao />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/avaliacoes">
        <ProtectedRoute>
          <AppLayout>
            <Avaliacoes />
          </AppLayout>
        </ProtectedRoute>
      </Route>

      {/* Default redirect */}
      <Route path="/">
        {isAuthenticated ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>

      {/* 404 */}
      <Route>
        <NotFound />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
