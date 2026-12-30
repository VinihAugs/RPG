import { useTranslation } from "react-i18next";
import { number } from "@/i18n";
import { modifier } from "../../../../../packages/domain/index.mjs";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";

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
  const { t } = useTranslation();
  const getModifier = (value: number) => {
    const mod = modifier(value);
    return mod >= 0 ? `+${mod}` : mod.toString();
  };

  const attributes = [
    { name: t("sheet.strength"), value: character.strength, key: "str" },
    { name: t("sheet.dexterity"), value: character.dexterity, key: "dex" },
    {
      name: t("sheet.constitution"),
      value: character.constitution,
      key: "con",
    },
    {
      name: t("sheet.intelligence"),
      value: character.intelligence,
      key: "int",
    },
    { name: t("sheet.wisdom"), value: character.wisdom, key: "wis" },
    { name: t("sheet.charisma"), value: character.charisma, key: "cha" },
  ];

  const hpPercentage = (character.current_hp / character.max_hp) * 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle>{t("sheet.main")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{t("sheet.hp")}</span>
              <span className="text-lg font-bold text-purple-300">
                {number(character.current_hp)} / {number(character.max_hp)}
              </span>
            </div>
            <Progress
              aria-label={t("sheet.hp")}
              value={hpPercentage}
              className="h-3"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t("sheet.armor")}</span>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {number(character.armor_class)}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t("sheet.xp")}</span>
            <Badge variant="outline" className="text-lg px-4 py-2">
              {number(character.experience)} XP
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
            <div className="text-4xl font-bold text-purple-300">
              {number(attr.value)}
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-secondary">
                {getModifier(attr.value)}
              </div>
              <div className="text-xs text-muted-foreground">
                {t("sheet.modifier")}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CharacterStats;
