import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { languages, changeLanguage } from "../i18n";
export function LanguageBar() {
  const { t, i18n } = useTranslation();
  return (
    <header className="registry-bar">
      <div className="registry-width">
        <div className="wordmark">
          <img src="/crest.svg" alt="" width="34" height="34" />
          Arcane Registry
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Languages size={16} aria-hidden />
          <span>{t("common.language")}</span>
          <select
            id="language"
            aria-label={t("common.language")}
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
      </div>
    </header>
  );
}
