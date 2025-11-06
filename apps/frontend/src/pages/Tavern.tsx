import { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { api } from "../lib/api";

// Caminho do vídeo - fallback usando o vídeo no YouTube
const defaultVideoUrl = "https://youtu.be/Qg333ef7fJ4";

const isYouTubeUrl = (url: string) => /(?:youtube\.com|youtu\.be)/i.test(url);

const extractYouTubeId = (url: string) => {
  const shortMatch = url.match(/youtu\.be\/([^\?\&]+)/);
  if (shortMatch && shortMatch[1]) return shortMatch[1];

  const longMatch = url.match(/v=([^\&]+)/);
  if (longMatch && longMatch[1]) return longMatch[1];

  return "";
};

const buildYouTubeEmbedUrl = (url: string, muted: boolean) => {
  const videoId = extractYouTubeId(url);
  if (!videoId) return "";

  const base = `https://www.youtube.com/embed/${videoId}`;
  const params = new URLSearchParams({
    autoplay: "1",
    loop: "1",
    playlist: videoId,
    controls: "0",
    mute: muted ? "1" : "0",
    playsinline: "1",
    modestbranding: "1",
    rel: "0",
    showinfo: "0",
  });

  return `${base}?${params.toString()}`;
};

const Tavern = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const isYouTube = useMemo(() => isYouTubeUrl(videoUrl), [videoUrl]);
  const youTubeEmbedUrl = useMemo(
    () => (isYouTube ? buildYouTubeEmbedUrl(videoUrl, isMuted) : ""),
    [videoUrl, isMuted, isYouTube]
  );

  useEffect(() => {
    // Carregar vídeo do banco ou usar o arquivo local
    const loadVideo = async () => {
      try {
        const response = await api.getVideoTavern();
        if (response.success && response.video) {
          setVideoUrl(response.video);
        } else {
          // Se não houver vídeo no banco, usar o arquivo local
          setVideoUrl(defaultVideoUrl);
        }
      } catch (error) {
        console.error('Erro ao carregar vídeo:', error);
        // Em caso de erro, usar o arquivo local
        setVideoUrl(defaultVideoUrl);
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, []);

  useEffect(() => {
    // Quando o vídeo carregar, reproduzir automaticamente
    if (isYouTube || loading) {
      return;
    }

    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.play().catch((error) => {
        console.error('Erro ao reproduzir vídeo:', error);
      });
    }
  }, [videoUrl, loading, isYouTube]);

  const handleToggleMute = () => {
    if (isYouTube) {
      setIsMuted((prev) => !prev);
      return;
    }

    if (isYouTube) {
      setIsMuted((prev) => !prev);
      return;
    }

    const videoElement = videoRef.current;
    if (!videoElement) return;

    const nextMuted = !isMuted;
    videoElement.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      videoElement.play().catch((error) => {
        console.error('Erro ao reproduzir vídeo após ajustar áudio:', error);
      });
    }
  };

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
      {isYouTube ? (
        <iframe
          src={youTubeEmbedUrl}
          title="Taverna"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          className="absolute inset-0 w-full h-full"
          style={{ zIndex: 1, border: "none" }}
        />
      ) : (
        <video
          ref={videoRef}
          src={videoUrl}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          style={{ zIndex: 1 }}
        />
      )}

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

      {/* Controles de áudio */}
      <div className="absolute top-4 right-4 z-50">
        <Button
          onClick={handleToggleMute}
          variant="ghost"
          size="icon"
          className="rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/20 backdrop-blur-sm"
          title={isMuted ? "Ativar áudio" : "Desativar áudio"}
        >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </Button>
      </div>
    </div>
  );
};

export default Tavern;

