import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Characters from "./pages/Characters";
import CharacterSheet from "./pages/CharacterSheet";
import CharacterNew from "./pages/CharacterNew";
import CharacterDetails from "./pages/CharacterDetails";
import CharacterEquipment from "./pages/CharacterEquipment";
import CharacterCreationForm from "./components/character/CharacterCreationForm";
import CharacterSkillsSelection from "./components/character/CharacterSkillsSelection";
import NotFound from "./pages/NotFound";
import UnderDevelopment from "./pages/UnderDevelopment";
import Tavern from "./pages/Tavern";
import Wallet from "./pages/Wallet";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/characters" element={<Characters />} />
          <Route path="/character/:id/equipment" element={<CharacterSheet />} />
          <Route path="/character/:id/spells" element={<CharacterSheet />} />
          <Route path="/character/:id/grimoire" element={<CharacterSheet />} />
          <Route path="/character/:id/wallet" element={<CharacterSheet />} />
          <Route path="/character/:id" element={<CharacterSheet />} />
          <Route path="/character/new" element={<CharacterNew />} />
          <Route path="/character/creation" element={<CharacterCreationForm />} />
          <Route path="/character/details" element={<CharacterDetails />} />
          <Route path="/character/equipment" element={<CharacterEquipment />} />
          <Route path="/character/skills" element={<CharacterSkillsSelection />} />
          <Route path="/under-development" element={<UnderDevelopment />} />
          <Route path="/tavern" element={<Tavern />} />
          <Route path="/wallet" element={<Wallet />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
