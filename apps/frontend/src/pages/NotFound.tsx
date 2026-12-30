import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
export default function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="min-h-screen grid place-content-center text-center">
      <h1 className="text-3xl mb-4">{t("common.notFound")}</h1>
      <Link className="text-secondary underline" to="/">
        {t("common.home")}
      </Link>
    </main>
  );
}
