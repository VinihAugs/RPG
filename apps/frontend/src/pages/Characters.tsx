import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, TokenManager, Character } from "../lib/api";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Plus, LogOut, User } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import characterPlaceholder from "../assets/character-placeholder.jpg";

// Removido interface Character duplicada - usando a do api.ts

const Characters = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-mystical bg-clip-text text-transparent mb-2">
              Seus Personagens
            </h1>
            <p className="text-muted-foreground">Selecione um personagem ou crie um novo</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <Card 
            className="cursor-pointer hover:shadow-glow transition-all duration-300 border-dashed border-2 border-primary/50 hover:border-primary"
            onClick={handleNewCharacter}
          >
            <CardContent className="flex flex-col items-center justify-center h-64 p-6">
              <div className="rounded-full bg-primary/10 p-6 mb-4">
                <Plus className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-center">Novo Personagem</h3>
              <p className="text-sm text-muted-foreground text-center mt-2">
                Crie uma nova ficha
              </p>
            </CardContent>
          </Card>

          {characters.map((character) => (
            <Card 
              key={character._id}
              className="cursor-pointer hover:shadow-glow transition-all duration-300 overflow-hidden group"
              onClick={() => handleSelectCharacter(character._id)}
            >
              <div className="relative h-48 overflow-hidden bg-gradient-card">
                <img 
                  src={character.avatarUrl || characterPlaceholder}
                  alt={character.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="h-4 w-4 text-secondary" />
                    <span className="text-xs text-secondary font-medium">Nível {character.level}</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground">{character.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {character.race} • {character.class}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Characters;
