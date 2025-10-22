import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dices } from "lucide-react";

const DiceRoller = () => {
  const [results, setResults] = useState<number[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [rolling, setRolling] = useState(false);

  const diceTypes = [
    { sides: 4, label: "d4" },
    { sides: 6, label: "d6" },
    { sides: 8, label: "d8" },
    { sides: 10, label: "d10" },
    { sides: 12, label: "d12" },
    { sides: 20, label: "d20" },
    { sides: 100, label: "d100" },
  ];

  const rollDice = (sides: number, quantity: number = 1) => {
    setRolling(true);
    const rolls: number[] = [];
    
    for (let i = 0; i < quantity; i++) {
      rolls.push(Math.floor(Math.random() * sides) + 1);
    }

    setTimeout(() => {
      setResults(rolls);
      setTotal(rolls.reduce((sum, roll) => sum + roll, 0));
      setRolling(false);
    }, 500);
  };

  return (
    <Card className="shadow-glow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dices className="h-5 w-5" />
          Rolador de Dados
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 md:grid-cols-7 gap-3 mb-6">
          {diceTypes.map((dice) => (
            <Button
              key={dice.sides}
              onClick={() => rollDice(dice.sides)}
              disabled={rolling}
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
                  {result}
                </Badge>
              ))}
            </div>
            
            {results.length > 1 && (
              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium">Total:</span>
                  <Badge className="text-2xl px-6 py-2 bg-gradient-mystical">
                    {total}
                  </Badge>
                </div>
              </div>
            )}
          </div>
        )}

        {results.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Selecione um dado para começar a rolar
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DiceRoller;
