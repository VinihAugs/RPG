import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

interface CharacterSpellsProps {
  characterId: string;
}

const CharacterSpells = ({ characterId }: CharacterSpellsProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          Magias
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Sparkles className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Sistema de magias em desenvolvimento...
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CharacterSpells;
