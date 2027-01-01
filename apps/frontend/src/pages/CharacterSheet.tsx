import "../folio.css";
import { useTranslation } from "react-i18next";
import { term, number } from "@/i18n";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../lib/query";
import Editor from "../components/character/Editor";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, Character, CharacterPatch } from "../lib/api";
import { Button } from "../components/ui/button";
import traveler from "../assets/traveler.svg";
import { Progress } from "../components/ui/progress";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import {
  ArrowLeft,
  Dices,
  Heart,
  Shield,
  Star,
  BookOpen,
  Backpack,
  Scroll,
  WandSparkles,
} from "lucide-react";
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
      <div className="registry-width new-sheet">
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
            <h1 className="text-3xl mb-2">{t("characters.newTitle")}</h1>
            <p className="text-muted-foreground">{t("characters.newHint")}</p>
          </div>

          <CharacterCreationForm />
        </div>
      </div>
    );
  }

  const { currentHp, maxHp, armorClass } = character.combat;
  return (
    <main className="registry-width sheet">
      <div className="sheet-tools">
        <Button variant="outline" onClick={() => navigate("/characters")}>
          <ArrowLeft size={16} />
          {t("common.back")}
        </Button>
        <div className="rule" aria-hidden="true">
          ✦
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
      {showDiceRoller && <DiceRoller />}
      <div className="folio">
        <section className="profile">
          <h2 className="ribbon">{t("sheet.main")}</h2>
          <div className="likeness">
            <img
              src={character.avatarUrl || traveler}
              alt=""
              width="144"
              height="144"
            />
            <div>
              <h1>{character.name}</h1>
              <p>
                {term("race", character.race)} ·{" "}
                {term("class", character.class)}
              </p>
              <strong>
                {t("sheet.level")} {number(character.level)}
              </strong>
            </div>
          </div>
          <dl className="vitals">
            <div>
              <dt>
                <Heart />
                {t("sheet.hp")}
              </dt>
              <dd>
                {number(currentHp)} / {number(maxHp)}
                <Progress
                  aria-label={t("sheet.hp")}
                  value={(currentHp / maxHp) * 100}
                />
              </dd>
            </div>
            <div>
              <dt>
                <Shield />
                {t("sheet.armor")}
              </dt>
              <dd>{number(armorClass)}</dd>
            </div>
            <div>
              <dt>
                <Star />
                {t("sheet.xp")}
              </dt>
              <dd>{number(character.experience)} XP</dd>
            </div>
          </dl>
        </section>
        <Tabs defaultValue="stats" className="ledger">
          <TabsList className="ledger-tabs">
            <TabsTrigger value="stats">
              <BookOpen aria-hidden size={17} />
              {t("sheet.stats")}
            </TabsTrigger>
            <TabsTrigger value="equipment">
              <Backpack aria-hidden size={17} />
              {t("sheet.equipment")}
            </TabsTrigger>
            <TabsTrigger value="spells">
              <WandSparkles aria-hidden size={17} />
              {t("sheet.spells")}
            </TabsTrigger>
            <TabsTrigger value="notes">
              <Scroll aria-hidden size={17} />
              {t("sheet.notes")}
            </TabsTrigger>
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
    </main>
  );
};

export default CharacterSheet;
