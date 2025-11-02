import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sparkles, User, Sword, Package } from "lucide-react";
import creationBg from "@/assets/character-creation-bg.jpg";

const CharacterNew = () => {
  const navigate = useNavigate();

  const handleStartCreation = () => {
    navigate("/character/creation");
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat p-6 relative"
      style={{ backgroundImage: `url(${creationBg})` }}
    >
      <div className="absolute inset-0 bg-background/85" />

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-screen">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-foreground flex items-center justify-center gap-3 mb-4">
            <Sparkles className="h-12 w-12 text-primary" />
            Criar Novo Personagem
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Crie seu herói personalizado e embarque em aventuras épicas no mundo de D&D
          </p>
        </div>

        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Processo de Criação</CardTitle>
            <CardDescription className="text-center">
              Siga estas etapas para criar seu personagem completo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Etapa 1 */}
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Informações Básicas</h3>
                  <p className="text-sm text-muted-foreground">
                    Nome, raça, classe, atributos e avatar
                  </p>
                </div>
              </div>

              {/* Etapa 2 */}
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Perícias e Habilidades</h3>
                  <p className="text-sm text-muted-foreground">
                    Escolha perícias, salvaguardas e idiomas
                  </p>
                </div>
              </div>

              {/* Etapa 3 */}
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Detalhes do Personagem</h3>
                  <p className="text-sm text-muted-foreground">
                    Características físicas e personalidade
                  </p>
                </div>
              </div>

              {/* Etapa 4 */}
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Equipamentos e Itens</h3>
                  <p className="text-sm text-muted-foreground">
                    Escolha equipamentos e itens iniciais
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-4 pt-6">
              <Button
                variant="outline"
                onClick={() => navigate("/characters")}
                className="px-8"
              >
                Voltar
              </Button>
              <Button
                onClick={handleStartCreation}
                className="px-8"
                size="lg"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Começar Criação
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CharacterNew;
