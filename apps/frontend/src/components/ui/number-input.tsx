import React, { useState } from "react";
import { Input } from "./input";
import { Button } from "./button";
import { ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: number | '';
  onChange: (value: number | '') => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ value, onChange, min = 0, max = 100, step = 1, disabled = false, className, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    const handleIncrement = () => {
      if (disabled) return;
      const currentValue = value === '' ? min : value;
      if (currentValue < max) {
        const newValue = Math.min(currentValue + step, max);
        onChange(newValue);
      }
    };

    const handleDecrement = () => {
      if (disabled) return;
      const currentValue = value === '' ? min : value;
      if (currentValue > min) {
        const newValue = Math.max(currentValue - step, min);
        onChange(newValue);
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      if (inputValue === '') {
        onChange('');
        return;
      }
      
      const numValue = parseInt(inputValue, 10);
      if (!isNaN(numValue)) {
        const clampedValue = Math.min(Math.max(numValue, min), max);
        onChange(clampedValue);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleIncrement();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleDecrement();
      }
    };

    return (
      <div className={cn("relative flex items-center", className)}>
        <Input
          ref={ref}
          type="number"
          value={value === '' ? '' : value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className={cn(
            "pr-20 text-center font-semibold",
            isFocused && "ring-2 ring-primary/50",
            className
          )}
          {...props}
        />
        
        {/* Botões de incremento/decremento personalizados */}
        <div className="absolute right-2 flex flex-col gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleIncrement}
            disabled={disabled || (typeof value === 'number' && value >= max) || (value === '' && min >= max)}
            className="h-4 w-4 p-0 hover:bg-primary/20 hover:text-primary"
          >
            <ChevronUp className="h-3 w-3" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDecrement}
            disabled={disabled || (typeof value === 'number' && value <= min) || value === ''}
            className="h-4 w-4 p-0 hover:bg-primary/20 hover:text-primary"
          >
            <ChevronDown className="h-3 w-3" />
          </Button>
        </div>
      </div>
    );
  }
);

NumberInput.displayName = "NumberInput";

export { NumberInput };
