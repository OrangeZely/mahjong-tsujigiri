import { messages, type MessageKey } from "./messages";
import { messagesZhHant } from "./messages-zh-hant";
import { messagesKo } from "./messages-ko";
import type { Locale } from "./locale";

const extra: Record<"zh-Hant" | "ko", Record<MessageKey, string>> = { "zh-Hant": messagesZhHant, ko: messagesKo };

export function translate(locale: Locale, key: MessageKey, values: Record<string, string | number> = {}): string {
  const text = locale === "ja" || locale === "en" ? messages[key][locale] : extra[locale][key];
  return text.replace(/\{(\w+)\}/g, (match, name: string) => name in values ? String(values[name]) : match);
}
