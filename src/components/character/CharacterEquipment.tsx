import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sword } from "lucide-react";

interface CharacterEquipmentProps {
  characterId: string;
}

const CharacterEquipment = ({ characterId }: CharacterEquipmentProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sword className="h-5 w-5" />
          Equipamentos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Sword className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Sistema de equipamentos em desenvolvimento...
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CharacterEquipment;
