import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import { queryClient } from "./lib/query";
import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";
import { TokenManager } from "./lib/api";
import NotFound from "./pages/NotFound";
const Auth = lazy(() => import("./pages/Auth"));
const Characters = lazy(() => import("./pages/Characters"));
const CharacterSheet = lazy(() => import("./pages/CharacterSheet"));
function Private({ children }: { children: React.ReactNode }) {
  return TokenManager.isAuthenticated() ? (
    children
  ) : (
    <Navigate to="/auth" replace />
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<p role="status">Carregando…</p>}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/characters"
              element={
                <Private>
                  <Characters />
                </Private>
              }
            />
            <Route
              path="/character/:id"
              element={
                <Private>
                  <CharacterSheet />
                </Private>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
