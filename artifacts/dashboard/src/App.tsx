import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { MainLayout } from "@/components/layout/main-layout";
import NotFound from "@/pages/not-found";

import Overview from "@/pages/overview";
import Cities from "@/pages/cities";
import Managers from "@/pages/managers";
import Segments from "@/pages/segments";
import Growth from "@/pages/growth";
import List from "@/pages/list";
import Telegram from "@/pages/telegram";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 2,
    },
  },
});

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/cities" component={Cities} />
        <Route path="/managers" component={Managers} />
        <Route path="/segments" component={Segments} />
        <Route path="/growth" component={Growth} />
        <Route path="/list" component={List} />
        <Route path="/telegram" component={Telegram} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="pvz-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
