import bn from "./bn.json";
import en from "./en.json";

export type SupportedLocale = "bn" | "en";
export type Dictionary = typeof bn;

const dictionaries: Record<SupportedLocale, Dictionary> = {
  bn,
  en,
};

export function getDictionary(locale: SupportedLocale = "bn"): Dictionary {
  return dictionaries[locale] ?? dictionaries.bn;
}
