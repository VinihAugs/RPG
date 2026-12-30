import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <main className="min-h-screen grid place-content-center text-center">
      <h1 className="text-3xl mb-4">404 · Página não encontrada</h1>
      <Link className="text-secondary underline" to="/">
        Voltar ao início
      </Link>
    </main>
  );
}
