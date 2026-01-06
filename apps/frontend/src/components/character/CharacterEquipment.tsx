import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Sword, Package, ShoppingBag, Loader2 } from "lucide-react";
import { api, Character } from "../../lib/api";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";

interface CharacterEquipmentProps {
  characterId: string;
  character?: Character;
}

interface PurchasedItem {
  _id: string;
  name: string;
  index: string;
  price: number;
  quantity: number;
  category: string;
  sold: boolean;
  createdAt: string;
}

const CharacterEquipment = ({ characterId, character }: CharacterEquipmentProps) => {
  const [purchasedItems, setPurchasedItems] = useState<PurchasedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [characterEquipment, setCharacterEquipment] = useState<any[]>([]);

  // Carregar equipamentos do personagem quando character mudar
  useEffect(() => {
    if (character?.equipment) {
      console.log('Equipamentos do personagem:', character.equipment);
      setCharacterEquipment(character.equipment);
    } else {
      console.log('Personagem sem equipamentos ou personagem não carregado');
      setCharacterEquipment([]);
    }
  }, [character]);

  // Carregar equipamentos do personagem quando character mudar
  useEffect(() => {
    if (character?.equipment) {
      console.log('Equipamentos do personagem recebidos:', character.equipment);
      setCharacterEquipment(character.equipment);
    } else {
      console.log('Personagem sem equipamentos ou personagem não carregado. Character:', character);
      setCharacterEquipment([]);
    }
  }, [character]);

  useEffect(() => {
    const loadPurchasedItems = async () => {
      try {
        setLoading(true);
        const response = await api.getPurchasedItems(characterId, false);
        console.log('Itens comprados recebidos:', response.items);
        setPurchasedItems(response.items || []);
      } catch (error: any) {
        console.error('Erro ao carregar itens comprados:', error);
      } finally {
        setLoading(false);
      }
    };

    if (characterId) {
      loadPurchasedItems();
    }
  }, [characterId]);

  const allItems = [
    ...characterEquipment.map((eq) => ({
      name: eq.name,
      type: eq.type,
      description: eq.description,
      quantity: eq.quantity,
      source: 'character' as const,
    })),
    ...purchasedItems.map((item) => ({
      name: item.name,
      type: item.category || 'Item',
      description: '',
      quantity: item.quantity,
      source: 'purchased' as const,
      price: item.price,
    })),
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sword className="h-5 w-5" />
            Equipamentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Carregando equipamentos...</span>
            </div>
          ) : allItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-16 w-16 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Nenhum equipamento encontrado.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Adicione equipamentos durante a criação do personagem ou compre itens na wallet.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Equipamentos do Registro */}
              {characterEquipment.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold">Equipamentos Iniciais</h3>
                    <Badge variant="secondary">{characterEquipment.length}</Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {characterEquipment.map((eq, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{eq.name}</h4>
                              {eq.quantity > 1 && (
                                <Badge variant="outline">x{eq.quantity}</Badge>
                              )}
                            </div>
                            {eq.type && (
                              <p className="text-sm text-muted-foreground mb-1">
                                Tipo: {eq.type}
                              </p>
                            )}
                            {eq.description && (
                              <p className="text-sm text-muted-foreground">
                                {eq.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Separador se houver ambos */}
              {characterEquipment.length > 0 && purchasedItems.length > 0 && (
                <Separator />
              )}

              {/* Itens Comprados */}
              {purchasedItems.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold">Itens Comprados</h3>
                    <Badge variant="secondary">{purchasedItems.length}</Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {purchasedItems.map((item) => (
                      <Card key={item._id} className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{item.name}</h4>
                              {item.quantity > 1 && (
                                <Badge variant="outline">x{item.quantity}</Badge>
                              )}
                            </div>
                            {item.category && (
                              <p className="text-sm text-muted-foreground mb-1">
                                Categoria: {item.category}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">
                              Comprado por {item.price} PO
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CharacterEquipment;
