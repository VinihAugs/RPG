import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, Character } from "../lib/api";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ArrowLeft, Dices } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import CharacterStats from "../components/character/CharacterStats";
import CharacterEquipment from "../components/character/CharacterEquipment";
import CharacterSpells from "../components/character/CharacterSpells";
import CharacterNotes from "../components/character/CharacterNotes";
import CharacterCreationForm from "../components/character/CharacterCreationForm";
import DiceRoller from "../components/DiceRoller";


const CharacterSheet = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDiceRoller, setShowDiceRoller] = useState(false);

  // Helper function to transform character data for CharacterStats
  const transformCharacterForStats = (char: Character) => ({
    strength: char.attributes.strength,
    dexterity: char.attributes.dexterity,
    constitution: char.attributes.constitution,
    intelligence: char.attributes.intelligence,
    wisdom: char.attributes.wisdom,
    charisma: char.attributes.charisma,
    max_hp: char.combat.maxHp,
    current_hp: char.combat.currentHp,
    armor_class: char.combat.armorClass,
    experience: char.experience
  });

  useEffect(() => {
    if (id && id !== "new") {
      loadCharacter();
    } else {
      setLoading(false);
    }
  }, [id]);

  const loadCharacter = async () => {
    try {
      const response = await api.getCharacter(id!);
      setCharacter(response.character);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar personagem",
        description: error.message,
      });
      navigate("/characters");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  if (id === "new" || !character) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-7xl mx-auto">
          <Button 
            variant="outline" 
            onClick={() => navigate("/characters")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          
          <div className="mb-6">
            <h1 className="text-3xl font-bold bg-gradient-mystical bg-clip-text text-transparent mb-2">
              Criar Novo Personagem
            </h1>
            <p className="text-muted-foreground">
              Preencha os dados básicos para criar sua ficha de D&D 5e
            </p>
          </div>

          <CharacterCreationForm />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-lg">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                onClick={() => navigate("/characters")}
                size="sm"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{character.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {character.race} • {character.class} • Nível {character.level}
                </p>
              </div>
            </div>
            <Button 
              onClick={() => setShowDiceRoller(!showDiceRoller)}
              variant={showDiceRoller ? "default" : "outline"}
            >
              <Dices className="mr-2 h-4 w-4" />
              Dados
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        {showDiceRoller && (
          <div className="mb-6">
            <DiceRoller />
          </div>
        )}

        <Tabs defaultValue="stats" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="stats">Status</TabsTrigger>
            <TabsTrigger value="equipment">Equipamentos</TabsTrigger>
            <TabsTrigger value="spells">Magias</TabsTrigger>
            <TabsTrigger value="notes">Anotações</TabsTrigger>
          </TabsList>

          <TabsContent value="stats">
            <CharacterStats character={transformCharacterForStats(character)} />
          </TabsContent>

          <TabsContent value="equipment">
            <CharacterEquipment characterId={character._id} />
          </TabsContent>

          <TabsContent value="spells">
            <CharacterSpells characterId={character._id} />
          </TabsContent>

          <TabsContent value="notes">
            <CharacterNotes characterId={character._id} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CharacterSheet;
