import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { api } from "../../lib/api";
import { calculateHitPoints, calculateTotalHitPoints, getAttributeModifier } from "../../lib/hitPointsUtils";
import { calculateBaseArmorClass } from "../../lib/armorUtils";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import { useToast } from "../../hooks/use-toast";
import { useCharacterCache } from "../../hooks/useCharacterCache";
import { Loader2, Sparkles } from "lucide-react";
import creationBg from "../../assets/character-creation-bg.jpg";

interface CharacterData {
  name: string;
  race: string;
  class: string;
  subclass: string;
  gender: string;
  background: string;
  level: number;
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
  avatarUrl: string;
}

const CharacterSkillsSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const characterData = location.state as CharacterData;

  // Hook para cache de dados
  const { saveCharacterDataToCache, loadCharacterDataFromCache } = useCharacterCache();

  // Carregar dados do cache se não houver dados no state
  useEffect(() => {
    if (!characterData) {
      const cachedData = loadCharacterDataFromCache();
      if (cachedData) {
        // Redirecionar para a página de details com dados do cache
        navigate("/character/details", { state: cachedData, replace: true });
      } else {
        navigate("/character/new");
      }
    }
  }, [characterData, navigate]);

  if (!characterData) {
    return null; // Mostrar loading enquanto verifica cache
  }

  const [selectedSavingThrows, setSelectedSavingThrows] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [classProficiencies, setClassProficiencies] = useState<any>(null);
  const [loadingProficiencies, setLoadingProficiencies] = useState(true);
  const [availableSkills, setAvailableSkills] = useState<any[]>([]);
  const [maxSkillsToSelect, setMaxSkillsToSelect] = useState<number>(0);
  const [backgroundSkills, setBackgroundSkills] = useState<string[]>([]);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [maxLanguagesToSelect, setMaxLanguagesToSelect] = useState<number>(0);
  const [autoLanguages, setAutoLanguages] = useState<string[]>([]);

  // Extrai contagens do padrão "X extra" em textos de idioma
  const getExtraCountFromTexts = (texts: string[]): number => {
    return texts.reduce((sum, txt) => {
      const match = txt?.toLowerCase().match(/(\d+)\s*extra/);
      return sum + (match ? parseInt(match[1]) : 0);
    }, 0);
  };

  useEffect(() => {
    const loadClassProficiencies = async () => {
      try {
        setLoadingProficiencies(true);
        
        const [classes, backgrounds, races] = await Promise.all([
          api.getCharacterClasses(),
          api.getBackgrounds(),
          api.getRaces()
        ]);
        
        const selectedClass = classes.find(cls => cls.name_class === characterData.class);
        const selectedBackground = backgrounds.find(bg => bg.nome_antecedente === characterData.background);
        const selectedRace = races.find(race => race.raca_subraca === characterData.race);
        
        // Processar perícias do antecedente primeiro
        let backgroundSkillIds: string[] = [];
        if (selectedBackground?.prof_pericias) {
          const backgroundSkillNames = selectedBackground.prof_pericias
            .split(', ')
            .map((skill: string) => skill.trim())
            .filter(Boolean);
          
          const skillMapping: { [key: string]: string } = {
            'Acrobacia': 'acrobatics',
            'Adestrar Animais': 'animal_handling',
            'Arcanismo': 'arcana',
            'Atletismo': 'athletics',
            'Enganação': 'deception',
            'História': 'history',
            'Intuição': 'insight',
            'Intimidação': 'intimidation',
            'Investigação': 'investigation',
            'Medicina': 'medicine',
            'Natureza': 'nature',
            'Percepção': 'perception',
            'Performance': 'performance',
            'Persuasão': 'persuasion',
            'Religião': 'religion',
            'Prestidigitação': 'sleight_of_hand',
            'Furtividade': 'stealth',
            'Sobrevivência': 'survival'
          };
          
          backgroundSkillIds = backgroundSkillNames
            .map(skill => skillMapping[skill])
            .filter(Boolean);
          
          setBackgroundSkills(backgroundSkillIds);
          setSelectedSkills(backgroundSkillIds); 
          
          console.log('Perícias do antecedente processadas:', {
            backgroundSkillIds,
            selectedBackground: selectedBackground?.nome_antecedente
          });
        }

        // Processar idiomas de todas as fontes
        const allAutoLanguages: string[] = [];
        const allLanguageChoices: string[] = [];
        let maxLanguageChoices = 0;
        
        console.log('=== INÍCIO DO PROCESSAMENTO DE IDIOMAS ===');

        // 1. Idiomas da classe (prof_idioma_classe)
        console.log('1. PROCESSANDO IDIOMAS DA CLASSE:', selectedClass?.name_class);
        if (selectedClass) {
          const proficiencies = await api.getClassPeric(selectedClass.id);
          console.log('Proficiências da classe:', proficiencies);
          
          if (proficiencies?.prof_idioma_classe) {
            const classLanguages = proficiencies.prof_idioma_classe
              .split(', ')
              .map((lang: string) => lang.trim())
              .filter(Boolean);
            
            console.log('Idiomas da classe extraídos:', classLanguages);
            
            // Filtrar "Nenhuma" e verificar se é escolha ou lista fixa
            const validClassLanguages = classLanguages.filter(lang => 
              lang.toLowerCase() !== 'nenhuma' && lang.toLowerCase() !== 'none'
            );
            
            if (validClassLanguages.some(lang => lang.toLowerCase().includes('escolha'))) {
              // É escolha - extrair quantidade se houver
              const choiceText = validClassLanguages.find(lang => lang.toLowerCase().includes('escolha'));
              const quantityMatch = choiceText?.match(/(\d+)/);
              if (quantityMatch) {
                maxLanguageChoices += parseInt(quantityMatch[1]);
                console.log('Escolha de idiomas da classe adicionada:', parseInt(quantityMatch[1]));
              }
            } else if (validClassLanguages.length > 0) {
              // Lista fixa de idiomas (apenas nomes válidos da lista de idiomas)
              const validNamesOnly = validClassLanguages.filter(lang => languages.includes(lang));
              allAutoLanguages.push(...validNamesOnly);
              console.log('Idiomas automáticos da classe adicionados:', validNamesOnly);
            } else {
              console.log('Classe não tem idiomas válidos (apenas "Nenhuma")');
            }

            // Adicionar extras ("x extra") se presentes
            const extraFromClass = getExtraCountFromTexts(validClassLanguages);
            if (extraFromClass > 0) {
              maxLanguageChoices += extraFromClass;
              console.log('Extras de idiomas da classe adicionados:', extraFromClass);
            }
          } else {
            console.log('Classe não tem prof_idioma_classe');
          }
        }

        // 2. Idiomas da raça (race_abilities.idiomas)
        console.log('2. PROCESSANDO IDIOMAS DA RAÇA:', selectedRace?.raca_subraca);
        if (selectedRace) {
          const raceData = await api.getRaceComplete(selectedRace.id);
          console.log('Dados da raça carregados:', {
            raceId: selectedRace.id,
            raceName: selectedRace.raca_subraca,
            raceData,
            abilities: raceData?.abilities,
            idiomas: raceData?.abilities?.idiomas
          });
          
          if (raceData?.abilities?.idiomas) {
            const raceLanguages = raceData.abilities.idiomas
              .split(', ')
              .map((lang: string) => lang.trim())
              .filter(Boolean);
            
            console.log('Idiomas da raça processados:', raceLanguages);
            
            // Filtrar "Nenhuma" e verificar se é escolha ou lista fixa
            const validRaceLanguages = raceLanguages.filter(lang => 
              lang.toLowerCase() !== 'nenhuma' && lang.toLowerCase() !== 'none'
            );
            
            if (validRaceLanguages.some(lang => lang.toLowerCase().includes('escolha'))) {
              // É escolha - extrair quantidade se houver
              const choiceText = validRaceLanguages.find(lang => lang.toLowerCase().includes('escolha'));
              const quantityMatch = choiceText?.match(/(\d+)/);
              if (quantityMatch) {
                maxLanguageChoices += parseInt(quantityMatch[1]);
                console.log('Escolha de idiomas da raça adicionada:', parseInt(quantityMatch[1]));
              }
            } else if (validRaceLanguages.length > 0) {
              // Lista fixa de idiomas (apenas nomes válidos da lista de idiomas)
              const validNamesOnly = validRaceLanguages.filter(lang => languages.includes(lang));
              allAutoLanguages.push(...validNamesOnly);
              console.log('Idiomas automáticos da raça adicionados:', validNamesOnly);
            } else {
              console.log('Raça não tem idiomas válidos (apenas "Nenhuma")');
            }

            // Adicionar extras ("x extra") se presentes
            const extraFromRace = getExtraCountFromTexts(validRaceLanguages);
            if (extraFromRace > 0) {
              maxLanguageChoices += extraFromRace;
              console.log('Extras de idiomas da raça adicionados:', extraFromRace);
            }
          } else {
            console.log('Raça não tem idiomas definidos');
          }
        }

        // 3. Idiomas do antecedente (prof_ferramentas_idiomas)
        console.log('3. PROCESSANDO IDIOMAS DO ANTECEDENTE:', selectedBackground?.nome_antecedente);
        if (selectedBackground?.prof_ferramentas_idiomas) {
          console.log('prof_ferramentas_idiomas:', selectedBackground.prof_ferramentas_idiomas);
          
          const backgroundToolsLanguages = selectedBackground.prof_ferramentas_idiomas
            .split(', ')
            .map((item: string) => item.trim())
            .filter(Boolean);
          
          console.log('Itens do antecedente extraídos:', backgroundToolsLanguages);
          
          // Filtrar apenas idiomas (não ferramentas) e remover "Nenhuma"
          const backgroundLanguages = backgroundToolsLanguages.filter(item => 
            (languages.includes(item) || item.toLowerCase().includes('idioma')) &&
            item.toLowerCase() !== 'nenhuma' && item.toLowerCase() !== 'none'
          );
          
          console.log('Idiomas filtrados do antecedente:', backgroundLanguages);
          
          // Verificar se é escolha ou lista fixa
          if (backgroundLanguages.some(lang => lang.toLowerCase().includes('escolha'))) {
            // É escolha - extrair quantidade se houver
            const choiceText = backgroundLanguages.find(lang => lang.toLowerCase().includes('escolha'));
            const quantityMatch = choiceText?.match(/(\d+)/);
            if (quantityMatch) {
              maxLanguageChoices += parseInt(quantityMatch[1]);
              console.log('Escolha de idiomas do antecedente adicionada:', parseInt(quantityMatch[1]));
            }
          } else if (backgroundLanguages.length > 0) {
            // Lista fixa de idiomas (apenas nomes válidos da lista de idiomas)
            const validNamesOnly = backgroundLanguages.filter(lang => languages.includes(lang));
            allAutoLanguages.push(...validNamesOnly);
            console.log('Idiomas automáticos do antecedente adicionados:', validNamesOnly);
          } else {
            console.log('Antecedente não tem idiomas válidos (apenas "Nenhuma" ou ferramentas)');
          }

          // Adicionar extras ("x extra") se presentes
          const extraFromBackground = getExtraCountFromTexts(backgroundLanguages);
          if (extraFromBackground > 0) {
            maxLanguageChoices += extraFromBackground;
            console.log('Extras de idiomas do antecedente adicionados:', extraFromBackground);
          }
        } else {
          console.log('Antecedente não tem prof_ferramentas_idiomas');
        }

        // Configurar idiomas automáticos e escolhas
        console.log('=== RESUMO FINAL DOS IDIOMAS ===');
        console.log('allAutoLanguages final:', allAutoLanguages);
        console.log('maxLanguageChoices final:', maxLanguageChoices);
        console.log('Quantidade de idiomas automáticos:', allAutoLanguages.length);
        
        setAutoLanguages(allAutoLanguages);
        setMaxLanguagesToSelect(maxLanguageChoices);
        setSelectedLanguages(allAutoLanguages); // Adicionar idiomas automáticos
        setAvailableLanguages(languages); // Todas as opções disponíveis
        
        console.log('Idiomas processados:', {
          allAutoLanguages,
          maxLanguageChoices,
          selectedClass: selectedClass?.name_class,
          selectedRace: selectedRace?.raca_subraca,
          selectedBackground: selectedBackground?.nome_antecedente
        });

        if (selectedClass) {
          const proficiencies = await api.getClassPeric(selectedClass.id);
          setClassProficiencies(proficiencies);
          
          if (proficiencies?.prof_salvaguarda) {
            const autoSavingThrows = proficiencies.prof_salvaguarda
              .split(', ')
              .map((st: string) => {
                const mapping: { [key: string]: string } = {
                  'Força': 'strength',
                  'Destreza': 'dexterity',
                  'Constituição': 'constitution',
                  'Inteligência': 'intelligence',
                  'Sabedoria': 'wisdom',
                  'Carisma': 'charisma'
                };
                return mapping[st.trim()] || st.toLowerCase();
              })
              .filter(Boolean);
            
            setSelectedSavingThrows(autoSavingThrows);
          }

          if (proficiencies?.prof_pericias_tipo && proficiencies?.prof_pericias_qtd) {
            const skillType = proficiencies.prof_pericias_tipo.toLowerCase();
            const maxSkills = parseInt(proficiencies.prof_pericias_qtd) || 0;
            
            setMaxSkillsToSelect(maxSkills);
            
            if (skillType === 'lista' && proficiencies.prof_pericias_opcoes) {
              const skillOptions = proficiencies.prof_pericias_opcoes
                .split(', ')
                .map((skill: string) => skill.trim())
                .filter(Boolean);
              
              const skillMapping: { [key: string]: string } = {
                'Acrobacia': 'acrobatics',
                'Adestrar Animais': 'animal_handling',
                'Arcanismo': 'arcana',
                'Atletismo': 'athletics',
                'Enganação': 'deception',
                'História': 'history',
                'Intuição': 'insight',
                'Intimidação': 'intimidation',
                'Investigação': 'investigation',
                'Medicina': 'medicine',
                'Natureza': 'nature',
                'Percepção': 'perception',
                'Performance': 'performance',
                'Persuasão': 'persuasion',
                'Religião': 'religion',
                'Prestidigitação': 'sleight_of_hand',
                'Furtividade': 'stealth',
                'Sobrevivência': 'survival'
              };
              
              const mappedSkills = skillOptions
                .map(skill => {
                  const skillId = skillMapping[skill];
                  if (skillId) {
                    const foundSkill = skills.find(s => s.id === skillId);
                    return foundSkill;
                  }
                  return null;
                })
                .filter(Boolean);
              
              const backgroundSkillsToAdd = backgroundSkillIds
                .filter(bgSkillId => !mappedSkills.some(skill => skill.id === bgSkillId))
                .map(bgSkillId => skills.find(s => s.id === bgSkillId))
                .filter(Boolean);
              
              const allAvailableSkills = [...mappedSkills, ...backgroundSkillsToAdd];
              
              console.log('Perícias da classe processadas:', {
                skillType,
                maxSkills,
                mappedSkills: mappedSkills.length,
                backgroundSkillsToAdd: backgroundSkillsToAdd.length,
                allAvailableSkills: allAvailableSkills.length
              });
              
              if (allAvailableSkills.length > 0) {
                setAvailableSkills(allAvailableSkills);
              } else {
                setAvailableSkills(skills);
                setMaxSkillsToSelect(0);
              }
            } else if (skillType === 'escolha') {
              const backgroundSkillsToAdd = backgroundSkillIds
                .filter(bgSkillId => !skills.some(skill => skill.id === bgSkillId))
                .map(bgSkillId => skills.find(s => s.id === bgSkillId))
                .filter(Boolean);
              
              const allAvailableSkills = [...skills, ...backgroundSkillsToAdd];
              setAvailableSkills(allAvailableSkills);
            } else {
              setAvailableSkills(skills);
              setMaxSkillsToSelect(0); 
            }
          } else {
            setAvailableSkills(skills);
            setMaxSkillsToSelect(0); 
          }
        }
      } catch (error) {
        console.error('Erro ao carregar proficiências da classe:', error);
      } finally {
        setLoadingProficiencies(false);
      }
    };

    loadClassProficiencies();
  }, [characterData.class]);

  const savingThrows = [
    { id: "strength", label: "Força" },
    { id: "dexterity", label: "Destreza" },
    { id: "constitution", label: "Constituição" },
    { id: "intelligence", label: "Inteligência" },
    { id: "wisdom", label: "Sabedoria" },
    { id: "charisma", label: "Carisma" },
  ];

  const skills = [
    { id: "acrobatics", label: "Acrobacia (DES)" },
    { id: "animal_handling", label: "Adestrar Animais (SAB)" },
    { id: "arcana", label: "Arcanismo (INT)" },
    { id: "athletics", label: "Atletismo (FOR)" },
    { id: "deception", label: "Enganação (CAR)" },
    { id: "history", label: "História (INT)" },
    { id: "insight", label: "Intuição (SAB)" },
    { id: "intimidation", label: "Intimidação (CAR)" },
    { id: "investigation", label: "Investigação (INT)" },
    { id: "medicine", label: "Medicina (SAB)" },
    { id: "nature", label: "Natureza (INT)" },
    { id: "perception", label: "Percepção (SAB)" },
    { id: "performance", label: "Performance (CAR)" },
    { id: "persuasion", label: "Persuasão (CAR)" },
    { id: "religion", label: "Religião (INT)" },
    { id: "sleight_of_hand", label: "Prestidigitação (DES)" },
    { id: "stealth", label: "Furtividade (DES)" },
    { id: "survival", label: "Sobrevivência (SAB)" },
  ];

  const languages = [
    "Comum",
    "Anão",
    "Élfico",
    "Gigante",
    "Gnômico",
    "Goblin",
    "Halfling",
    "Orc",
    "Abissal",
    "Celestial",
    "Dracônico",
    "Primordial",
    "Silvestre",
    "Infernal",
    "Subcomum",
  ];

  const toggleSelection = (
    item: string,
    selectedItems: string[],
    setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>,
    maxItems?: number,
    autoItems?: string[]
  ) => {
    // Verificar se é item automático (perícias do antecedente ou idiomas automáticos)
    const isAutoItem = autoItems?.includes(item);
    
    if (isAutoItem && selectedItems.includes(item)) {
      const itemType = autoItems?.includes(item) ? (backgroundSkills.includes(item) ? "perícia do antecedente" : "idioma automático") : "item automático";
      toast({
        variant: "destructive",
        title: `${itemType.charAt(0).toUpperCase() + itemType.slice(1)}`,
        description: `Este ${itemType} não pode ser removido.`,
      });
      return;
    }

    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter((i) => i !== item));
    } else {
      // Para idiomas, considerar apenas os selecionados pelo usuário
      const userSelectedCount = selectedItems.filter(i => !autoItems?.includes(i)).length;
      
      if (maxItems && userSelectedCount >= maxItems) {
        const itemType = maxItems === 1 ? "idioma" : "idiomas";
        toast({
          variant: "destructive",
          title: "Limite de seleção atingido",
          description: `Você pode selecionar no máximo ${maxItems} ${itemType} adicionais.`,
        });
        return;
      }
      setSelectedItems([...selectedItems, item]);
    }
  };

  const calculateHP = () => {
    const constitutionMod = getAttributeModifier(characterData.constitution);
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
    return (classHP[characterData.class] || 8) + constitutionMod;
  };

  const calculateAC = () => {
    const dexterityMod = getAttributeModifier(characterData.dexterity);
    return 10 + dexterityMod;
  };

  const convertImageToBase64 = (imageUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Não foi possível criar contexto do canvas'));
          return;
        }
        
        // Redimensionar para tamanho padrão (128x128)
        canvas.width = 128;
        canvas.height = 128;
        
        ctx.drawImage(img, 0, 0, 128, 128);
        
        try {
          const base64 = canvas.toDataURL('image/png');
          resolve(base64);
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => {
        reject(new Error('Erro ao carregar imagem'));
      };
      
      img.src = imageUrl;
    });
  };

  const handleNext = () => {
    const userSelectedSkills = selectedSkills.filter(skill => !backgroundSkills.includes(skill));
    const userSelectedLanguages = selectedLanguages.filter(lang => !autoLanguages.includes(lang));
    
    if (maxSkillsToSelect > 0 && userSelectedSkills.length !== maxSkillsToSelect) {
      toast({
        variant: "destructive",
        title: "Seleção de perícias incompleta",
        description: `Você deve selecionar exatamente ${maxSkillsToSelect} perícia${maxSkillsToSelect > 1 ? 's' : ''} além das perícias do seu antecedente.`,
      });
      return;
    }

    if (maxLanguagesToSelect > 0 && userSelectedLanguages.length !== maxLanguagesToSelect) {
      toast({
        variant: "destructive",
        title: "Seleção de idiomas incompleta",
        description: `Você deve selecionar exatamente ${maxLanguagesToSelect} idioma${maxLanguagesToSelect > 1 ? 's' : ''} além dos idiomas automáticos.`,
      });
      return;
    }

    const characterDataWithSkills = {
      ...characterData,
      savingThrows: selectedSavingThrows,
      skills: selectedSkills,
      languages: selectedLanguages,
    };

    // Salvar dados no cache antes de navegar
    saveCharacterDataToCache(characterDataWithSkills);

    navigate("/character/equipment", { state: characterDataWithSkills });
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
            <Sparkles className="h-8 w-8 text-primary" />
            Perícias e Habilidades
          </h1>
          <p className="text-muted-foreground mt-2">
            Finalize seu personagem selecionando salvaguardas, perícias e idiomas
          </p>
        </div>

        {/* Salvaguardas - Layout Horizontal no Topo */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Salvaguardas</CardTitle>
            <CardDescription>
              Salvaguardas automáticas da classe {characterData.class}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingProficiencies ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="ml-2">Carregando proficiências...</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {savingThrows.map((st) => {
                  const isClassProficiency = selectedSavingThrows.includes(st.id);
                  return (
                    <div key={st.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`st-${st.id}`}
                        checked={isClassProficiency}
                        disabled={true}
                        className="opacity-60"
                      />
                      <Label 
                        htmlFor={`st-${st.id}`} 
                        className={`text-sm ${isClassProficiency ? 'text-primary font-semibold' : 'text-muted-foreground'}`}
                      >
                        {st.label}
                      </Label>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Perícias */}
          <Card>
            <CardHeader>
              <CardTitle>Perícias</CardTitle>
              <CardDescription>
                {maxSkillsToSelect > 0 ? (
                  <>
                    Escolha {maxSkillsToSelect} perícia{maxSkillsToSelect > 1 ? 's' : ''} nas quais seu personagem é treinado
                    <br />
                    <span className="text-sm text-muted-foreground">
                      Selecionadas: {selectedSkills.filter(skill => !backgroundSkills.includes(skill)).length}/{maxSkillsToSelect}
                      {backgroundSkills.length > 0 && (
                        <span className="text-blue-600 ml-2">
                          + {backgroundSkills.length} do antecedente
                        </span>
                      )}
                    </span>
                  </>
                ) : (
                  "Escolha as perícias nas quais seu personagem é treinado"
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
              {loadingProficiencies ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Carregando perícias...</span>
                </div>
              ) : availableSkills.length > 0 ? (
                availableSkills.map((skill) => {
                  const isBackgroundSkill = backgroundSkills.includes(skill.id);
                  const isSelected = selectedSkills.includes(skill.id);
                  const isDisabled = isBackgroundSkill || (!isSelected && selectedSkills.filter(s => !backgroundSkills.includes(s)).length >= maxSkillsToSelect && maxSkillsToSelect > 0);
                  
                  return (
                    <div key={skill.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`skill-${skill.id}`}
                        checked={isSelected}
                        onCheckedChange={() =>
                          toggleSelection(skill.id, selectedSkills, setSelectedSkills, maxSkillsToSelect, backgroundSkills)
                        }
                        disabled={isDisabled}
                      />
                      <Label 
                        htmlFor={`skill-${skill.id}`} 
                        className={`text-sm ${
                          isBackgroundSkill 
                            ? 'text-blue-600 font-semibold' 
                            : isDisabled
                            ? 'text-muted-foreground opacity-50'
                            : 'cursor-pointer'
                        }`}
                      >
                        {skill.label}
                        {isBackgroundSkill && (
                          <span className="text-xs text-blue-500 ml-1">(Antecedente)</span>
                        )}
                      </Label>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nenhuma perícia disponível para esta classe.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Idiomas */}
          <Card>
            <CardHeader>
              <CardTitle>Idiomas</CardTitle>
              <CardDescription>
                {maxLanguagesToSelect > 0 ? (
                  <>
                    Escolha {maxLanguagesToSelect} idioma{maxLanguagesToSelect > 1 ? 's' : ''} adicionais
                    <br />
                    <span className="text-sm text-muted-foreground">
                      Selecionados: {selectedLanguages.filter(lang => !autoLanguages.includes(lang)).length}/{maxLanguagesToSelect}
                      {autoLanguages.length > 0 && (
                        <span className="text-green-600 ml-2">
                          + {autoLanguages.length} automáticos
                        </span>
                      )}
                    </span>
                  </>
                ) : (
                  "Selecione os idiomas que seu personagem conhece"
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
              {languages.map((lang) => {
                const isAutoLanguage = autoLanguages.includes(lang);
                const isSelected = selectedLanguages.includes(lang);
                const isDisabled = isAutoLanguage || (!isSelected && selectedLanguages.filter(l => !autoLanguages.includes(l)).length >= maxLanguagesToSelect && maxLanguagesToSelect > 0);
                
                return (
                  <div key={lang} className="flex items-center space-x-2">
                    <Checkbox
                      id={`lang-${lang}`}
                      checked={isSelected}
                      onCheckedChange={() =>
                        toggleSelection(lang, selectedLanguages, setSelectedLanguages, maxLanguagesToSelect, autoLanguages)
                      }
                      disabled={isDisabled}
                    />
                    <Label 
                      htmlFor={`lang-${lang}`} 
                      className={`text-sm ${
                        isAutoLanguage 
                          ? 'text-green-600 font-semibold' 
                          : isDisabled
                          ? 'text-muted-foreground opacity-50'
                          : 'cursor-pointer'
                      }`}
                    >
                      {lang}
                      {isAutoLanguage && (
                        <span className="text-xs text-green-500 ml-1">(Automático)</span>
                      )}
                    </Label>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Resumo do Personagem */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Resumo do Personagem</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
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
                <span className="text-muted-foreground">Gênero:</span>
                <p className="font-semibold">{characterData.gender}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Antecedente:</span>
                <p className="font-semibold">{characterData.background}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Nível:</span>
                <p className="font-semibold">{characterData.level}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Botões de Ação */}
        <div className="flex justify-end gap-4 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(-1)}
            disabled={loading}
          >
            Voltar
          </Button>
          <Button 
            onClick={handleNext} 
            disabled={loading || 
              (maxSkillsToSelect > 0 && selectedSkills.filter(skill => !backgroundSkills.includes(skill)).length !== maxSkillsToSelect) ||
              (maxLanguagesToSelect > 0 && selectedLanguages.filter(lang => !autoLanguages.includes(lang)).length !== maxLanguagesToSelect)
            }
          >
            Próximo
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CharacterSkillsSelection;
