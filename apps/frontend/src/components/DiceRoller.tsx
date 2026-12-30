import { useTranslation } from "react-i18next";
import { number } from "@/i18n";
import { roll, dice } from "../../../../packages/domain/index.mjs";
import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Dices } from "lucide-react";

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
    <Card className="shadow-glow">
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
        <div className="grid grid-cols-3 md:grid-cols-7 gap-3 mb-6">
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
              className="h-16 flex flex-col items-center justify-center hover:shadow-glow transition-all"
            >
              <Dices className="h-5 w-5 mb-1" />
              <span className="text-sm font-bold">{dice.label}</span>
            </Button>
          ))}
        </div>

        {results.length > 0 && (
          <div className="space-y-4">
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
                  <Badge className="text-2xl px-6 py-2 bg-gradient-mystical">
                    {number(total)}
                  </Badge>
                </div>
              </div>
            )}
          </div>
        )}

        {results.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            {t("dice.select")}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DiceRoller;
