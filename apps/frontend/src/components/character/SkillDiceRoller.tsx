import { useState } from "react";
import { Dices } from "lucide-react";

interface SkillDiceRollerProps {
  skillName: string;
  modifier: number;
  onRollComplete?: (result: number) => void;
}

const SkillDiceRoller = ({ skillName, modifier, onRollComplete }: SkillDiceRollerProps) => {
  const [isRolling, setIsRolling] = useState(false);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const rollDice = () => {
    if (isRolling) return;
    
    setIsRolling(true);
    setShowResult(false);
    setDiceValue(null);
    setTotal(null);

    // Animação de rolagem
    const rollInterval = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 20) + 1);
    }, 100);

    // Parar após 1 segundo e mostrar resultado final
    setTimeout(() => {
      clearInterval(rollInterval);
      const finalRoll = Math.floor(Math.random() * 20) + 1;
      const finalTotal = finalRoll + modifier;
      
      setDiceValue(finalRoll);
      setTotal(finalTotal);
      setIsRolling(false);
      setShowResult(true);
      
      if (onRollComplete) {
        onRollComplete(finalTotal);
      }

      // Esconder resultado após 5 segundos
      setTimeout(() => {
        setShowResult(false);
      }, 5000);
    }, 1000);
  };

  return (
    <>
      {isRolling && (
        <div className="fixed inset-0 flex items-center justify-center bg-background/90 z-50">
          <div className="text-center">
            <Dices className="h-16 w-16 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-lg font-semibold text-foreground">Rolando d20...</p>
            <p className="text-sm text-muted-foreground mt-2">{skillName}</p>
          </div>
        </div>
      )}
      
      {showResult && total !== null && diceValue !== null && (
        <div className="fixed inset-0 flex items-center justify-center bg-background/95 z-50">
          <div className="text-center p-8 bg-card border-2 border-primary rounded-lg shadow-2xl animate-in fade-in zoom-in max-w-md">
            <div className="text-6xl font-bold text-primary mb-4">{total}</div>
            <div className="text-lg text-muted-foreground mb-2">
              <span className="font-semibold text-foreground">{diceValue}</span> (d20) 
              {modifier >= 0 ? ` + ${modifier}` : ` ${modifier}`}
            </div>
            <div className="text-sm text-muted-foreground">{skillName}</div>
            <button
              onClick={() => setShowResult(false)}
              className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
      
      <button
        onClick={rollDice}
        disabled={isRolling}
        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-primary/10 transition-colors disabled:opacity-50"
        title="Rolar dado"
      >
        <Dices className="h-4 w-4 text-primary" />
      </button>
    </>
  );
};

export default SkillDiceRoller;
