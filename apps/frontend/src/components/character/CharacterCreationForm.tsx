import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { calculateBaseArmorClass, getArmorRuleInfo } from "../../lib/armorUtils";
import { getAttackInfo, calculateAttackModifier, getAttributeValue } from "../../lib/attackUtils";
import { getAttributeLimit, getSpecificAttributeLimit } from "../../lib/attributeUtils";
import { 
  AttributeGenerationMethod, 
  STANDARD_ARRAY, 
  TOTAL_POINT_BUY_POINTS,
  calculateAttributeCost,
  getRemainingPoints,
  canIncreaseAttribute,
  canDecreaseAttribute,
  getIncreaseCost,
  getDecreaseCost
} from "../../lib/attributeGenerationUtils";
import { calculateHitPoints, HitPointsInfo } from "../../lib/hitPointsUtils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { NumberInput } from "../ui/number-input";
import { Label } from "../ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useToast } from "../../hooks/use-toast";
import { Loader2, Sparkles, Upload } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import creationBg from "../../assets/character-creation-bg.jpg";
import { classAvatars } from "../../assets/class-avatars";

const CharacterCreationForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [classesLoading, setClassesLoading] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [basicInfoSaved, setBasicInfoSaved] = useState(false);
  const [attributeGenerationMethod, setAttributeGenerationMethod] = useState<AttributeGenerationMethod | null>(null);
  const [standardArrayUsed, setStandardArrayUsed] = useState<{ [key: string]: boolean }>({});
  const [remainingPoints, setRemainingPoints] = useState(TOTAL_POINT_BUY_POINTS);
  const [formData, setFormData] = useState({
    name: "",
    race: "",
    class: "",
    subclass: "",
    gender: "",
    background: "",
    level: 1,
    strength: 8,
    dexterity: 8,
    constitution: 8,
    intelligence: 8,
    wisdom: 8,
    charisma: 8,
  });

  const [races, setRaces] = useState<{ id: number; raca_subraca: string; deslocamento: string; bonus_pv_por_nivel_racial: number }[]>([]);
  const [classes, setClasses] = useState<{ id: number; name_class: string }[]>([]);
  const [backgrounds, setBackgrounds] = useState<{ id_antecedente: number; nome_antecedente: string; prof_pericias: string; prof_ferramentas_idiomas: string; caracteristica_especial: string; equipamento: string }[]>([]);
  const [availableSubclasses, setAvailableSubclasses] = useState<{ id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number }[]>([]);
  const [allSubclasses, setAllSubclasses] = useState<{ id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number }[]>([]);
  const [classData, setClassData] = useState<{ dado_vida: number } | null>(null);
  const [raceData, setRaceData] = useState<{ bonus_pv_por_nivel_racial: number } | null>(null);
  const [hitPointsInfo, setHitPointsInfo] = useState<HitPointsInfo | null>(null);

  const loadHitPointsData = useCallback(async () => {
    if (!formData.class || !formData.race) {
      setClassData(null);
      setRaceData(null);
      setHitPointsInfo(null);
      return;
    }

    try {
      const [classDataResult, raceDataResult] = await Promise.all([
        api.getClassData(formData.class),
        api.getRaceData(formData.race)
      ]);

      setClassData(classDataResult);
      setRaceData(raceDataResult);

      if (classDataResult && raceDataResult) {
        const hpInfo = calculateHitPoints(
          formData.class,
          formData.race,
          formData.subclass,
          classDataResult,
          raceDataResult
        );
        setHitPointsInfo(hpInfo);
      }
    } catch (error) {
      console.error('Erro ao carregar dados de pontos de vida:', error);
    }
  }, [formData.class, formData.race, formData.subclass]);

  const loadSubclassesForClass = useCallback(async (className: string, characterLevel: number = 1) => {
    try {
      const selectedClass = classes.find(cls => cls.name_class === className);
      
      if (!selectedClass) {
        setAvailableSubclasses([]);
        setAllSubclasses([]);
        return;
      }

      const subclasses = await api.getSubclassesByClass(selectedClass.id);
      
      setAllSubclasses(subclasses);
      
      const availableSubclasses = subclasses.filter(subclass => 
        characterLevel >= subclass.nivel_escolha
      );
      
      setAvailableSubclasses(availableSubclasses);
    } catch (error) {
      console.error('Erro ao carregar subclasses:', error);
      setAvailableSubclasses([]);
      setAllSubclasses([]);
    }
  }, [classes]);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      try {
        setClassesLoading(true);
        
        const [classesData, racesData, backgroundsData] = await Promise.all([
          api.getCharacterClasses(),
          api.getRaces(),
          api.getBackgrounds()
        ]);
        
        if (isMounted) {
          setClasses(classesData);
          setRaces(racesData);
          setBackgrounds(backgroundsData);
        }
      } catch (error: any) {
        console.error('Erro ao carregar dados:', error);
        
        if (isMounted) {
          toast({
            variant: "destructive",
            title: "Erro ao carregar dados",
            description: "Não foi possível carregar os dados do banco. Usando listas padrão.",
          });
          setClasses([
            { id: 1, name_class: "Guerreiro" },
            { id: 2, name_class: "Mago" },
            { id: 3, name_class: "Ladino" },
            { id: 4, name_class: "Clérigo" },
            { id: 5, name_class: "Patrulheiro" },
            { id: 6, name_class: "Bárbaro" }
          ]);
          setRaces([
            { id: 1, raca_subraca: "Humano", deslocamento: "9 metros", bonus_pv_por_nivel_racial: 0 },
            { id: 2, raca_subraca: "Elfo", deslocamento: "9 metros", bonus_pv_por_nivel_racial: 0 },
            { id: 3, raca_subraca: "Anão", deslocamento: "7,5 metros", bonus_pv_por_nivel_racial: 0 },
            { id: 4, raca_subraca: "Halfling", deslocamento: "7,5 metros", bonus_pv_por_nivel_racial: 0 }
          ]);
          setBackgrounds([
            { id_antecedente: 1, nome_antecedente: "Artista", prof_pericias: "Acrobacia, Atuação", prof_ferramentas_idiomas: "1 Kit de disfarce, 1 Instrumento musical", caracteristica_especial: "Por Demanda Popular", equipamento: "Instrumento musical (escolhido), favor de um admirador, traje, 15 po" },
            { id_antecedente: 2, nome_antecedente: "Soldado", prof_pericias: "Atletismo, Intimidação", prof_ferramentas_idiomas: "1 Kit de jogos, 1 Veículo terrestre", caracteristica_especial: "Posição Militar", equipamento: "Insígnia de posto, troféu de guerra, kit de jogos, traje comum, cinto com 10 po" }
          ]);
        }
      } finally {
        if (isMounted) {
          setClassesLoading(false);
        }
      }
    };

    loadData();
    
    return () => {
      isMounted = false;
    };
  }, [toast]);

  useEffect(() => {
    loadBasicInfoFromCache();
  }, []);

  useEffect(() => {
    if (basicInfoSaved) {
      const cached = localStorage.getItem('character-basic-info');
      if (cached) {
        try {
          const savedInfo = JSON.parse(cached);
          const currentInfo = {
            name: formData.name,
            race: formData.race,
            class: formData.class,
            level: formData.level,
          };
          
          const hasChanges = 
            currentInfo.name !== savedInfo.name ||
            currentInfo.race !== savedInfo.race ||
            currentInfo.class !== savedInfo.class ||
            currentInfo.level !== savedInfo.level;
            
          if (hasChanges) {
            setBasicInfoSaved(false);
          }
        } catch (error) {
          console.error('Erro ao comparar cache:', error);
          setBasicInfoSaved(false);
        }
      }
    }
  }, [formData.name, formData.race, formData.class, formData.level, basicInfoSaved]);

  useEffect(() => {
    loadHitPointsData();
  }, [loadHitPointsData]);

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      if (field === "class") {
        newData.subclass = "";
        if (classes.length > 0) {
          loadSubclassesForClass(value as string, newData.level);
        }
      }
      
      if (field === "level" && newData.class && classes.length > 0) {
        newData.subclass = ""; 
        loadSubclassesForClass(newData.class, value as number);
      }
      
      return newData;
    });
  };

  const calculateHP = () => {
    const constitutionMod = Math.floor((formData.constitution - 10) / 2);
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
    return (classHP[formData.class] || 8) + constitutionMod;
  };

  const calculateAC = () => {
    if (!formData.class) return 10;
    
    const attributes = {
      strength: formData.strength,
      dexterity: formData.dexterity,
      constitution: formData.constitution,
      intelligence: formData.intelligence,
      wisdom: formData.wisdom,
      charisma: formData.charisma,
    };
    
    return calculateBaseArmorClass(formData.class, attributes);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getDisplayAvatar = () => {
    if (avatarPreview) return avatarPreview; 
    if (formData.class && classAvatars[formData.class]) return classAvatars[formData.class]; 
    return ""; 
  };

  const getRadarData = () => {
    return [
      { attribute: "FOR", value: formData.strength, fullMark: 20 },
      { attribute: "DES", value: formData.dexterity, fullMark: 20 },
      { attribute: "CON", value: formData.constitution, fullMark: 20 },
      { attribute: "INT", value: formData.intelligence, fullMark: 20 },
      { attribute: "SAB", value: formData.wisdom, fullMark: 20 },
      { attribute: "CAR", value: formData.charisma, fullMark: 20 },
    ];
  };

  const getArmorInfo = () => {
    if (!formData.class) return null;
    return getArmorRuleInfo(formData.class);
  };

  const getAttackInfoData = () => {
    if (!formData.class) return null;
    
    const attributes = {
      strength: formData.strength,
      dexterity: formData.dexterity,
      constitution: formData.constitution,
      intelligence: formData.intelligence,
      wisdom: formData.wisdom,
      charisma: formData.charisma,
    };

    return getAttackInfo(formData.class, formData.subclass);
  };

  const getAttributeMaxValue = (attributeName: string) => {
    if (!formData.class) return 20;
    return getSpecificAttributeLimit(formData.class, formData.level, attributeName).maxAttribute;
  };

  const handleAttributeGenerationMethodChange = (method: AttributeGenerationMethod | null) => {
    setAttributeGenerationMethod(method);
    
    if (method === 'compras') {
      setFormData(prev => ({
        ...prev,
        strength: 8,
        dexterity: 8,
        constitution: 8,
        intelligence: 8,
        wisdom: 8,
        charisma: 8,
      }));
      setRemainingPoints(TOTAL_POINT_BUY_POINTS);
    } else if (method === 'padrao') {
      setFormData(prev => ({
        ...prev,
        strength: 0,
        dexterity: 0,
        constitution: 0,
        intelligence: 0,
        wisdom: 0,
        charisma: 0,
      }));
      setStandardArrayUsed({});
    } else if (method === 'personalizado') {
      setFormData(prev => ({
        ...prev,
        strength: 8,
        dexterity: 8,
        constitution: 8,
        intelligence: 8,
        wisdom: 8,
        charisma: 8,
      }));
    }
  };

  const handleStandardArrayChange = (attributeName: string, value: number) => {
    setStandardArrayUsed(prevUsed => {
      const newUsed = { ...prevUsed };
      
      const oldValue = formData[attributeName as keyof typeof formData] as number;
      if (oldValue > 0 && STANDARD_ARRAY.includes(oldValue)) {
        delete newUsed[oldValue.toString()];
      }
      
      newUsed[value.toString()] = true;
      
      return newUsed;
    });
    
    setFormData(prev => {
      const newFormData = {
        ...prev,
        [attributeName]: Number(value),
      };
      
      return newFormData;
    });
  };

  const handlePointBuyChange = (attributeName: string, newValue: number) => {
    const currentValue = formData[attributeName as keyof typeof formData] as number;
    const costDifference = calculateAttributeCost(newValue) - calculateAttributeCost(currentValue);
    
    if (remainingPoints >= costDifference) {
      setFormData(prev => ({
        ...prev,
        [attributeName]: newValue,
      }));
      setRemainingPoints(prev => prev - costDifference);
    }
  };

  const getAvailableStandardValues = (currentAttribute?: string) => {
    const availableValues = STANDARD_ARRAY.filter(value => !standardArrayUsed[value.toString()]);
    
    if (currentAttribute) {
      const currentValue = formData[currentAttribute as keyof typeof formData] as number;
      if (currentValue > 0 && STANDARD_ARRAY.includes(currentValue) && !availableValues.includes(currentValue)) {
        availableValues.push(currentValue);
      }
    }
    
    return availableValues.sort((a, b) => b - a); 
  };

  const canChooseSubclass = () => {
    if (!formData.class) return false;
    
    return availableSubclasses.some(subclass => formData.level >= subclass.nivel_escolha);
  };

  const getMinimumSubclassLevel = () => {
    if (availableSubclasses.length === 0) return null;
    
    const minLevel = Math.min(...availableSubclasses.map(subclass => subclass.nivel_escolha));
    return minLevel;
  };

  const getSubclassStatusMessage = () => {
    if (!formData.class) return null;
    
    if (allSubclasses.length === 0) {
      return "Sem subclasse disponível para essa classe";
    }
    
    if (availableSubclasses.length === 0) {
      const minLevel = Math.min(...allSubclasses.map(subclass => subclass.nivel_escolha));
      return `Subclasse disponível apenas acima do nível ${minLevel}`;
    }
    
    return null;
  };

  const isBasicInfoComplete = () => {
    return formData.name.trim() !== "" && formData.race !== "" && formData.class !== "" && formData.gender !== "" && formData.background !== "";
  };

  const saveBasicInfoToCache = () => {
    const basicInfo = {
      name: formData.name,
      race: formData.race,
      class: formData.class,
      subclass: formData.subclass,
      gender: formData.gender,
      background: formData.background,
      level: formData.level,
    };
    localStorage.setItem('character-basic-info', JSON.stringify(basicInfo));
    setBasicInfoSaved(true);
    toast({
      title: "Informações salvas!",
      description: "Suas informações básicas foram salvas localmente.",
    });
  };

  const loadBasicInfoFromCache = () => {
    const cached = localStorage.getItem('character-basic-info');
    if (cached) {
      try {
        const basicInfo = JSON.parse(cached);
        setFormData(prev => ({
          ...prev,
          name: basicInfo.name || "",
          race: basicInfo.race || "",
          class: basicInfo.class || "",
          subclass: basicInfo.subclass || "",
          gender: basicInfo.gender || "",
          background: basicInfo.background || "",
          level: basicInfo.level || 1,
        }));
        setBasicInfoSaved(true);
      } catch (error) {
        console.error('Erro ao carregar cache:', error);
      }
    }
  };

  const clearCache = () => {
    localStorage.removeItem('character-basic-info');
    setBasicInfoSaved(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isBasicInfoComplete()) {
      toast({
        variant: "destructive",
        title: "Informações básicas incompletas",
        description: "Preencha nome, raça e classe antes de continuar.",
      });
      return;
    }

    const characterData = {
      name: formData.name,
      race: formData.race,
      class: formData.class,
      subclass: formData.subclass,
      gender: formData.gender,
      background: formData.background,
      level: formData.level,
      strength: formData.strength,
      dexterity: formData.dexterity,
      constitution: formData.constitution,
      intelligence: formData.intelligence,
      wisdom: formData.wisdom,
      charisma: formData.charisma,
      avatarUrl: avatarPreview || getDisplayAvatar(),
    };

    clearCache();

    navigate('/character/details', { state: characterData });
  };

  const displayAvatar = getDisplayAvatar();

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat p-6 relative"
      style={{ backgroundImage: `url(${creationBg})` }}
    >
      <div className="absolute inset-0 bg-background/85" />
      
      <form onSubmit={handleSubmit} className="relative z-10 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-primary" />
            Criar Novo Personagem
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna Esquerda - Avatar e Radar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Avatar do Personagem</CardTitle>
                <CardDescription>Faça upload de uma imagem</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-primary bg-muted flex items-center justify-center">
                    {displayAvatar ? (
                      <img 
                        src={displayAvatar} 
                        alt="Avatar preview" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center text-muted-foreground p-4">
                        <Upload className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Selecione uma classe ou faça upload</p>
                      </div>
                    )}
                  </div>
                  <Label htmlFor="avatar-upload" className="cursor-pointer">
                    <div className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
                      <Upload className="h-4 w-4" />
                      Escolher Imagem
                    </div>
                    <Input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Atributos</CardTitle>
                <CardDescription>Visualização em radar</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={getRadarData()}>
                    <PolarGrid stroke="hsl(var(--muted-foreground))" />
                    <PolarAngleAxis 
                      dataKey="attribute" 
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                    />
                    <PolarRadiusAxis angle={90} domain={[0, 20]} tick={false} />
                    <Radar
                      name="Atributos"
                      dataKey="value"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.6}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Coluna Direita - Formulário */}
          <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
                <CardTitle>Informações Básicas</CardTitle>
            <CardDescription>Defina o nome, raça e classe do personagem</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Personagem *</Label>
              <Input
                id="name"
                placeholder="Ex: Gandalf"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required
              />
            </div>

                  <div className="space-y-2">
                    <Label htmlFor="level">Nível Inicial *</Label>
                    <NumberInput
                      id="level"
                      min={1}
                      max={20}
                      value={formData.level}
                      onChange={(value) => handleInputChange("level", value)}
                      required
                    />
                  </div>

            <div className="space-y-2">
              <Label htmlFor="race">Raça *</Label>
              <Select
                value={formData.race}
                onValueChange={(value) => handleInputChange("race", value)}
                required
                disabled={classesLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={classesLoading ? "Carregando raças..." : "Selecione a raça"} />
                </SelectTrigger>
                <SelectContent>
                  {races.map((race) => (
                    <SelectItem key={race.id} value={race.raca_subraca}>
                      {race.raca_subraca}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="class">Classe *</Label>
              <Select
                value={formData.class}
                onValueChange={(value) => handleInputChange("class", value)}
                required
                disabled={classesLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={classesLoading ? "Carregando classes..." : "Selecione a classe"} />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.name_class}>
                      {cls.name_class}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

                  {formData.class && (
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="subclass">Subclasse</Label>
                      
                      {/* Mensagem informativa sobre status da subclasse */}
                      {getSubclassStatusMessage() && (
                        <div className={`text-sm rounded-lg p-2 ${
                          allSubclasses.length === 0 
                            ? "text-red-600 bg-red-50 border border-red-200"
                            : "text-amber-600 bg-amber-50 border border-amber-200"
                        }`}>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              {allSubclasses.length === 0 ? (
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                              ) : (
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                              )}
                            </svg>
                            <span>{getSubclassStatusMessage()}</span>
                          </div>
                        </div>
                      )}
                      
                      <Select
                        value={formData.subclass}
                        onValueChange={(value) => handleInputChange("subclass", value)}
                        disabled={!canChooseSubclass()}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={
                            !canChooseSubclass() 
                              ? getSubclassStatusMessage() || "Carregando..."
                              : availableSubclasses.length === 0 
                              ? "Carregando subclasses..." 
                              : "Selecione a subclasse"
                          } />
                        </SelectTrigger>
                        <SelectContent>
                          {availableSubclasses.map((subclass) => (
                            <SelectItem key={subclass.id_subclasse} value={subclass.nome_subclasse}>
                              {subclass.nome_subclasse}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="gender">Gênero *</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => handleInputChange("gender", value)}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o gênero" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Masculino">Masculino</SelectItem>
                        <SelectItem value="Feminino">Feminino</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="background">Antecedente *</Label>
                    <Select
                      value={formData.background}
                      onValueChange={(value) => handleInputChange("background", value)}
                      required
                      disabled={classesLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={classesLoading ? "Carregando antecedentes..." : "Selecione o antecedente"} />
                      </SelectTrigger>
                      <SelectContent>
                        {backgrounds.map((background) => (
                          <SelectItem key={background.id_antecedente} value={background.nome_antecedente}>
                            {background.nome_antecedente}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {/* Botão de Salvar Informações Básicas */}
                <div className="flex justify-end pt-4 border-t">
                  {basicInfoSaved ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium">Informações salvas</span>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      onClick={saveBasicInfoToCache}
                      disabled={!isBasicInfoComplete()}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                      Salvar Informações
                    </Button>
                  )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atributos</CardTitle>
                <CardDescription>
                  {!isBasicInfoComplete() 
                    ? "Preencha as informações básicas primeiro"
                    : !attributeGenerationMethod
                    ? "Escolha um método de geração de atributos"
                    : `Defina os valores dos atributos (8-${formData.class ? getAttributeMaxValue("strength") : 20})`
                  }
                </CardDescription>
          </CardHeader>
              <CardContent>
                {/* Seleção do método de geração de atributos */}
                {isBasicInfoComplete() && (
                  <div className="mb-6">
                    <Label className="text-sm font-medium mb-3 block">Método de Geração de Atributos</Label>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        type="button"
                        variant={attributeGenerationMethod === 'padrao' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleAttributeGenerationMethodChange('padrao')}
                      >
                        Padrão
                      </Button>
                      <Button
                        type="button"
                        variant={attributeGenerationMethod === 'compras' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleAttributeGenerationMethodChange('compras')}
                      >
                        Compras
                      </Button>
                      <Button
                        type="button"
                        variant={attributeGenerationMethod === 'personalizado' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleAttributeGenerationMethodChange('personalizado')}
                      >
                        Personalizado
                      </Button>
                    </div>
                    
                    {/* Indicador de pontos restantes para Point Buy */}
                    {attributeGenerationMethod === 'compras' && (
                      <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm font-medium text-blue-800">
                            Pontos restantes: {remainingPoints}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {/* Campos de atributos - só aparecem quando um método está selecionado */}
                {attributeGenerationMethod && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { key: "strength", label: "Força" },
              { key: "dexterity", label: "Destreza" },
              { key: "constitution", label: "Constituição" },
              { key: "intelligence", label: "Inteligência" },
              { key: "wisdom", label: "Sabedoria" },
              { key: "charisma", label: "Carisma" },
            ].map((attr) => (
                    <div key={attr.key} className="space-y-2">
                <Label htmlFor={attr.key}>{attr.label}</Label>
                      
                      {/* Método Padrão - Select com valores do Standard Array */}
                      {attributeGenerationMethod === 'padrao' && (
                        <Select
                          value={(() => {
                            const currentValue = formData[attr.key as keyof typeof formData] as number;
                            const isStandardArrayValue = STANDARD_ARRAY.includes(currentValue);
                            const displayValue = isStandardArrayValue ? currentValue.toString() : "";
                            return displayValue;
                          })()}
                          onValueChange={(value) => {
                            handleStandardArrayChange(attr.key, parseInt(value));
                          }}
                          disabled={!isBasicInfoComplete()}
                        >
                          <SelectTrigger className="text-center text-lg font-semibold">
                            <SelectValue placeholder="Escolha um valor" />
                          </SelectTrigger>
                          <SelectContent>
                            {getAvailableStandardValues(attr.key).map((value) => (
                              <SelectItem key={value} value={value.toString()}>
                                {value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      
                      {/* Método Compras - Input com setas e controle de pontos */}
                      {attributeGenerationMethod === 'compras' && (
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const currentValue = formData[attr.key as keyof typeof formData] as number;
                              if (canDecreaseAttribute(currentValue)) {
                                handlePointBuyChange(attr.key, currentValue - 1);
                              }
                            }}
                            disabled={!canDecreaseAttribute(formData[attr.key as keyof typeof formData] as number)}
                            className="px-2"
                          >
                            -
                          </Button>
                          <Input
                            id={attr.key}
                            type="number"
                            min="8"
                            max="15"
                            value={formData[attr.key as keyof typeof formData]}
                            className="text-center text-lg font-semibold flex-1"
                            disabled={true}
                            readOnly
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const currentValue = formData[attr.key as keyof typeof formData] as number;
                              if (canIncreaseAttribute(currentValue, remainingPoints)) {
                                handlePointBuyChange(attr.key, currentValue + 1);
                              }
                            }}
                            disabled={!canIncreaseAttribute(formData[attr.key as keyof typeof formData] as number, remainingPoints)}
                            className="px-2"
                          >
                            +
                          </Button>
                        </div>
                      )}
                      
                      {/* Método Personalizado - Input livre */}
                      {attributeGenerationMethod === 'personalizado' && (
                        <NumberInput
                          id={attr.key}
                          min={8}
                          max={getAttributeMaxValue(attr.key)}
                          value={formData[attr.key as keyof typeof formData] as number}
                          onChange={(value) => handleInputChange(attr.key, value)}
                          className="text-center text-lg font-semibold"
                          disabled={!isBasicInfoComplete()}
                        />
                      )}
              </div>
            ))}
                  </div>
                )}
                
                {/* Nota especial para Bárbaro nível 20 */}
                {formData.class === "Bárbaro" && formData.level === 20 && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-sm text-blue-800">
                      <strong>Campeão Primitivo:</strong> Força e Constituição podem chegar a 24.
                    </div>
                  </div>
                )}
          </CardContent>
        </Card>

            <Card>
          <CardHeader>
            <CardTitle>Status Calculados</CardTitle>
            <CardDescription>Valores automáticos baseados em classe e atributos</CardDescription>
          </CardHeader>
          <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Dado de Vida</div>
                <div className="text-3xl font-bold text-primary">
                  {hitPointsInfo ? hitPointsInfo.displayText : "?"}
                </div>
                {hitPointsInfo && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {/* Dado de vida: D{hitPointsInfo.hitDice} */}
                    {hitPointsInfo.totalBonus > 0 && ` + ${hitPointsInfo.totalBonus} por nível`}
                  </div>
                )}
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Classe de Armadura</div>
                <div className="text-3xl font-bold text-secondary">{calculateAC()}</div>
                    {getArmorInfo() && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {getArmorInfo()?.description}
                      </div>
                    )}
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Ataque/Conjurador</div>
                    {getAttackInfoData() ? (
                      <div className="space-y-1">
                        <div className="text-lg font-semibold text-accent">
                          {getAttackInfoData()?.attackAttribute}
                        </div>
                        {getAttackInfoData()?.hasCasting && (
                          <div className="text-sm text-muted-foreground">
                            Conjuração: {getAttackInfoData()?.castingAttribute}
                          </div>
                        )}
                        {getAttackInfoData()?.subclassNote && (
                          <div className="text-xs text-blue-600 mt-1">
                            {getAttackInfoData()?.subclassNote}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-3xl font-bold text-accent">?</div>
                    )}
              </div>
            </div>
          </CardContent>
        </Card>

            <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/characters")}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continuar para Perícias
        </Button>
            </div>
          </div>
      </div>
    </form>
    </div>
  );
};

export default CharacterCreationForm;

