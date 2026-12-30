import { useTranslation } from "react-i18next";
import { LanguageBar } from "./components/LanguageBar";
import type { FormEvent } from "react";
import { Toaster } from "./components/ui/toaster";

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

const App = () => {
  const { t } = useTranslation();
  function validate(event: FormEvent) {
    const field = event.target;
    if (!(
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement ||
      field instanceof HTMLSelectElement
    ))
      return;
    const state = field.validity;
    field.setCustomValidity(
      state.valueMissing
        ? t("common.required")
        : field instanceof HTMLInputElement && field.min && field.max
          ? t("common.range", { min: field.min, max: field.max })
          : t("common.invalid"),
    );
  }
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />

        <BrowserRouter>
          <LanguageBar />
          <div
            onInvalidCapture={validate}
            onInputCapture={(e) => {
              const input = e.target;
              if (
                input instanceof HTMLInputElement ||
                input instanceof HTMLSelectElement ||
                input instanceof HTMLTextAreaElement
              )
                input.setCustomValidity("");
            }}
          >
            <Suspense fallback={<p role="status">{t("common.loading")}</p>}>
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
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
