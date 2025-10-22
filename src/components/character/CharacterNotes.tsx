import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

interface CharacterNotesProps {
  characterId: string;
}

const CharacterNotes = ({ characterId }: CharacterNotesProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Anotações
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileText className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Sistema de anotações em desenvolvimento...
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CharacterNotes;
