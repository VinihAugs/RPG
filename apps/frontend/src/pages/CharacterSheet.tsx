import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { api, Character } from "../lib/api";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Dices, Shield, Activity, Footprints, Heart, Plus, Minus, ArrowUp, Info } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import CharacterEquipment from "../components/character/CharacterEquipment";
import CharacterSpells from "../components/character/CharacterSpells";
import CharacterNotes from "../components/character/CharacterNotes";
import CharacterCreationForm from "../components/character/CharacterCreationForm";
import DiceRoller from "../components/DiceRoller";
import AttributesRadarChart from "../components/character/AttributesRadarChart";
import SkillDiceRoller from "../components/character/SkillDiceRoller";
import SidebarMenu from "../components/ui/sidebar-menu";
import darkImage from "../assets/dark.png";

const CharacterSheet = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDiceRoller, setShowDiceRoller] = useState(false);
  const [showHpDialog, setShowHpDialog] = useState<'add' | 'remove' | null>(null);
  const [hpValue, setHpValue] = useState("");
  const [movementSpeed, setMovementSpeed] = useState<string>("9 metros");
  
  // Determina a seção ativa baseada na rota
  const getActiveSection = () => {
    const path = location.pathname;
    if (path.includes('/equipment')) return 'equipment';
    if (path.includes('/spells')) return 'spells';
    if (path.includes('/grimoire')) return 'grimoire';
    return 'home';
  };
  
  const activeSection = getActiveSection();

  // Redireciona seções não desenvolvidas para a página de desenvolvimento
  useEffect(() => {
    if (activeSection === 'equipment' || activeSection === 'spells' || activeSection === 'grimoire') {
      navigate('/under-development');
    }
  }, [activeSection, navigate]);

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
      
      // Buscar deslocamento da raça
      try {
        const races = await api.getRaces();
        const raceData = races.find(r => {
          // Normalizar o nome da raça para comparação
          const normalizedRaceName = r.raca_subraca.replace(/\s*\([^)]*\)\s*/g, '').trim();
          return normalizedRaceName === response.character.race || r.raca_subraca === response.character.race;
        });
        if (raceData) {
          setMovementSpeed(raceData.deslocamento);
        }
      } catch (error) {
        console.error('Erro ao buscar deslocamento:', error);
      }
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

  const updateHP = async (newHP: number) => {
    if (!character) return;
    
    try {
      // Atualizar HP usando o endpoint de update
      await api.updateCharacter(character._id, {
        combat: {
          ...character.combat,
          currentHp: newHP
        }
      });
      
      setCharacter({ 
        ...character, 
        combat: {
          ...character.combat,
          currentHp: newHP
        }
      });
      
      toast({
        title: "HP atualizado",
        description: `HP atual: ${newHP}/${character.combat.maxHp}`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar HP",
        description: error.message,
      });
    }
  };

  const handleHpChange = (type: 'add' | 'remove' | 'full') => {
    if (!character) return;

    if (type === 'full') {
      updateHP(character.combat.maxHp);
      return;
    }

    setShowHpDialog(type);
  };

  const confirmHpChange = () => {
    if (!character || !hpValue) return;

    const value = parseInt(hpValue);
    if (isNaN(value) || value <= 0) {
      toast({
        variant: "destructive",
        title: "Valor inválido",
        description: "Digite um valor numérico positivo",
      });
      return;
    }

    let newHP = character.combat.currentHp;
    if (showHpDialog === 'add') {
      newHP = Math.min(character.combat.currentHp + value, character.combat.maxHp);
    } else if (showHpDialog === 'remove') {
      newHP = Math.max(character.combat.currentHp - value, 0);
    }

    updateHP(newHP);
    setShowHpDialog(null);
    setHpValue("");
  };

  const getModifier = (value: number) => {
    const mod = Math.floor((value - 10) / 2);
    return mod >= 0 ? `+${mod}` : mod.toString();
  };

  const getProficiencyBonus = (level: number) => {
    return Math.floor((level - 1) / 4) + 2;
  };

  // Mapeamento de IDs de perícias para nomes em português
  const skillIdToName: { [key: string]: string } = {
    'acrobatics': 'Acrobacia',
    'animal_handling': 'Lidar com Animais',
    'arcana': 'Arcanismo',
    'athletics': 'Atletismo',
    'deception': 'Enganação',
    'history': 'História',
    'insight': 'Intuição',
    'intimidation': 'Intimidação',
    'investigation': 'Investigação',
    'medicine': 'Medicina',
    'nature': 'Natureza',
    'perception': 'Percepção',
    'performance': 'Atuação',
    'persuasion': 'Persuasão',
    'religion': 'Religião',
    'sleight_of_hand': 'Prestidigitação',
    'stealth': 'Furtividade',
    'survival': 'Sobrevivência',
  };

  const getSkillModifierValue = (skillId: string, attributeValue: number): number => {
    const proficiencyBonus = character ? getProficiencyBonus(character.level) : 0;
    const hasProficiency = character?.skills?.includes(skillId) || false;
    const baseMod = Math.floor((attributeValue - 10) / 2);
    
    if (hasProficiency) {
      return baseMod + proficiencyBonus;
    }
    
    return baseMod;
  };

  const getSkillModifier = (skillId: string, attributeValue: number) => {
    const modifierValue = getSkillModifierValue(skillId, attributeValue);
    return modifierValue >= 0 ? `+${modifierValue}` : modifierValue.toString();
  };

  const hasSkillProficiency = (skillId: string): boolean => {
    return character?.skills?.includes(skillId) || false;
  };

  const hasSavingThrowProficiency = (attributeId: string): boolean => {
    return character?.savingThrows?.includes(attributeId) || false;
  };

  const getSavingThrowModifierValue = (attributeId: string, attributeValue: number): number => {
    const proficiencyBonus = character ? getProficiencyBonus(character.level) : 0;
    const hasProficiency = hasSavingThrowProficiency(attributeId);
    const baseMod = Math.floor((attributeValue - 10) / 2);
    
    if (hasProficiency) {
      return baseMod + proficiencyBonus;
    }
    
    return baseMod;
  };

  const getSavingThrowModifier = (attributeId: string, attributeValue: number) => {
    const modifierValue = getSavingThrowModifierValue(attributeId, attributeValue);
    return modifierValue >= 0 ? `+${modifierValue}` : modifierValue.toString();
  };

  const savingThrows = [
    { id: "strength", name: "Força", attribute: "FOR", value: character?.attributes.strength || 10 },
    { id: "dexterity", name: "Destreza", attribute: "DES", value: character?.attributes.dexterity || 10 },
    { id: "constitution", name: "Constituição", attribute: "CON", value: character?.attributes.constitution || 10 },
    { id: "intelligence", name: "Inteligência", attribute: "INT", value: character?.attributes.intelligence || 10 },
    { id: "wisdom", name: "Sabedoria", attribute: "SAB", value: character?.attributes.wisdom || 10 },
    { id: "charisma", name: "Carisma", attribute: "CAR", value: character?.attributes.charisma || 10 },
  ];

  const skills = [
    { id: "acrobatics", name: "Acrobacia", attribute: "DES", value: character?.attributes.dexterity || 10 },
    { id: "arcana", name: "Arcanismo", attribute: "INT", value: character?.attributes.intelligence || 10 },
    { id: "athletics", name: "Atletismo", attribute: "FOR", value: character?.attributes.strength || 10 },
    { id: "performance", name: "Atuação", attribute: "CAR", value: character?.attributes.charisma || 10 },
    { id: "deception", name: "Enganação", attribute: "CAR", value: character?.attributes.charisma || 10 },
    { id: "stealth", name: "Furtividade", attribute: "DES", value: character?.attributes.dexterity || 10 },
    { id: "history", name: "História", attribute: "INT", value: character?.attributes.intelligence || 10 },
    { id: "intimidation", name: "Intimidação", attribute: "CAR", value: character?.attributes.charisma || 10 },
    { id: "insight", name: "Intuição", attribute: "SAB", value: character?.attributes.wisdom || 10 },
    { id: "investigation", name: "Investigação", attribute: "INT", value: character?.attributes.intelligence || 10 },
    { id: "animal_handling", name: "Lidar com Animais", attribute: "SAB", value: character?.attributes.wisdom || 10 },
    { id: "medicine", name: "Medicina", attribute: "SAB", value: character?.attributes.wisdom || 10 },
    { id: "nature", name: "Natureza", attribute: "INT", value: character?.attributes.intelligence || 10 },
    { id: "perception", name: "Percepção", attribute: "SAB", value: character?.attributes.wisdom || 10 },
    { id: "persuasion", name: "Persuasão", attribute: "CAR", value: character?.attributes.charisma || 10 },
    { id: "sleight_of_hand", name: "Prestidigitação", attribute: "DES", value: character?.attributes.dexterity || 10 },
    { id: "religion", name: "Religião", attribute: "INT", value: character?.attributes.intelligence || 10 },
    { id: "survival", name: "Sobrevivência", attribute: "SAB", value: character?.attributes.wisdom || 10 },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  if (id === "new" || !character) {
    return <CharacterCreationForm />;
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Background Image */}
      <div 
        className="fixed inset-0 z-0 opacity-20"
        style={{
          backgroundImage: `url(${darkImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Sidebar Menu */}
        <SidebarMenu
          characterName={character.name}
          characterId={character._id}
          onDiceRollerToggle={() => setShowDiceRoller(!showDiceRoller)}
          showDiceRoller={showDiceRoller}
          activeSection={activeSection}
        />

        <div className="max-w-7xl mx-auto p-8 pt-20">
        {showDiceRoller && (
          <div className="mb-6">
            <DiceRoller />
          </div>
        )}

          {/* Home Section - Only show when activeSection is "home" */}
          {activeSection === "home" && (
            <>
          {/* Character Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Character Image */}
            <Card className="lg:col-span-1">
              <CardContent className="p-6">
                <div className="aspect-square rounded-lg overflow-hidden bg-muted mb-4">
                  <img 
                    src={character.appearanceUrl || character.avatarUrl || "/placeholder.svg"} 
                    alt={character.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-bold text-foreground">{character.name}</h3>
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-sm text-muted-foreground">
                      {character.class}
                    </p>
                    <span className="text-sm text-muted-foreground">•</span>
                    <p className="text-sm text-muted-foreground">
                      Nível {character.level}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => {
                        // Funcionalidade de upgrade será implementada depois
                        toast({
                          title: "Upgrade",
                          description: "Funcionalidade de upgrade em desenvolvimento",
                        });
                      }}
                      title="Upgrade de nível"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => {
                        // Funcionalidade de informação será implementada depois
                        toast({
                          title: "Informações",
                          description: "Funcionalidade de informações em desenvolvimento",
                        });
                      }}
                      title="Informações do personagem"
                    >
                      <Info className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Radar Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Atributos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <AttributesRadarChart character={character} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Icons Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Proficiência</p>
                  <p className="text-2xl font-bold text-foreground">+{getProficiencyBonus(character.level)}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Armadura</p>
                  <p className="text-2xl font-bold text-foreground">{character.combat.armorClass}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Footprints className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Deslocamento</p>
                  <p className="text-2xl font-bold text-foreground">{movementSpeed}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-destructive" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Pontos de Vida</p>
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-bold text-foreground">{character.combat.currentHp}/{character.combat.maxHp}</p>
                    <div className="flex gap-1 ml-auto">
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleHpChange('remove')}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleHpChange('add')}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 px-2" onClick={() => handleHpChange('full')}>
                        Full
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Saving Throws */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Salvaguardas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {savingThrows.map((savingThrow) => {
                  const hasProficiency = hasSavingThrowProficiency(savingThrow.id);
                  const modifierValue = getSavingThrowModifierValue(savingThrow.id, savingThrow.value);
                  
                  return (
                    <div 
                      key={savingThrow.id} 
                      className={`relative flex items-center justify-between p-3 rounded-lg transition-all hover:shadow-md ${
                        hasProficiency 
                          ? 'bg-primary/10 border-2 border-primary' 
                          : 'bg-muted/50 border-2 border-transparent'
                      }`}
                    >
                      <SkillDiceRoller
                        skillName={savingThrow.name}
                        modifier={modifierValue}
                      />
                      <div className="flex-1 ml-10">
                        <div className="flex items-center gap-2">
                          <p className={`font-medium ${hasProficiency ? 'text-primary' : 'text-foreground'}`}>
                            {savingThrow.name}
                          </p>
                          {hasProficiency && (
                            <span className="text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded">
                              Prof
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{savingThrow.attribute}</p>
                      </div>
                      <div className={`text-xl font-bold ${hasProficiency ? 'text-primary' : 'text-foreground'}`}>
                        {getSavingThrowModifier(savingThrow.id, savingThrow.value)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Skills */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Perícias</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {skills.map((skill) => {
                  const hasProficiency = hasSkillProficiency(skill.id);
                  const modifierValue = getSkillModifierValue(skill.id, skill.value);
                  
                  return (
                    <div 
                      key={skill.id} 
                      className={`relative flex items-center justify-between p-3 rounded-lg transition-all hover:shadow-md ${
                        hasProficiency 
                          ? 'bg-primary/10 border-2 border-primary' 
                          : 'bg-muted/50 border-2 border-transparent'
                      }`}
                    >
                      <SkillDiceRoller
                        skillName={skill.name}
                        modifier={modifierValue}
                      />
                      <div className="flex-1 ml-10">
                        <div className="flex items-center gap-2">
                          <p className={`font-medium ${hasProficiency ? 'text-primary' : 'text-foreground'}`}>
                            {skill.name}
                          </p>
                          {hasProficiency && (
                            <span className="text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded">
                              Prof
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{skill.attribute}</p>
                      </div>
                      <div className={`text-xl font-bold ${hasProficiency ? 'text-primary' : 'text-foreground'}`}>
                        {getSkillModifier(skill.id, skill.value)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
            </>
          )}

          {/* Section-specific content */}
          {activeSection === "equipment" && (
            <CharacterEquipment characterId={character._id} />
          )}

          {activeSection === "spells" && (
            <CharacterSpells characterId={character._id} />
          )}

          {activeSection === "grimoire" && (
            <CharacterNotes characterId={character._id} />
          )}
      </div>
      </div>

      {/* HP Dialog */}
      <Dialog open={showHpDialog !== null} onOpenChange={() => setShowHpDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {showHpDialog === 'add' ? 'Adicionar HP' : 'Remover HP'}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              type="number"
              placeholder="Digite o valor"
              value={hpValue}
              onChange={(e) => setHpValue(e.target.value)}
              min="1"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowHpDialog(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmHpChange}>
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CharacterSheet;
