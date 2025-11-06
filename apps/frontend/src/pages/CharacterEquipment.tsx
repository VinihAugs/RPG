import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { useToast } from "@/hooks/use-toast";
import { useCharacterCache } from "@/hooks/useCharacterCache";
import { Loader2, Sword, Package, Shield } from "lucide-react";
import creationBg from "@/assets/character-creation-bg.jpg";
import EquipmentChoiceComponent from "@/components/equipment/EquipmentChoice";
import FixedEquipmentComponent from "@/components/equipment/FixedEquipment";

interface CharacterData {
  name: string;
  race: string;
  class: string;
  subclass: string;
  level: number;
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
  avatarUrl: string;
  savingThrows: string[];
  skills: string[];
  languages: string[];
  background?: string;
  alignment?: string;
  gender?: string;
  age?: number;
  height?: string;
  weight?: string;
  eyes?: string;
  skin?: string;
  hair?: string;
  appearanceUrl?: string;
  personalityTraits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
}

const CharacterEquipmentSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const characterData = location.state as CharacterData;

  // Carregar dados do cache se não houver dados no state
  useEffect(() => {
    if (!characterData) {
      const cachedData = loadCharacterDataFromCache();
      if (cachedData) {
        // Redirecionar para a página de skills com dados do cache
        navigate("/character/skills", { state: cachedData, replace: true });
      } else {
        navigate("/character/new");
      }
    }
  }, [characterData, navigate]);

  if (!characterData) {
    return null; // Mostrar loading enquanto verifica cache
  }

  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [customEquipment, setCustomEquipment] = useState("");
  const [customItem, setCustomItem] = useState("");
  const [equipmentQuantities, setEquipmentQuantities] = useState<{ [key: string]: number }>({});
  const [itemQuantities, setItemQuantities] = useState<{ [key: string]: number }>({});
  
  // Novos estados para o sistema de equipamentos
  const [backgroundEquipment, setBackgroundEquipment] = useState<{
    choices: Array<{
      id: string;
      name: string;
      description: string;
      options: Array<{
        id: number;
        name: string;
        description: string;
      }>;
    }>;
    fixed: Array<{
      id: number;
      name: string;
      description: string;
    }>;
  } | null>(null);
  
  const [classEquipment, setClassEquipment] = useState<{
    choices: Array<{
      id: string;
      name: string;
      description: string;
      options: Array<{
        id: number;
        name: string;
        description: string;
      }>;
    }>;
    fixed: Array<{
      id: number;
      name: string;
      description: string;
    }>;
  } | null>(null);
  
  const [selectedChoices, setSelectedChoices] = useState<{ [key: string]: number }>({});
  const [expandedChoices, setExpandedChoices] = useState<{ [key: string]: boolean }>({});
  const [selectedFixedEquipment, setSelectedFixedEquipment] = useState<{ [key: number]: boolean }>({});
  const [fixedEquipmentQuantities, setFixedEquipmentQuantities] = useState<{ [key: number]: number }>({});
  const [fixedEquipmentInitialized, setFixedEquipmentInitialized] = useState<{ [key: number]: boolean }>({});
  const [selectedChoiceItems, setSelectedChoiceItems] = useState<{ [key: string]: boolean }>({});
  
  const [loadingBackground, setLoadingBackground] = useState(true);
  const [loadingClass, setLoadingClass] = useState(true);

  // Funções para o novo sistema de equipamentos
  const handleChoiceSelect = (choiceId: string, optionId: number) => {
    setSelectedChoices(prev => ({
      ...prev,
      [choiceId]: optionId
    }));
    
    // Automaticamente marcar como selecionado quando uma opção é escolhida
    setSelectedChoiceItems(prev => ({
      ...prev,
      [choiceId]: true
    }));
  };

  const handleChoiceToggle = (choiceId: string) => {
    setExpandedChoices(prev => ({
      ...prev,
      [choiceId]: !prev[choiceId]
    }));
  };

  const handleChoiceReset = (choiceId: string) => {
    // Resetar completamente a escolha
    setSelectedChoices(prev => {
      const newChoices = { ...prev };
      delete newChoices[choiceId];
      return newChoices;
    });
    
    setSelectedChoiceItems(prev => ({
      ...prev,
      [choiceId]: false
    }));
    
    setExpandedChoices(prev => ({
      ...prev,
      [choiceId]: true
    }));
  };

  const handleFixedEquipmentToggle = (equipmentId: number) => {
    // Equipamentos fixos não podem ser desmarcados
    if (fixedEquipmentInitialized[equipmentId]) {
      return; // Não permite desmarcar
    }
    
    // Apenas permite marcar se ainda não foi inicializado
    setSelectedFixedEquipment(prev => ({
      ...prev,
      [equipmentId]: true
    }));
    
    setFixedEquipmentQuantities(prev => ({
      ...prev,
      [equipmentId]: 1
    }));
  };

  const handleFixedEquipmentQuantityChange = (equipmentId: number, quantity: number) => {
    setFixedEquipmentQuantities(prev => ({
      ...prev,
      [equipmentId]: quantity
    }));
  };

  const handleChoiceItemToggle = (choiceId: string) => {
    setSelectedChoiceItems(prev => ({
      ...prev,
      [choiceId]: !prev[choiceId]
    }));
  };

  // Buscar equipamentos do antecedente
  useEffect(() => {
    const loadBackgroundEquipment = async () => {
      if (!characterData.background) {
        setLoadingBackground(false);
        return;
      }

      try {
        console.log('[equip] carregando antecedentes para', characterData.background);
        const backgroundData = await api.getBackgrounds();
        console.log('[equip] antecedentes recebidos', backgroundData?.length);
        const background = backgroundData.find(bg => 
          bg.nome_antecedente.toLowerCase() === characterData.background.toLowerCase()
        );
        console.log('[equip] antecedente correspondente', background);
        
        if (background) {
          const backgroundId = (background as any).id_antecedente ?? (background as any).id;
          if (!backgroundId) {
            console.warn('Antecedente encontrado, mas sem id_antecedente/id:', background);
          }
          const equipmentData = backgroundId ? await api.getEquipmentByBackground(backgroundId, background.nome_antecedente) : null;
          console.log('[equip] equipamentos do antecedente recebidos', equipmentData);
          if (equipmentData) {
            setBackgroundEquipment(equipmentData);
            
            // Inicializar equipamentos fixos como marcados
            const fixedIds = equipmentData.fixed.map(equipment => equipment.id);
            const initialFixed = {};
            const initialQuantities = {};
            const initialFlags = {};
            
            fixedIds.forEach(id => {
              initialFixed[id] = true;
              initialQuantities[id] = 1;
              initialFlags[id] = true;
            });
            
            setSelectedFixedEquipment(prev => ({ ...prev, ...initialFixed }));
            setFixedEquipmentQuantities(prev => ({ ...prev, ...initialQuantities }));
            setFixedEquipmentInitialized(prev => ({ ...prev, ...initialFlags }));
          }
        }
      } catch (error) {
        console.error("[equip] Erro ao carregar equipamentos do antecedente:", error);
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Erro ao carregar equipamentos do antecedente",
        });
      } finally {
        setLoadingBackground(false);
      }
    };

    loadBackgroundEquipment();
  }, [characterData.background, toast]);

  // Buscar equipamentos da classe
  useEffect(() => {
    const loadClassEquipment = async () => {
      if (!characterData.class) {
        setLoadingClass(false);
        return;
      }

      try {
        const classesData = await api.getClasses();
        const characterClass = classesData.find(cls => 
          cls.name_class.toLowerCase() === characterData.class?.toLowerCase()
        );
        
        if (characterClass) {
          const equipmentData = await api.getEquipmentByClass(characterClass.id);
          if (equipmentData) {
            setClassEquipment(equipmentData);
            
            // Inicializar equipamentos fixos como marcados
            const fixedIds = equipmentData.fixed.map(equipment => equipment.id);
            const initialFixed = {};
            const initialQuantities = {};
            const initialFlags = {};
            
            fixedIds.forEach(id => {
              initialFixed[id] = true;
              initialQuantities[id] = 1;
              initialFlags[id] = true;
            });
            
            setSelectedFixedEquipment(prev => ({ ...prev, ...initialFixed }));
            setFixedEquipmentQuantities(prev => ({ ...prev, ...initialQuantities }));
            setFixedEquipmentInitialized(prev => ({ ...prev, ...initialFlags }));
          }
        }
      } catch (error) {
        console.error("Erro ao carregar equipamentos da classe:", error);
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Erro ao carregar equipamentos da classe",
        });
      } finally {
        setLoadingClass(false);
      }
    };

    loadClassEquipment();
  }, [characterData.class, toast]);

  const toggleSelection = (
    item: string,
    selectedItems: string[],
    setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>,
    isEquipment: boolean = false
  ) => {
    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter((i) => i !== item));
      if (isEquipment) {
        setEquipmentQuantities(prev => {
          const newQuantities = { ...prev };
          delete newQuantities[item];
          return newQuantities;
        });
      } else {
        setItemQuantities(prev => {
          const newQuantities = { ...prev };
          delete newQuantities[item];
          return newQuantities;
        });
      }
    } else {
      setSelectedItems([...selectedItems, item]);
      if (isEquipment) {
        setEquipmentQuantities(prev => ({ ...prev, [item]: 1 }));
      } else {
        setItemQuantities(prev => ({ ...prev, [item]: 1 }));
      }
    }
  };

  const addCustomEquipment = () => {
    if (customEquipment.trim()) {
      setSelectedEquipment([...selectedEquipment, customEquipment.trim()]);
      setEquipmentQuantities(prev => ({ ...prev, [customEquipment.trim()]: 1 }));
      setCustomEquipment("");
    }
  };

  const addCustomItem = () => {
    if (customItem.trim()) {
      setSelectedItems([...selectedItems, customItem.trim()]);
      setItemQuantities(prev => ({ ...prev, [customItem.trim()]: 1 }));
      setCustomItem("");
    }
  };

  const updateEquipmentQuantity = (equipment: string, quantity: number | '') => {
    const safeQuantity = quantity === '' ? 1 : quantity;
    setEquipmentQuantities(prev => ({ ...prev, [equipment]: safeQuantity }));
  };

  const updateItemQuantity = (item: string, quantity: number | '') => {
    const safeQuantity = quantity === '' ? 1 : quantity;
    setItemQuantities(prev => ({ ...prev, [item]: safeQuantity }));
  };

  const calculateHP = () => {
    const constitutionMod = Math.floor((characterData.constitution - 10) / 2);
    const classHP: { [key: string]: number } = {
      "Bárbaro": 12,
      "Bardo": 8,
      "Clérigo": 8,
      "Druida": 8,
      "Guerreiro": 10,
      "Monge": 8,
      "Paladino": 10,
      "Patrulheiro": 10,
      "Ladino": 8,
      "Feiticeiro": 6,
      "Bruxo": 8,
      "Mago": 6,
    };
    return (classHP[characterData.class as keyof typeof classHP] || 8) + constitutionMod;
  };

  const calculateAC = () => {
    const dexterityMod = Math.floor((characterData.dexterity - 10) / 2);
    return 10 + dexterityMod;
  };

  // Hook para cache de dados
  const { saveCharacterDataToCache, loadCharacterDataFromCache } = useCharacterCache();

  const handleCreateCharacter = async () => {
    try {
      setLoading(true);

      // Coletar equipamentos das escolhas
      const choiceEquipment: Array<{
        name: string;
        type: string;
        description: string;
        quantity: number;
      }> = [];

      // Processar escolhas do antecedente
      if (backgroundEquipment?.choices) {
        backgroundEquipment.choices.forEach(choice => {
          const selectedOptionId = selectedChoices[choice.id];
          const isSelected = selectedChoiceItems[choice.id];
          if (selectedOptionId && isSelected) {
            const selectedOption = choice.options.find(opt => opt.id === selectedOptionId);
            if (selectedOption) {
              choiceEquipment.push({
                name: selectedOption.name,
                type: 'equipamento',
                description: selectedOption.description,
                quantity: 1
              });
            }
          }
        });
      }

      // Processar escolhas da classe
      if (classEquipment?.choices) {
        classEquipment.choices.forEach(choice => {
          const selectedOptionId = selectedChoices[choice.id];
          const isSelected = selectedChoiceItems[choice.id];
          if (selectedOptionId && isSelected) {
            const selectedOption = choice.options.find(opt => opt.id === selectedOptionId);
            if (selectedOption) {
              choiceEquipment.push({
                name: selectedOption.name,
                type: 'equipamento',
                description: selectedOption.description,
                quantity: 1
              });
            }
          }
        });
      }

      // Coletar equipamentos fixos selecionados
      const fixedEquipment: Array<{
        name: string;
        type: string;
        description: string;
        quantity: number;
      }> = [];

      // Processar equipamentos fixos do antecedente
      if (backgroundEquipment?.fixed) {
        backgroundEquipment.fixed.forEach(equipment => {
          if (selectedFixedEquipment[equipment.id]) {
            fixedEquipment.push({
              name: equipment.name,
              type: 'equipamento',
              description: equipment.description,
              quantity: fixedEquipmentQuantities[equipment.id] || 1
            });
          }
        });
      }

      // Processar equipamentos fixos da classe
      if (classEquipment?.fixed) {
        classEquipment.fixed.forEach(equipment => {
          if (selectedFixedEquipment[equipment.id]) {
            fixedEquipment.push({
              name: equipment.name,
              type: 'equipamento',
              description: equipment.description,
              quantity: fixedEquipmentQuantities[equipment.id] || 1
            });
          }
        });
      }

      // Coletar equipamentos customizados
      const customEquipmentList: Array<{
        name: string;
        type: string;
        description: string;
        quantity: number;
      }> = [];

      selectedEquipment.forEach(equipment => {
        customEquipmentList.push({
          name: equipment,
          type: 'equipamento',
          description: `Equipamento customizado: ${equipment}`,
          quantity: equipmentQuantities[equipment] || 1
        });
      });

      selectedItems.forEach(item => {
        customEquipmentList.push({
          name: item,
          type: 'item',
          description: `Item customizado: ${item}`,
          quantity: itemQuantities[item] || 1
        });
      });

      // Adicionar equipamentos customizados
      if (customEquipment.trim()) {
        customEquipmentList.push({
          name: customEquipment,
          type: 'equipamento',
          description: `Equipamento customizado: ${customEquipment}`,
          quantity: 1
        });
      }

      if (customItem.trim()) {
        customEquipmentList.push({
          name: customItem,
          type: 'item',
          description: `Item customizado: ${customItem}`,
          quantity: 1
        });
      }

      // Combinar todos os equipamentos
      const allEquipment = [...choiceEquipment, ...fixedEquipment, ...customEquipmentList];

      const characterDataWithEquipment = {
        ...characterData,
        equipment: allEquipment,
        items: allEquipment.filter(item => item.type === 'item')
      };

      // Função para normalizar a raça (remover variações como "(Padrão)", "(Drow)", etc.)
      // e mapear variações de nomes para os valores aceitos pelo backend
      const normalizeRace = (race: string): string => {
        // Remove padrões como "(Padrão)", "(Drow)", etc.
        let normalized = race.replace(/\s*\([^)]*\)\s*/g, '').trim();
        
        // Mapeamento de variações de nomes para valores aceitos pelo backend
        const raceMapping: { [key: string]: string } = {
          'Alto Elfo': 'Elfo Alto',
          'Halfling Pés Leves': 'Halfling Pés-Ligeiros',
          'Halfling Pés-Ligeiros': 'Halfling Pés-Ligeiros',
        };
        
        // Se houver mapeamento, usar o valor mapeado
        if (raceMapping[normalized]) {
          return raceMapping[normalized];
        }
        
        return normalized;
      };

      // Montar payload para criação no backend
      const payload = {
        name: characterData.name,
        race: normalizeRace(characterData.race),
        class: characterData.class,
        level: characterData.level,
        experience: 0,
        attributes: {
          strength: characterData.strength,
          dexterity: characterData.dexterity,
          constitution: characterData.constitution,
          intelligence: characterData.intelligence,
          wisdom: characterData.wisdom,
          charisma: characterData.charisma,
        },
        avatarUrl: characterData.avatarUrl,
        background: characterData.background,
        alignment: characterData.alignment,
        gender: characterData.gender,
        skills: characterData.skills || [],
        savingThrows: characterData.savingThrows || [],
        languages: characterData.languages || [],
        equipment: allEquipment,
      } as const;

      // Criar personagem
      const created = await api.createCharacter(payload);

      // Opcional: salvar com equipamentos no cache local para próxima tela
      saveCharacterDataToCache(characterDataWithEquipment);

      // Redirecionar para a ficha do personagem criado
      navigate(`/character/${created.character._id}`);
    } catch (error) {
      console.error("Erro ao processar equipamentos:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao criar personagem",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat p-6 relative"
      style={{ backgroundImage: `url(${creationBg})` }}
    >
      <div className="absolute inset-0 bg-background/85" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
            <Sword className="h-8 w-8 text-primary" />
            Equipamentos e Itens
          </h1>
          <p className="text-muted-foreground mt-2">
            Escolha os equipamentos e itens iniciais do seu personagem
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Equipamentos do Antecedente */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sword className="h-5 w-5" />
                Equipamentos do Antecedente
              </CardTitle>
              <CardDescription>
                Escolhas e equipamentos baseados no seu antecedente
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingBackground ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Carregando equipamentos...</span>
                </div>
              ) : backgroundEquipment ? (
                <>
                  {/* Escolhas do Antecedente */}
                  {backgroundEquipment.choices.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-sm text-muted-foreground">Escolhas</h4>
                      {backgroundEquipment.choices.map((choice) => (
                        <EquipmentChoiceComponent
                          key={choice.id}
                          choice={choice}
                          selectedOption={selectedChoices[choice.id] || null}
                          onSelect={handleChoiceSelect}
                          isExpanded={expandedChoices[choice.id] || false}
                          onToggle={handleChoiceToggle}
                          isSelected={selectedChoiceItems[choice.id] || false}
                          onToggleSelection={handleChoiceItemToggle}
                          onReset={handleChoiceReset}
                        />
                      ))}
                    </div>
                  )}

                  {/* Equipamentos Fixos do Antecedente */}
                  {backgroundEquipment.fixed.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-sm text-muted-foreground">Equipamentos Fixos</h4>
                      {backgroundEquipment.fixed.map((equipment) => (
                        <FixedEquipmentComponent
                          key={equipment.id}
                          equipment={equipment}
                          isSelected={selectedFixedEquipment[equipment.id] || false}
                          quantity={fixedEquipmentQuantities[equipment.id] || 1}
                          onToggle={handleFixedEquipmentToggle}
                          onQuantityChange={handleFixedEquipmentQuantityChange}
                          isDisabled={fixedEquipmentInitialized[equipment.id] || false}
                          hideQuantity={true}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nenhum equipamento disponível para este antecedente.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Equipamentos da Classe */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Equipamentos da Classe
              </CardTitle>
              <CardDescription>
                Escolhas e equipamentos baseados na sua classe
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingClass ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Carregando equipamentos...</span>
                </div>
              ) : classEquipment ? (
                <>
                  {/* Escolhas da Classe */}
                  {classEquipment.choices.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-sm text-muted-foreground">Escolhas</h4>
                      {classEquipment.choices.map((choice) => (
                        <EquipmentChoiceComponent
                          key={choice.id}
                          choice={choice}
                          selectedOption={selectedChoices[choice.id] || null}
                          onSelect={handleChoiceSelect}
                          isExpanded={expandedChoices[choice.id] || false}
                          onToggle={handleChoiceToggle}
                          isSelected={selectedChoiceItems[choice.id] || false}
                          onToggleSelection={handleChoiceItemToggle}
                          onReset={handleChoiceReset}
                        />
                      ))}
                    </div>
                  )}

                  {/* Equipamentos Fixos da Classe */}
                  {classEquipment.fixed.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-sm text-muted-foreground">Equipamentos Fixos</h4>
                      {classEquipment.fixed.map((equipment) => (
                        <FixedEquipmentComponent
                          key={equipment.id}
                          equipment={equipment}
                          isSelected={selectedFixedEquipment[equipment.id] || false}
                          quantity={fixedEquipmentQuantities[equipment.id] || 1}
                          onToggle={handleFixedEquipmentToggle}
                          onQuantityChange={handleFixedEquipmentQuantityChange}
                          isDisabled={fixedEquipmentInitialized[equipment.id] || false}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nenhum equipamento disponível para esta classe.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Equipamentos Personalizados */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Equipamentos Personalizados
              </CardTitle>
              <CardDescription>
                Adicione equipamentos e itens personalizados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Equipamentos Customizados */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm text-muted-foreground">Equipamentos</h4>
                {selectedEquipment.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    <p className="text-sm">Nenhum equipamento personalizado adicionado</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedEquipment.map((equipment) => (
                      <div key={equipment} className="flex items-center justify-between space-x-2 p-2 border rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`equipment-${equipment}`}
                            checked={selectedEquipment.includes(equipment)}
                            onCheckedChange={() =>
                              toggleSelection(equipment, selectedEquipment, setSelectedEquipment, true)
                            }
                          />
                          <Label htmlFor={`equipment-${equipment}`} className="cursor-pointer">
                            {equipment}
                          </Label>
                        </div>
                        {selectedEquipment.includes(equipment) && (
                          <div className="flex items-center space-x-2">
                            <Label htmlFor={`qty-${equipment}`} className="text-sm text-muted-foreground">
                              Qtd:
                            </Label>
                            <NumberInput
                              id={`qty-${equipment}`}
                              min={1}
                              max={99}
                              value={equipmentQuantities[equipment] || 1}
                              onChange={(value) => updateEquipmentQuantity(equipment, value)}
                              className="w-16"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div className="pt-2 border-t">
                  <Label htmlFor="custom-equipment" className="mb-2 block">
                    Adicionar Equipamento Personalizado
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="custom-equipment"
                      value={customEquipment}
                      onChange={(e) => setCustomEquipment(e.target.value)}
                      placeholder="Nome do equipamento"
                      onKeyPress={(e) => e.key === "Enter" && addCustomEquipment()}
                    />
                    <Button type="button" onClick={addCustomEquipment} size="sm">
                      Adicionar
                    </Button>
                  </div>
                </div>
              </div>

              {/* Itens Customizados */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm text-muted-foreground">Itens</h4>
                {selectedItems.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    <p className="text-sm">Nenhum item personalizado adicionado</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedItems.map((item) => (
                      <div key={item} className="flex items-center justify-between space-x-2 p-2 border rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`item-${item}`}
                            checked={selectedItems.includes(item)}
                            onCheckedChange={() =>
                              toggleSelection(item, selectedItems, setSelectedItems, false)
                            }
                          />
                          <Label htmlFor={`item-${item}`} className="cursor-pointer">
                            {item}
                          </Label>
                        </div>
                        {selectedItems.includes(item) && (
                          <div className="flex items-center space-x-2">
                            <Label htmlFor={`qty-item-${item}`} className="text-sm text-muted-foreground">
                              Qtd:
                            </Label>
                            <NumberInput
                              id={`qty-item-${item}`}
                              min={1}
                              max={99}
                              value={itemQuantities[item] || 1}
                              onChange={(value) => updateItemQuantity(item, value)}
                              className="w-16"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div className="pt-2 border-t">
                  <Label htmlFor="custom-item" className="mb-2 block">
                    Adicionar Item Personalizado
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="custom-item"
                      value={customItem}
                      onChange={(e) => setCustomItem(e.target.value)}
                      placeholder="Nome do item"
                      onKeyPress={(e) => e.key === "Enter" && addCustomItem()}
                    />
                    <Button type="button" onClick={addCustomItem} size="sm">
                      Adicionar
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Resumo */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Resumo do Personagem</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Nome:</span>
                <p className="font-semibold">{characterData.name}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Raça:</span>
                <p className="font-semibold">{characterData.race}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Classe:</span>
                <p className="font-semibold">{characterData.class}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Nível:</span>
                <p className="font-semibold">{characterData.level}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">HP Máximo:</span>
                <p className="font-semibold">{calculateHP()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Classe de Armadura:</span>
                <p className="font-semibold">{calculateAC()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Escolhas Feitas:</span>
                <p className="font-semibold">{Object.keys(selectedChoices).length}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Equipamentos Fixos:</span>
                <p className="font-semibold">{Object.values(selectedFixedEquipment).filter(Boolean).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Botões de Ação */}
        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={loading}>
            Voltar
          </Button>
          <Button onClick={handleCreateCharacter} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Próximo
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CharacterEquipmentSelection;
