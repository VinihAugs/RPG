import { useTranslation } from "react-i18next";
import { term, number } from "@/i18n";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../lib/query";
import Editor from "../components/character/Editor";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, Character, CharacterPatch } from "../lib/api";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { ArrowLeft, Dices } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import CharacterStats from "../components/character/CharacterStats";
import CharacterCreationForm from "../components/character/CharacterCreationForm";
import DiceRoller from "../components/DiceRoller";

const CharacterSheet = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const query = useQuery({
    queryKey: ["characters", id],
    queryFn: ({ signal }) => api.getCharacter(id!, signal),
    enabled: id !== "new",
  });
  const character = query.data?.character;
  const save = useMutation({
    mutationFn: (data: CharacterPatch) =>
      api.updateCharacter(id!, { ...data, version: character?.__v ?? 0 }),
    onSuccess: (result) => {
      queryClient.setQueryData(["characters", id], result);

      queryClient.invalidateQueries({
        predicate: (q) =>
          q.queryKey[0] === "characters" && typeof q.queryKey[1] === "number",
      });
      toast({ title: t("sheet.saved") });
    },
    onError: (error) => toast({ variant: "destructive", title: error.message }),
  });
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
    experience: char.experience,
  });

  if (query.isError)
    return (
      <Button onClick={() => navigate("/characters")}>
        {t("sheet.unavailable")}
      </Button>
    );
  if (query.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div
          role="status"
          aria-label={t("common.loading")}
          className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"
        ></div>
      </div>
    );
  }

  if (id === "new" || !character) {
    return (
      <div className="min-h-screen bg-background p-3 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Button
            variant="outline"
            onClick={() => navigate("/characters")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("common.back")}
          </Button>

          <div className="mb-6">
            <h1 className="text-3xl font-bold bg-gradient-mystical bg-clip-text text-transparent mb-2">
              {t("characters.newTitle")}
            </h1>
            <p className="text-muted-foreground">{t("characters.newHint")}</p>
          </div>

          <CharacterCreationForm />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-lg">
        <div className="max-w-7xl mx-auto px-3 md:px-8 py-4">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <Button
                variant="outline"
                onClick={() => navigate("/characters")}
                size="sm"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("common.back")}
              </Button>
              <div>
                <h1 className="break-all text-2xl font-bold text-foreground">
                  {character.name}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {term("race", character.race)} •{" "}
                  {term("class", character.class)} • {t("sheet.level")}{" "}
                  {number(character.level)}
                </p>
              </div>
            </div>
            <Button
              aria-expanded={showDiceRoller}
              onClick={() => setShowDiceRoller(!showDiceRoller)}
              variant={showDiceRoller ? "default" : "outline"}
            >
              <Dices className="mr-2 h-4 w-4" />
              {t("sheet.dice")}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-3 md:p-8">
        {showDiceRoller && (
          <div className="mb-6">
            <DiceRoller />
          </div>
        )}

        <Tabs defaultValue="stats" className="w-full">
          <TabsList className="grid w-full h-auto grid-cols-2 sm:grid-cols-4 mb-6">
            <TabsTrigger value="stats">{t("sheet.stats")}</TabsTrigger>
            <TabsTrigger value="equipment">{t("sheet.equipment")}</TabsTrigger>
            <TabsTrigger value="spells">{t("sheet.spells")}</TabsTrigger>
            <TabsTrigger value="notes">{t("sheet.notes")}</TabsTrigger>
          </TabsList>

          <TabsContent value="stats">
            <Editor
              kind="stats"
              character={character}
              save={save.mutate}
              busy={save.isPending}
              key={character.updatedAt}
            />
            <CharacterStats character={transformCharacterForStats(character)} />
          </TabsContent>

          <TabsContent value="equipment">
            <Editor
              kind="equipment"
              character={character}
              save={save.mutate}
              busy={save.isPending}
              key={character.updatedAt}
            />
          </TabsContent>

          <TabsContent value="spells">
            <Editor
              kind="spells"
              character={character}
              save={save.mutate}
              busy={save.isPending}
              key={character.updatedAt}
            />
          </TabsContent>

          <TabsContent value="notes">
            <Editor
              kind="notes"
              character={character}
              save={save.mutate}
              busy={save.isPending}
              key={character.updatedAt}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CharacterSheet;
