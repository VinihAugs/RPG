import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { ArrowRight, Dices, Scroll, Backpack, BookOpen } from "lucide-react";
import heroBg from "../assets/citadel.svg?no-inline";

export default function Index() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const features = [
    [Scroll, t("common.sheets"), t("common.sheetsText")],
    [Dices, t("dice.roller"), t("common.diceText")],
    [Backpack, t("sheet.equipment"), t("common.gearHint")],
    [BookOpen, t("sheet.spells"), t("common.magicHint")],
  ] as const;
  return (
    <main className="portal">
      <section className="vista">
        <div
          className="bg-cover landscape"
          style={{ backgroundImage: `url("${heroBg}")` }}
        />
        <div className="registry-width">
          <div className="inscription" aria-hidden="true">
            <span />✦<span />
          </div>
          <h1>
            Arcane
            <br />
            <em>Registry</em>
          </h1>
          <p>{t("common.hero")}</p>
          <Button size="lg" onClick={() => navigate("/auth")}>
            {t("common.start")}
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </section>
      <div className="registry-width features">
        {features.map(([Icon, title, description]) => (
          <article key={title}>
            <div className="seal">
              <Icon aria-hidden />
            </div>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <div className="inscription" aria-hidden="true">
        <span />◆<span />
      </div>
    </main>
  );
}
