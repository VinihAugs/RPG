import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, ChevronRight, Package } from "lucide-react";

interface EquipmentOption {
  id: number;
  name: string;
  description: string;
  type?: string;
}

interface EquipmentChoice {
  id: string;
  name: string;
  description: string;
  options: EquipmentOption[];
}

interface EquipmentChoiceProps {
  choice: EquipmentChoice;
  selectedOption: number | null;
  onSelect: (choiceId: string, optionId: number) => void;
  isExpanded: boolean;
  onToggle: (choiceId: string) => void;
  isSelected: boolean;
  onToggleSelection: (choiceId: string) => void;
  onReset: (choiceId: string) => void;
}

const EquipmentChoiceComponent = ({
  choice,
  selectedOption,
  onSelect,
  isExpanded,
  onToggle,
  isSelected,
  onToggleSelection,
  onReset
}: EquipmentChoiceProps) => {
  const selectedItem = selectedOption ? choice.options.find(opt => opt.id === selectedOption) : null;

  // Se uma opção foi selecionada, mostrar como equipamento fixo
  if (selectedOption && selectedItem) {
    return (
      <Card className={`w-full transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Checkbox
                id={`choice-${choice.id}`}
                checked={isSelected}
                onCheckedChange={() => onToggleSelection(choice.id)}
              />
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  {selectedItem.name}
                </CardTitle>
                <CardDescription className="text-sm">
                  {selectedItem.description}
                </CardDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onReset(choice.id);
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              Alterar
            </Button>
          </div>
        </CardHeader>
      </Card>
    );
  }

  // Se nenhuma opção foi selecionada, mostrar as opções
  return (
    <Card className="w-full">
      <CardHeader 
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => onToggle(choice.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="text-lg">{choice.name}</CardTitle>
          </div>
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </div>
        <CardDescription>{choice.description}</CardDescription>
      </CardHeader>
      
      {isExpanded && (
        <CardContent>
          <RadioGroup
            value={selectedOption?.toString() || ""}
            onValueChange={(value) => onSelect(choice.id, parseInt(value))}
            className="space-y-3"
          >
            {choice.options.map((option) => (
              <div key={option.id} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                <RadioGroupItem value={option.id.toString()} id={`${choice.id}-${option.id}`} className="mt-1" />
                <div className="flex-1">
                  <Label 
                    htmlFor={`${choice.id}-${option.id}`} 
                    className="cursor-pointer font-medium"
                  >
                    {option.name}
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {option.description}
                  </p>
                  {option.type && (
                    <Badge variant="outline" className="mt-2">
                      {option.type}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      )}
    </Card>
  );
};

export default EquipmentChoiceComponent;
