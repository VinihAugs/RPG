import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { ArrowLeft } from "lucide-react";
import { api } from "../lib/api";

// Caminho do vídeo - será usado como fallback se não houver no banco
const videoFile = new URL("../assets/video/Cozy Pixel Tavern Nights 🎮🔥 Medieval Chill Music, Fireplace Ambience & Study Vibes.publer.com.mp4", import.meta.url).href;

const Tavern = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar vídeo do banco ou usar o arquivo local
    const loadVideo = async () => {
      try {
        const response = await api.getVideoTavern();
        if (response.success && response.video) {
          setVideoUrl(response.video);
        } else {
          // Se não houver vídeo no banco, usar o arquivo local
          setVideoUrl(videoFile);
        }
      } catch (error) {
        console.error('Erro ao carregar vídeo:', error);
        // Em caso de erro, usar o arquivo local
        setVideoUrl(videoFile);
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, []);

  useEffect(() => {
    // Quando o vídeo carregar, reproduzir automaticamente
    if (videoRef.current && !loading) {
      videoRef.current.play().catch((error) => {
        console.error('Erro ao reproduzir vídeo:', error);
      });
    }
  }, [videoUrl, loading]);

  const handleGoHome = () => {
    // Navegar para a página de personagens ou home
    navigate("/characters");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-white">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full h-full bg-black overflow-hidden">
      {/* Vídeo em fullscreen */}
      <video
        ref={videoRef}
        src={videoUrl}
        autoPlay
        loop
        muted={false}
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ zIndex: 1 }}
      />

      {/* Botão Voltar para Home */}
      <div className="absolute top-4 left-4 z-50">
        <Button
          onClick={handleGoHome}
          variant="default"
          className="bg-black/50 hover:bg-black/70 text-white border border-white/20 backdrop-blur-sm"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Home
        </Button>
      </div>
    </div>
  );
};

export default Tavern;

