import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface CharacterStatsProps {
  character: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
    max_hp: number;
    current_hp: number;
    armor_class: number;
    experience: number;
  };
}

const CharacterStats = ({ character }: CharacterStatsProps) => {
  const getModifier = (value: number) => {
    const mod = Math.floor((value - 10) / 2);
    return mod >= 0 ? `+${mod}` : mod.toString();
  };

  const attributes = [
    { name: "Força", value: character.strength, key: "str" },
    { name: "Destreza", value: character.dexterity, key: "dex" },
    { name: "Constituição", value: character.constitution, key: "con" },
    { name: "Inteligência", value: character.intelligence, key: "int" },
    { name: "Sabedoria", value: character.wisdom, key: "wis" },
    { name: "Carisma", value: character.charisma, key: "cha" },
  ];

  const hpPercentage = (character.current_hp / character.max_hp) * 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle>Status Principal</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Pontos de Vida</span>
              <span className="text-lg font-bold text-primary">
                {character.current_hp} / {character.max_hp}
              </span>
            </div>
            <Progress value={hpPercentage} className="h-3" />
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Classe de Armadura</span>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {character.armor_class}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Experiência</span>
            <Badge variant="outline" className="text-lg px-4 py-2">
              {character.experience} XP
            </Badge>
          </div>
        </CardContent>
      </Card>

      {attributes.map((attr) => (
        <Card key={attr.key} className="hover:shadow-glow transition-all">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {attr.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-4xl font-bold text-primary">{attr.value}</div>
            <div className="text-right">
              <div className="text-2xl font-bold text-secondary">
                {getModifier(attr.value)}
              </div>
              <div className="text-xs text-muted-foreground">modificador</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CharacterStats;
