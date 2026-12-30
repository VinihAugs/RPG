import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./button";
import { Sheet, SheetContent, SheetTrigger } from "./sheet";
import { Menu, Dices, Sword, Sparkles, BookOpen, Wallet, Palette, Music, LogOut, Home, Users } from "lucide-react";
import { api } from "../../lib/api";
import { useToast } from "../../hooks/use-toast";

interface SidebarMenuProps {
  characterName?: string;
  characterId?: string;
  onDiceRollerToggle?: () => void;
  showDiceRoller?: boolean;
  activeSection?: string;
}

const SidebarMenu = ({ characterName, characterId, onDiceRollerToggle, showDiceRoller, activeSection = "home" }: SidebarMenuProps) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSectionChange = (section: string) => {
    if (!characterId) return;
    
    if (section === "home") {
      navigate(`/character/${characterId}`);
    } else {
      navigate(`/character/${characterId}/${section}`);
    }
    setOpen(false);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      navigate("/auth");
      toast({
        title: "Logout realizado",
        description: "Você foi desconectado com sucesso.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao fazer logout",
        description: error.message,
      });
    }
    setOpen(false);
  };

  const handleThemeToggle = () => {
    navigate("/under-development");
    setOpen(false);
  };

  const handleWallet = () => {
    if (characterId) {
      navigate(`/character/${characterId}/wallet`);
    } else {
      navigate("/wallet");
    }
    setOpen(false);
  };

  const handleTrilhas = () => {
    navigate("/under-development");
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="fixed top-4 left-4 z-50 bg-card/95 backdrop-blur-sm border border-border shadow-lg"
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Abrir menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-4 border-b">
            <Menu className="h-6 w-6" />
            <h2 className="text-lg font-semibold">Menu</h2>
          </div>

          {characterName && (
            <div className="pb-4 border-b">
              <p className="text-sm text-muted-foreground mb-1">Personagem</p>
              <p className="text-base font-semibold">{characterName}</p>
              <Button
                variant="ghost"
                size="sm"
                className="justify-start w-full mt-2"
                onClick={() => {
                  navigate("/characters");
                  setOpen(false);
                }}
              >
                <Users className="mr-2 h-4 w-4" />
                Menu de Personagem
              </Button>
            </div>
          )}

          <nav className="flex flex-col gap-2">
            {/* Seções do Personagem */}
            <div className="pb-2 border-b">
              <p className="text-xs text-muted-foreground mb-2 px-2 font-semibold">Seções do Personagem</p>
              <div className="flex flex-col gap-1">
                {characterId && (
                  <Button
                    variant={activeSection === "home" ? "default" : "ghost"}
                    className="justify-start w-full"
                    onClick={() => handleSectionChange("home")}
                  >
                    <Home className="mr-2 h-4 w-4" />
                    Home
                  </Button>
                )}

                <Button
                  variant={activeSection === "equipment" ? "default" : "ghost"}
                  className="justify-start w-full"
                  onClick={() => handleSectionChange("equipment")}
                >
                  <Sword className="mr-2 h-4 w-4" />
                  Equipamento
                </Button>

                <Button
                  variant={activeSection === "spells" ? "default" : "ghost"}
                  className="justify-start w-full"
                  onClick={() => handleSectionChange("spells")}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Magias ou Habilidades
                </Button>

                <Button
                  variant={activeSection === "grimoire" ? "default" : "ghost"}
                  className="justify-start w-full"
                  onClick={() => handleSectionChange("grimoire")}
                >
                  <BookOpen className="mr-2 h-4 w-4" />
                  Grimório
                </Button>
              </div>
            </div>

            {/* Mecânicas de Jogo */}
            <div className="pt-2 pb-2 border-b">
              <p className="text-xs text-muted-foreground mb-2 px-2 font-semibold">Mecânicas de Jogo</p>
              <div className="flex flex-col gap-1">
                {onDiceRollerToggle && (
                  <Button
                    variant={showDiceRoller ? "default" : "ghost"}
                    className="justify-start w-full"
                    onClick={() => {
                      onDiceRollerToggle();
                      setOpen(false);
                    }}
                  >
                    <Dices className="mr-2 h-4 w-4" />
                    Rolagem de Dados
                  </Button>
                )}

                <Button
                  variant="ghost"
                  className="justify-start w-full"
                  onClick={handleWallet}
                >
                  <Wallet className="mr-2 h-4 w-4" />
                  Wallet
                </Button>
              </div>
            </div>

            {/* Adicionais */}
            <div className="pt-2 pb-2 border-b">
              <p className="text-xs text-muted-foreground mb-2 px-2 font-semibold">Adicionais</p>
              <div className="flex flex-col gap-1">
                <Button
                  variant="ghost"
                  className="justify-start w-full"
                  onClick={handleThemeToggle}
                >
                  <Palette className="mr-2 h-4 w-4" />
                  Tema
                </Button>

                <Button
                  variant="ghost"
                  className="justify-start w-full"
                  onClick={handleTrilhas}
                >
                  <Music className="mr-2 h-4 w-4" />
                  Trilhas Sonoras
                </Button>
              </div>
            </div>

            {/* Logout */}
            <Button
              variant="ghost"
              className="justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default SidebarMenu;

