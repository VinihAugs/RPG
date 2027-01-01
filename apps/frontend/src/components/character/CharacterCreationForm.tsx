import { useTranslation } from "react-i18next";
import { term } from "@/i18n";
import {
  combat,
  races as names,
  classes as types,
} from "../../../../../packages/domain/index.mjs";
import { queryClient } from "../../lib/query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useToast } from "../../hooks/use-toast";
import { Loader2, Sparkles } from "lucide-react";

const CharacterCreationForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    race: "",
    class: "",
    level: 1,
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
  });

  const races = names.map((raca_subraca, id) => ({ raca_subraca, id }));
  const classes = types.map((name_class, id) => ({ name_class, id }));
  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const stats = combat(formData.class, formData);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { character } = await api.createCharacter({
        name: formData.name,
        race: formData.race,
        class: formData.class,
        level: formData.level,
        attributes: {
          strength: formData.strength,
          dexterity: formData.dexterity,
          constitution: formData.constitution,
          intelligence: formData.intelligence,
          wisdom: formData.wisdom,
          charisma: formData.charisma,
        },
      });

      toast({
        title: t("characters.created"),
        description: t("characters.added", { name: formData.name }),
      });

      await queryClient.invalidateQueries({ queryKey: ["characters"] });
      navigate(`/character/${character._id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("characters.createError"),
        description:
          error instanceof Error ? error.message : t("common.unexpected"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="creation" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {t("characters.basics")}
            </CardTitle>
            <CardDescription>{t("characters.basicsHint")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("characters.characterName")}</Label>
              <Input
                id="name"
                maxLength={50}
                placeholder={t("characters.example")}
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="race">{t("characters.raceRequired")}</Label>
              <Select
                value={formData.race}
                onValueChange={(value) => handleInputChange("race", value)}
                required
              >
                <SelectTrigger id="race" aria-label={t("characters.race")}>
                  <SelectValue placeholder={t("characters.selectRace")} />
                </SelectTrigger>
                <SelectContent>
                  {races.map((race) => (
                    <SelectItem key={race.id} value={race.raca_subraca}>
                      {term("race", race.raca_subraca)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="class">{t("characters.classRequired")}</Label>
              <Select
                value={formData.class}
                onValueChange={(value) => handleInputChange("class", value)}
                required
              >
                <SelectTrigger id="class" aria-label={t("characters.class")}>
                  <SelectValue placeholder={t("characters.selectClass")} />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.name_class}>
                      {term("class", cls.name_class)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">{t("characters.initial")}</Label>
              <Input
                id="level"
                required
                type="number"
                min="1"
                max="20"
                value={formData.level}
                onChange={(e) =>
                  handleInputChange("level", parseInt(e.target.value))
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("characters.abilities")}</CardTitle>
            <CardDescription>{t("characters.abilitiesHint")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "strength", label: t("sheet.strength") },
              { key: "dexterity", label: t("sheet.dexterity") },
              { key: "constitution", label: t("sheet.constitution") },
              { key: "intelligence", label: t("sheet.intelligence") },
              { key: "wisdom", label: t("sheet.wisdom") },
              { key: "charisma", label: t("sheet.charisma") },
            ].map((attr) => (
              <div
                key={attr.key}
                className="grid grid-cols-2 gap-4 items-center"
              >
                <Label htmlFor={attr.key}>{attr.label}</Label>
                <Input
                  id={attr.key}
                  required
                  type="number"
                  min="1"
                  max="30"
                  value={formData[attr.key as keyof typeof formData]}
                  onChange={(e) =>
                    handleInputChange(attr.key, parseInt(e.target.value))
                  }
                  className="text-center"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("characters.computed")}</CardTitle>
            <CardDescription>{t("characters.computedHint")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">
                  {t("sheet.hp")}
                </div>
                <div className="text-3xl font-bold text-primary">
                  {formData.class ? stats.maxHp : "?"}
                </div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">
                  {t("sheet.armor")}
                </div>
                <div className="text-3xl font-bold text-secondary">
                  {stats.armorClass}
                </div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">
                  {t("characters.initialXP")}
                </div>
                <div className="text-3xl font-bold text-accent">0 XP</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap justify-end gap-4 mt-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/characters")}
          disabled={loading}
        >
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t("characters.create")}
        </Button>
      </div>
    </form>
  );
};

export default CharacterCreationForm;
