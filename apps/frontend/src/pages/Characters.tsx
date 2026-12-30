import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../lib/query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, Character } from "../lib/api";
import { Button } from "../components/ui/button";
import { Plus, LogOut, Pencil, Trash2 } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import characterPlaceholder from "../assets/character-placeholder.jpg";
import dungeonBg from "../assets/dungeon-bg.jpg";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";

// Removido interface Character duplicada - usando a do api.ts

const Characters = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["characters", page],
    queryFn: ({ signal }) => api.getCharacters(page, signal),
  });
  const characters = list.data?.characters ?? [];
  const remove = useMutation({
    mutationFn: (id: string) => api.deleteCharacter(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["characters"] }),
  });
  const [managingMode, setManagingMode] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [characterToDelete, setCharacterToDelete] = useState<Pick<
    Character,
    "name" | "_id"
  > | null>(null);

  const handleLogout = async () => {
    await api.logout();
    navigate("/auth");
  };

  const handleSelectCharacter = (characterId: string) => {
    navigate(`/character/${characterId}`);
  };

  const handleNewCharacter = () => {
    navigate("/character/new");
  };

  const handleDeleteCharacter = async () => {
    if (!characterToDelete) return;

    try {
      await remove.mutateAsync(characterToDelete._id);

      toast({
        title: "Personagem excluído",
        description: `${characterToDelete.name} foi removido com sucesso.`,
      });

      if (page > 1 && characters.length === 1) setPage(page - 1);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir personagem",
        description: error instanceof Error ? error.message : "Erro inesperado",
      });
    } finally {
      setDeleteDialogOpen(false);
      setCharacterToDelete(null);
    }
  };

  const openDeleteDialog = (character: Pick<Character, "name" | "_id">) => {
    setCharacterToDelete(character);
    setDeleteDialogOpen(true);
  };

  if (list.isError)
    return (
      <>
        <Button onClick={handleLogout}>Sair</Button>
        <Button onClick={() => list.refetch()}>
          Falha ao carregar. Tentar novamente
        </Button>
      </>
    );
  if (list.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4 py-24 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${dungeonBg})` }}
      >
        {/* Overlay escuro para melhorar legibilidade */}
        <div className="absolute inset-0 bg-background/80" />

        {/* Botão de Logout */}
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="absolute top-6 right-6 gap-2 text-muted-foreground hover:text-foreground z-10"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </Button>

        {/* Título */}
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-16 text-center z-10">
          Quem vai partir em uma aventura?
        </h1>

        {/* Avatares dos Personagens */}
        <div className="flex flex-wrap items-center justify-center gap-8 mb-12 max-w-4xl z-10">
          {characters.map((character) => (
            <div
              key={character._id}
              className="flex flex-col items-center gap-3 group relative"
            >
              <div
                className={`relative ${managingMode ? "cursor-default" : "cursor-pointer"}`}
                role={managingMode ? undefined : "button"}
                tabIndex={managingMode ? -1 : 0}
                onKeyDown={(e) => {
                  if (!managingMode && ["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    handleSelectCharacter(character._id);
                  }
                }}
                onClick={() =>
                  !managingMode && handleSelectCharacter(character._id)
                }
              >
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-border hover:border-primary transition-all duration-300 overflow-hidden bg-card">
                  <img
                    src={character.avatarUrl || characterPlaceholder}
                    alt={character.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>

                {/* Botões de Edição/Exclusão no Modo Gerenciar */}
                {managingMode && (
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2">
                    <Button
                      size="icon"
                      aria-label={"Editar " + character.name}
                      variant="secondary"
                      className="h-8 w-8 rounded-full"
                      onClick={() => handleSelectCharacter(character._id)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      aria-label={"Excluir " + character.name}
                      variant="destructive"
                      className="h-8 w-8 rounded-full"
                      onClick={() => openDeleteDialog(character)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              <span className="text-foreground break-all max-w-48 text-center font-medium text-lg">
                {character.name}
              </span>
            </div>
          ))}

          {/* Botão Adicionar Novo */}
          <div className="flex flex-col items-center gap-3 group">
            <button
              aria-label="Adicionar Novo"
              className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-dashed border-border hover:border-primary transition-all duration-300 flex items-center justify-center cursor-pointer bg-card/50 hover:bg-card"
              onClick={handleNewCharacter}
            >
              <Plus className="h-12 w-12 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
            <span className="text-muted-foreground font-medium text-lg">
              Adicionar Novo
            </span>
          </div>
        </div>

        {page > 1 && (
          <Button className="z-10" onClick={() => setPage(page - 1)}>
            Anterior
          </Button>
        )}
        {list.data.more && (
          <Button className="z-10" onClick={() => setPage(page + 1)}>
            Próxima
          </Button>
        )}
        <Button
          variant="outline"
          size="lg"
          onClick={() => setManagingMode(!managingMode)}
          className="px-8 z-10"
        >
          {managingMode ? "CONCLUIR" : "GERENCIAR PERFIS"}
        </Button>
      </div>

      {/* Dialog de Confirmação de Exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Personagem</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir{" "}
              <strong>{characterToDelete?.name}</strong>? Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCharacter}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Characters;
