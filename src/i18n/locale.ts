export const LOCALES = ["ja", "en", "zh-Hant", "ko"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_KEY = "tsujigiri_locale";

// URLの先頭。日本語だけ接頭辞なし（/ がそのまま日本語版）
const PREFIX: Record<Locale, string> = { ja: "", en: "/en", "zh-Hant": "/zh-hant", ko: "/ko" };
const PREFIX_RE = /^\/(en|zh-hant|ko)(?=\/|[?#]|$)/;

// 言語メニューの表記。どの言語の画面でも、その言語自身の書き方で出す
export const LOCALE_NAMES: Record<Locale, string> = { ja: "日本語", en: "English", "zh-Hant": "繁體中文", ko: "한국어" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function localeFromPath(path: string): Locale {
  const m = path.match(PREFIX_RE);
  if (!m) return "ja";
  return m[1] === "zh-hant" ? "zh-Hant" : (m[1] as Locale);
}

export function localePath(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const path = href.replace(PREFIX_RE, "") || "/";
  return PREFIX[locale] + (path.startsWith("/") ? path : "/" + path);
}

// 端末の第一言語で決める。中国語は簡体字・繁体字とも繁体字版へ（簡体字版はまだない）
export function preferredLocale(saved: string | null, languages: readonly string[]): Locale {
  if (isLocale(saved)) return saved;
  const first = languages[0]?.toLowerCase() ?? "";
  if (first.startsWith("ja")) return "ja";
  if (first.startsWith("zh")) return "zh-Hant";
  if (first.startsWith("ko")) return "ko";
  return "en";
}

export function browserLocale(): Locale {
  return typeof window !== "undefined" ? localeFromPath(window.location.pathname) : "ja";
}

/**
 * ネイティブのWebViewが全ページ遷移で開けるURLに直す。
 *
 * Capacitorのアセット配信は拡張子のないパスを解決できない。iOSは既定でルートの
 * index.html を返し、Androidは html5mode を切ると404相当になる。どちらも
 * 静的書き出しの `/en/` に到達できない。拡張子付きのパスはそのまま配信されるので、
 * ネイティブでの全ページ遷移だけ index.html を直接指す。
 *
 * localePath は先頭の言語接頭辞（`/en` など）を落として組み立て直すので、
 * `/en/index.html` を渡しても正しく往復する。アプリ内のリンク遷移はクライアントルーターが担うため、
 * この変換は全ページ遷移にだけ使う。
 */
export function staticExportHref(path: string): string {
  const [pathname, rest = ""] = [path.replace(/[?#].*$/, ""), path.slice(path.replace(/[?#].*$/, "").length)];
  if (/\.[^/]+$/.test(pathname)) return path;
  return pathname.replace(/\/?$/, "/") + "index.html" + rest;
}
