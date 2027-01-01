import { useTranslation } from "react-i18next";
import { number } from "@/i18n";
import { roll, dice } from "../../../../packages/domain/index.mjs";
import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Dices } from "lucide-react";

function Gem({ sides }: { sides: number }) {
  const outline =
    sides === 4
      ? "M24 4 45 42H3Z"
      : sides === 6
        ? "M24 2 44 12V36L24 46 4 36V12Z"
        : sides === 8
          ? "M24 2 45 24 24 46 3 24Z"
          : sides === 10 || sides === 100
            ? "M24 2 44 19 39 35 24 46 9 35 4 19Z"
            : "M24 2 43 13 44 35 24 46 4 35 5 13Z";
  const facets =
    sides === 4
      ? "M24 4V29L3 42M24 29 45 42"
      : sides === 6
        ? "M4 12 24 22 44 12M24 22V46"
        : sides === 8
          ? "M24 2V46M3 24H45"
          : "M5 13 24 9 43 13 37 33 24 46 11 33ZM24 9 11 33H37ZM4 35 11 33M37 33 44 35";
  return (
    <svg
      className="gem"
      aria-hidden="true"
      viewBox="0 0 48 48"
      stroke="currentColor"
      strokeLinejoin="round"
    >
      <path fill="#3a2839" strokeWidth="2" d={outline} />
      <path fill="none" d={facets} />
    </svg>
  );
}

const DiceRoller = () => {
  const { t } = useTranslation();
  const [results, setResults] = useState<number[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [rolling, setRolling] = useState(false);

  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const diceTypes = dice.map((sides) => ({ sides, label: "d" + sides }));
  const [amount, count] = useState("1"),
    [offset, modify] = useState("0");
  const quantity = Number(amount),
    bonus = Number(offset);
  const rollDice = (sides: number) => {
    const { rolls, total } = roll(sides, quantity, bonus);
    setRolling(true);
    timer.current = window.setTimeout(
      () => {
        setResults(rolls);
        setTotal(total);
        setRolling(false);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500,
    );
  };

  return (
    <Card className="dice-tray">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dices className="h-5 w-5" />
          {t("dice.roller")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-4 mb-4">
          <label>
            {t("dice.quantity")}{" "}
            <input
              className="bg-background w-16"
              type="number"
              min={1}
              max={20}
              value={amount}
              onChange={(e) => count(e.target.value)}
            />
          </label>
          <label>
            {t("dice.modifier")}{" "}
            <input
              className="bg-background w-16"
              type="number"
              min={-100}
              max={100}
              value={offset}
              onChange={(e) => modify(e.target.value)}
            />
          </label>
        </div>
        <div className="dice-line">
          {diceTypes.map((dice) => (
            <Button
              key={dice.sides}
              onClick={() => rollDice(dice.sides)}
              disabled={
                rolling ||
                !offset ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 20 ||
                !Number.isInteger(bonus) ||
                Math.abs(bonus) > 100
              }
              variant="outline"
              className="die"
            >
              <Gem sides={dice.sides} />
              <span className="text-sm font-bold">{dice.label}</span>
            </Button>
          ))}
        </div>

        {results.length > 0 && (
          <div className="dice-result">
            <div className="flex flex-wrap gap-2">
              {results.map((result, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="text-lg px-4 py-2 animate-in fade-in zoom-in"
                >
                  {number(result)}
                </Badge>
              ))}
            </div>

            {results.length > 0 && (
              <div role="status" className="pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium">{t("dice.total")}</span>
                  <Badge className="text-2xl px-6 py-2">{number(total)}</Badge>
                </div>
              </div>
            )}
          </div>
        )}

        {results.length === 0 && (
          <div className="text-center py-3 text-muted-foreground">
            {t("dice.select")}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DiceRoller;
