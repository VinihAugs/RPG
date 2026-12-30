import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { languages, changeLanguage } from "../i18n";
export function LanguageBar() {
  const { t, i18n } = useTranslation();
  return (
    <header className="flex justify-end bg-card text-secondary px-4 py-1 border-b">
      <label className="flex items-center gap-2 text-sm">
        <Languages size={16} aria-hidden />
        {t("common.language")}
        <select
          id="language"
          className="bg-background text-foreground border rounded-md px-2 py-1"
          value={i18n.language}
          onChange={(e) => changeLanguage(e.target.value)}
        >
          {Object.entries(languages).map(([lang, text]) => (
            <option key={lang} value={lang} lang={lang}>
              {text}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}
