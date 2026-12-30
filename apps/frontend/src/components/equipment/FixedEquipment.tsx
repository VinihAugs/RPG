import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Package } from "lucide-react";

interface FixedEquipment {
  id: number;
  name: string;
  description: string;
}

interface FixedEquipmentProps {
  equipment: FixedEquipment;
  isSelected: boolean;
  quantity: number;
  onToggle: (equipmentId: number) => void;
  onQuantityChange: (equipmentId: number, quantity: number) => void;
  isDisabled?: boolean;
  hideQuantity?: boolean;
}

const FixedEquipmentComponent = ({
  equipment,
  isSelected,
  quantity,
  onToggle,
  onQuantityChange,
  isDisabled = false,
  hideQuantity = false
}: FixedEquipmentProps) => {
  // Equipamentos que não devem ter campo de quantidade (são únicos)
  const uniqueItems = [
    'grimório', 'grimorio', 'livro', 'foco', 'símbolo', 'simbolo', 
    'armadura', 'escudo', 'kit', 'pacote', 'ferramentas'
  ];
  
  const isUniqueItem = uniqueItems.some(item => 
    equipment.name.toLowerCase().includes(item)
  );

  return (
    <Card className={`w-full transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Checkbox
              id={`fixed-${equipment.id}`}
              checked={isSelected}
              onCheckedChange={() => onToggle(equipment.id)}
              disabled={isDisabled}
            />
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-4 w-4" />
                {equipment.name}
              </CardTitle>
              <CardDescription className="text-sm">
                {equipment.description}
              </CardDescription>
            </div>
          </div>
          {isSelected && !isUniqueItem && !hideQuantity && (
            <div className="flex items-center gap-2">
              <Label htmlFor={`qty-fixed-${equipment.id}`} className="text-sm text-muted-foreground">
                Qtd:
              </Label>
              <NumberInput
                id={`qty-fixed-${equipment.id}`}
                min={1}
                max={99}
                value={quantity}
                onChange={(value) => onQuantityChange(equipment.id, value === '' ? 1 : value)}
                className="w-16"
              />
            </div>
          )}
        </div>
      </CardHeader>
    </Card>
  );
};

export default FixedEquipmentComponent;
