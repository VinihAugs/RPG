import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { raceIds, classIds } from "../../../packages/domain/index.mjs";
const files = import.meta.glob<Record<string, string>>("./locales/*/*.json", {
  eager: true,
  import: "default",
});
export const languages = {
  "pt-BR": "Português (BR)",
  en: "English",
  ja: "日本語",
};
const resources = Object.fromEntries(
  Object.keys(languages).map((lang) => [
    lang,
    {
      translation: Object.fromEntries(
        Object.entries(files)
          .filter(([file]) => file.startsWith("./locales/" + lang + "/"))
          .map(([file, messages]) => [
            file.split("/")[3].slice(0, -5),
            messages,
          ]),
      ),
    },
  ]),
);
const preference = "arcane.language";
const saved = localStorage.getItem(preference);
const browser = navigator.language.split("-")[0];
const lng =
  saved && Object.prototype.hasOwnProperty.call(languages, saved)
    ? saved
    : ["en", "ja"].includes(browser)
      ? browser
      : "pt-BR";
i18n.on("languageChanged", (lang) => {
  document.documentElement.lang = lang;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", i18n.t("auth.tagline"));
  document.querySelectorAll("input,textarea,select").forEach((field) => {
    if (
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement ||
      field instanceof HTMLSelectElement
    )
      field.setCustomValidity("");
  });
});
void i18n
  .use(initReactI18next)
  .init({
    resources,
    lng,
    fallbackLng: "pt-BR",
    interpolation: { escapeValue: false },
    initAsync: false,
  });
export function changeLanguage(value: string) {
  if (Object.prototype.hasOwnProperty.call(languages, value)) {
    localStorage.setItem(preference, value);
    void i18n.changeLanguage(value);
  }
}
export function term(kind: "class" | "race", value: string) {
  const id = Object.entries(kind === "race" ? raceIds : classIds).find(
    ([, legacy]) => legacy === value,
  )?.[0];
  return id ? i18n.t(kind + "." + id) : value;
}
export function number(value: number) {
  return new Intl.NumberFormat(i18n.language).format(value);
}
export function apiError(status: number, endpoint: string) {
  const codes: Record<number, string> = {
    400: "common.badData",
    401: "common.denied",
    403: "common.forbidden",
    404: "common.missing",
    409: endpoint === "/auth/register" ? "auth.duplicate" : "common.conflict",
    413: "common.tooLarge",
    429: "common.limit",
    503: "common.unavailable",
  };
  return i18n.t(codes[status] ?? "common.unavailable");
}
export default i18n;
