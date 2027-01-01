import { useTranslation } from "react-i18next";
import { number } from "@/i18n";
import { modifier } from "../../../../../packages/domain/index.mjs";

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

  return (
    <section className="parchment">
      <h2>{t("characters.abilities")}</h2>
      <div aria-hidden="true" className="rule">
        ◆
      </div>
      <dl className="abilities">
        {attributes.map((attr) => (
          <div key={attr.key}>
            <dt>{attr.name}</dt>
            <dd>
              {number(attr.value)}
              <span>
                <span className="sr-only">{t("sheet.modifier")} </span>
                {getModifier(attr.value)}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
export default CharacterStats;
