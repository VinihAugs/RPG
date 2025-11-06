import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCharacterCache } from "@/hooks/useCharacterCache";
import { User, Upload } from "lucide-react";
import creationBg from "@/assets/character-creation-bg.jpg";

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
  gender?: string;
}

const CharacterDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const characterData = location.state as CharacterData;

  // Hook para cache de dados
  const { saveCharacterDataToCache, loadCharacterDataFromCache } = useCharacterCache();

  // Carregar dados do cache se não houver dados no state (evitar loop de navegação)
  useEffect(() => {
    if (!characterData) {
      const cachedData = loadCharacterDataFromCache();
      if (cachedData) {
        // Permanecer no fluxo seguro: voltar ao início do wizard
        navigate("/character/new", { replace: true });
      } else {
        navigate("/character/new", { replace: true });
      }
    }
  }, [characterData, navigate]);

  if (!characterData) {
    return null; // Mostrar loading enquanto verifica cache
  }

  const [alignment, setAlignment] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [eyes, setEyes] = useState("");
  const [skin, setSkin] = useState("");
  const [hair, setHair] = useState("");
  const [appearanceUrl, setAppearanceUrl] = useState("");
  const [personalityTraits, setPersonalityTraits] = useState("");
  const [ideals, setIdeals] = useState("");
  const [bonds, setBonds] = useState("");
  const [flaws, setFlaws] = useState("");

  const alignments = [
    "Leal e Bom",
    "Neutro e Bom",
    "Caótico e Bom",
    "Leal e Neutro",
    "Neutro",
    "Caótico e Neutro",
    "Leal e Mau",
    "Neutro e Mau",
    "Caótico e Mau",
  ];

  const handleAppearanceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAppearanceUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = () => {
    const characterDataWithDetails = {
      ...characterData,
      alignment,
      age: age ? parseInt(age) : undefined,
      height,
      weight,
      eyes,
      skin,
      hair,
      appearanceUrl,
      personalityTraits,
      ideals,
      bonds,
      flaws,
    };

    // Salvar dados no cache antes de navegar
    saveCharacterDataToCache(characterDataWithDetails);

    navigate("/character/skills", {
      state: characterDataWithDetails,
    });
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
            <User className="h-8 w-8 text-primary" />
            Detalhes do Personagem
          </h1>
          <p className="text-muted-foreground mt-2">
            Defina as características físicas e de personalidade do seu personagem
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Características Físicas */}
          <Card>
            <CardHeader>
              <CardTitle>Características Físicas</CardTitle>
              <CardDescription>Descreva a aparência do seu personagem</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="alignment">Tendência</Label>
                <Select value={alignment} onValueChange={setAlignment}>
                  <SelectTrigger id="alignment">
                    <SelectValue placeholder="Selecione a tendência" />
                  </SelectTrigger>
                  <SelectContent>
                    {alignments.map((align) => (
                      <SelectItem key={align} value={align}>
                        {align}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="age">Idade</Label>
                  <NumberInput
                    id="age"
                    min={1}
                    max={1000}
                    value={age === '' ? '' : (age ? parseInt(age) : '')}
                    onChange={(value) => setAge(value === '' ? '' : value.toString())}
                    placeholder="Ex: 25"
                  />
                </div>
                <div>
                  <Label htmlFor="height">Altura</Label>
                  <Input
                    id="height"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="Ex: 1,80m"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Peso</Label>
                  <Input
                    id="weight"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="Ex: 75kg"
                  />
                </div>
                <div>
                  <Label htmlFor="eyes">Olhos</Label>
                  <Input
                    id="eyes"
                    value={eyes}
                    onChange={(e) => setEyes(e.target.value)}
                    placeholder="Ex: Azuis"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="skin">Pele</Label>
                  <Input
                    id="skin"
                    value={skin}
                    onChange={(e) => setSkin(e.target.value)}
                    placeholder="Ex: Clara"
                  />
                </div>
                <div>
                  <Label htmlFor="hair">Cabelos</Label>
                  <Input
                    id="hair"
                    value={hair}
                    onChange={(e) => setHair(e.target.value)}
                    placeholder="Ex: Castanhos"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="appearance">Aparência do Personagem</Label>
                <div className="mt-2 flex items-center gap-4">
                  <label
                    htmlFor="appearance"
                    className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    Upload de Foto
                  </label>
                  <input
                    id="appearance"
                    type="file"
                    accept="image/*"
                    onChange={handleAppearanceUpload}
                    className="hidden"
                  />
                  {appearanceUrl && (
                    <img
                      src={appearanceUrl}
                      alt="Aparência"
                      className="h-16 w-16 rounded-full object-cover border-2 border-primary"
                    />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personalidade */}
          <Card>
            <CardHeader>
              <CardTitle>Personalidade</CardTitle>
              <CardDescription>Defina os traços de personalidade do seu personagem</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="traits">Traços de Personalidade</Label>
                <Textarea
                  id="traits"
                  value={personalityTraits}
                  onChange={(e) => setPersonalityTraits(e.target.value)}
                  placeholder="Descreva os traços de personalidade..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="ideals">Ideais</Label>
                <Textarea
                  id="ideals"
                  value={ideals}
                  onChange={(e) => setIdeals(e.target.value)}
                  placeholder="O que seu personagem valoriza..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="bonds">Ligações</Label>
                <Textarea
                  id="bonds"
                  value={bonds}
                  onChange={(e) => setBonds(e.target.value)}
                  placeholder="Com quem ou o que seu personagem tem laços..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="flaws">Defeitos</Label>
                <Textarea
                  id="flaws"
                  value={flaws}
                  onChange={(e) => setFlaws(e.target.value)}
                  placeholder="Quais são os defeitos do seu personagem..."
                  rows={3}
                />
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
          </CardContent>
        </Card>

        {/* Botões de Ação */}
        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Voltar
          </Button>
          <Button onClick={handleNext}>Próximo</Button>
        </div>
      </div>
    </div>
  );
};

export default CharacterDetails;
