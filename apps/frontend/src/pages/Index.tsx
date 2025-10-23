import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Sparkles, Dices, Scroll, Users } from "lucide-react";
import heroBg from "../assets/hero-bg.jpg";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Users,
      title: "Múltiplos Personagens",
      description: "Gerencie todos os seus personagens em um único lugar"
    },
    {
      icon: Scroll,
      title: "Fichas Completas",
      description: "Status, equipamentos, magias e anotações organizados"
    },
    {
      icon: Dices,
      title: "Rolador de Dados",
      description: "Sistema integrado para rolar dados durante as sessões"
    },
    {
      icon: Sparkles,
      title: "Interface Mágica",
      description: "Design inspirado em fantasia medieval e aventuras épicas"
    }
  ];

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ 
          backgroundImage: `url(${heroBg})`,
          filter: "brightness(0.3)",
        }}
      />
      
      <div className="relative z-10">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-16 pt-12">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <Sparkles className="h-20 w-20 text-primary animate-pulse" />
                <div className="absolute inset-0 blur-xl bg-primary/50 animate-pulse" />
              </div>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-mystical bg-clip-text text-transparent">
              Arcane Registry
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/90 mb-8 max-w-2xl mx-auto">
              Seu gerenciador de fichas de aventuras épicas
            </p>
            
            <Button 
              onClick={() => navigate("/auth")}
              size="lg"
              className="text-lg px-8 py-6 shadow-glow hover:shadow-glow transition-all"
            >
              Começar Aventura
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-card/80 backdrop-blur-sm p-6 rounded-lg border border-border/50 hover:shadow-glow transition-all"
              >
                <feature.icon className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
