import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles } from "lucide-react";

const CharacterCreationForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    race: "",
    class: "",
    level: 1,
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
  });

  const races = [
    "Humano", "Elfo", "Anão", "Halfling", "Draconato", 
    "Gnomo", "Meio-Elfo", "Meio-Orc", "Tiefling"
  ];

  const classes = [
    "Bárbaro", "Bardo", "Clérigo", "Druida", "Guerreiro",
    "Monge", "Paladino", "Patrulheiro", "Ladino", "Feiticeiro",
    "Bruxo", "Mago"
  ];

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
    const dexterityMod = Math.floor((formData.dexterity - 10) / 2);
    return 10 + dexterityMod;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { character } = await api.createCharacter({
        name: formData.name,
        race: formData.race,
        class: formData.class,
        level: formData.level,
        attributes: {
          strength: formData.strength,
          dexterity: formData.dexterity,
          constitution: formData.constitution,
          intelligence: formData.intelligence,
          wisdom: formData.wisdom,
          charisma: formData.charisma,
        },
      });

      toast({
        title: "Personagem criado!",
        description: `${formData.name} foi adicionado à sua coleção.`,
      });

      navigate(`/character/${character._id}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar personagem",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Informações Básicas
            </CardTitle>
            <CardDescription>Defina o nome, raça e classe do personagem</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
              <Label htmlFor="race">Raça *</Label>
              <Select
                value={formData.race}
                onValueChange={(value) => handleInputChange("race", value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a raça" />
                </SelectTrigger>
                <SelectContent>
                  {races.map((race) => (
                    <SelectItem key={race} value={race}>
                      {race}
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
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a classe" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls} value={cls}>
                      {cls}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">Nível Inicial</Label>
              <Input
                id="level"
                type="number"
                min="1"
                max="20"
                value={formData.level}
                onChange={(e) => handleInputChange("level", parseInt(e.target.value))}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atributos</CardTitle>
            <CardDescription>Defina os valores dos atributos (8-18)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "strength", label: "Força" },
              { key: "dexterity", label: "Destreza" },
              { key: "constitution", label: "Constituição" },
              { key: "intelligence", label: "Inteligência" },
              { key: "wisdom", label: "Sabedoria" },
              { key: "charisma", label: "Carisma" },
            ].map((attr) => (
              <div key={attr.key} className="grid grid-cols-2 gap-4 items-center">
                <Label htmlFor={attr.key}>{attr.label}</Label>
                <Input
                  id={attr.key}
                  type="number"
                  min="1"
                  max="20"
                  value={formData[attr.key as keyof typeof formData]}
                  onChange={(e) => handleInputChange(attr.key, parseInt(e.target.value))}
                  className="text-center"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Status Calculados</CardTitle>
            <CardDescription>Valores automáticos baseados em classe e atributos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Pontos de Vida</div>
                <div className="text-3xl font-bold text-primary">{formData.class ? calculateHP() : "?"}</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Classe de Armadura</div>
                <div className="text-3xl font-bold text-secondary">{calculateAC()}</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Experiência Inicial</div>
                <div className="text-3xl font-bold text-accent">0 XP</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4 mt-6">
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
          Criar Personagem
        </Button>
      </div>
    </form>
  );
};

export default CharacterCreationForm;
