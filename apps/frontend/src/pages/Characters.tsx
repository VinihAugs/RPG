import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, TokenManager, Character } from "../lib/api";
import { Button } from "../components/ui/button";
import { Plus, LogOut, Pencil, Trash2 } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import characterPlaceholder from "../assets/character-placeholder.jpg";
import dungeonBg from "../assets/dungeon-bg.jpg";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";

// Removido interface Character duplicada - usando a do api.ts

const Characters = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [managingMode, setManagingMode] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [characterToDelete, setCharacterToDelete] = useState<Character | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    if (!TokenManager.isAuthenticated()) {
      navigate("/auth");
      return;
    }

    try {
      const { user } = await api.getCurrentUser();
      setUser(user);
      await loadCharacters();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro de autenticação",
        description: error.message,
      });
      TokenManager.removeToken();
      navigate("/auth");
    }
  };

  const loadCharacters = async () => {
    try {
      const { characters } = await api.getCharacters();
      setCharacters(characters);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar personagens",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    navigate("/auth");
  };

  const handleSelectCharacter = (characterId: string) => {
    navigate(`/character/${characterId}`);
  };

  const handleNewCharacter = () => {
    navigate("/character/new");
  };

  const handleDeleteCharacter = async () => {
    if (!characterToDelete) return;

    try {
      await api.deleteCharacter(characterToDelete._id);

      toast({
        title: "Personagem excluído",
        description: `${characterToDelete.name} foi removido com sucesso.`,
      });

      setCharacters(characters.filter(c => c._id !== characterToDelete._id));
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir personagem",
        description: error.message,
      });
    } finally {
      setDeleteDialogOpen(false);
      setCharacterToDelete(null);
    }
  };

  const openDeleteDialog = (character: Character) => {
    setCharacterToDelete(character);
    setDeleteDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <div 
        className="min-h-screen flex flex-col items-center justify-center p-8 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${dungeonBg})` }}
      >
        {/* Overlay escuro para melhorar legibilidade */}
        <div className="absolute inset-0 bg-background/80" />
        
        {/* Botão de Logout */}
        <Button 
          variant="ghost" 
          onClick={handleLogout} 
          className="absolute top-6 right-6 gap-2 text-muted-foreground hover:text-foreground z-10"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </Button>

        {/* Título */}
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-16 text-center z-10">
          Quem vai partir em uma aventura?
        </h1>

        {/* Avatares dos Personagens */}
        <div className="flex flex-wrap items-center justify-center gap-8 mb-12 max-w-4xl z-10">
          {characters.map((character) => (
            <div 
              key={character._id} 
              className="flex flex-col items-center gap-3 group relative"
            >
              <div
                className={`relative ${managingMode ? 'cursor-default' : 'cursor-pointer'}`}
                onClick={() => !managingMode && handleSelectCharacter(character._id)}
              >
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-border hover:border-primary transition-all duration-300 overflow-hidden bg-card">
                  <img
                    src={character.avatarUrl || characterPlaceholder}
                    alt={character.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                
                {/* Botões de Edição/Exclusão no Modo Gerenciar */}
                {managingMode && (
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-8 w-8 rounded-full"
                      onClick={() => handleSelectCharacter(character._id)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      className="h-8 w-8 rounded-full"
                      onClick={() => openDeleteDialog(character)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
              
              <span className="text-foreground font-medium text-lg">{character.name}</span>
            </div>
          ))}

          {/* Botão Adicionar Novo */}
          <div className="flex flex-col items-center gap-3 group">
            <div
              className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-dashed border-border hover:border-primary transition-all duration-300 flex items-center justify-center cursor-pointer bg-card/50 hover:bg-card"
              onClick={handleNewCharacter}
            >
              <Plus className="h-12 w-12 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <span className="text-muted-foreground font-medium text-lg">Adicionar Novo</span>
          </div>
        </div>

        {/* Botão Gerenciar Perfis */}
        <Button
          variant="outline"
          size="lg"
          onClick={() => setManagingMode(!managingMode)}
          className="px-8 z-10"
        >
          {managingMode ? "CONCLUIR" : "GERENCIAR PERFIS"}
        </Button>
      </div>

      {/* Dialog de Confirmação de Exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Personagem</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{characterToDelete?.name}</strong>? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCharacter} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Characters;
