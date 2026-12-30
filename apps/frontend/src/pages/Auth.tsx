import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api, TokenManager, GoogleAuthData } from "../lib/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Label } from "../components/ui/label";
import { useToast } from "../hooks/use-toast";
import { useGoogleAuth } from "../hooks/useGoogleAuth";
import heroBg from "../assets/citadel.svg?no-inline";
import { Loader2, Sparkles } from "lucide-react";

const Auth = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleGoogleLogin = async (googleData: GoogleAuthData) => {
    setLoading(true);

    try {
      await api.loginWithGoogle(googleData);

      toast({
        title: t("auth.logged"),
        description: t("auth.welcome"),
      });

      navigate("/characters");
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("auth.loginError"),
        description:
          error instanceof Error ? error.message : t("common.unexpected"),
      });
    } finally {
      setLoading(false);
    }
  };

  const failed = useGoogleAuth(handleGoogleLogin);

  useEffect(() => {
    // Verificar se já está autenticado
    if (TokenManager.isAuthenticated()) {
      navigate("/characters");
    }
  }, [navigate]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      password.trim().length < 10 ||
      new TextEncoder().encode(password).length > 72
    ) {
      toast({ variant: "destructive", title: t("auth.policy") });
      return;
    }
    setLoading(true);

    try {
      await api.register({
        name,
        email,
        password,
      });

      toast({
        title: t("auth.registered"),
        description: t("auth.ready"),
      });

      navigate("/characters");
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("auth.regError"),
        description:
          error instanceof Error ? error.message : t("common.unexpected"),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.login({
        email,
        password,
      });

      toast({
        title: t("auth.hello"),
        description: t("auth.success"),
      });

      navigate("/characters");
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("auth.loginError"),
        description:
          error instanceof Error ? error.message : t("common.unexpected"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url("${heroBg}")`,
          filter: "brightness(0.64) blur(1px)",
        }}
      />

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-md backdrop-blur-sm bg-card/90 shadow-card border-border/50">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Sparkles className="h-12 w-12 text-primary animate-pulse" />
                <div className="absolute inset-0 blur-xl bg-primary/50 animate-pulse" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-mystical bg-clip-text text-transparent">
              Arcane Registry
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {t("auth.tagline")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login">{t("auth.login")}</TabsTrigger>
                <TabsTrigger value="signup">{t("auth.signup")}</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">{t("auth.email")}</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={loading}
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">{t("auth.password")}</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      autoComplete="current-password"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {t("auth.enter")}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">{t("common.name")}</Label>
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder={t("auth.yourName")}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={loading}
                      autoComplete="name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">{t("auth.email")}</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={loading}
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">
                      {t("auth.password")}
                    </Label>
                    <Input
                      id="signup-password"
                      minLength={10}
                      aria-describedby="policy"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      autoComplete="new-password"
                    />{" "}
                    <small id="policy">{t("auth.policy")}</small>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {t("auth.register")}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
              <>
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card/90 px-2 text-muted-foreground">
                      {t("auth.other")}
                    </span>
                  </div>
                </div>

                {/* Botão do Google */}
                <div className="space-y-4">
                  <div id="google-signin-button" className="w-full"></div>
                </div>
                {failed && <p role="alert">{t("auth.googleFail")}</p>}
              </>
            )}{" "}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
