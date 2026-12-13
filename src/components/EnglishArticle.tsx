import Link from "next/link";
import { localePath, type Locale } from "@/i18n/locale";
export interface ArticleSection { title: string; paragraphs?: string[]; bullets?: string[]; table?: string[][]; }
// 英語・繁體中文・韓国語の記事ページ（日本語版は各ページが独自のレイアウトを持つ）
const NAV: Record<Exclude<Locale, "ja">, {guides: string; practice: string; home: string}> = {
 en: {guides: "Guides & glossary", practice: "Practice ⚔️", home: "Home"},
 "zh-Hant": {guides: "何切指南・用語集", practice: "去練習 ⚔️", home: "首頁"},
 ko: {guides: "가이드·용어집", practice: "연습하기 ⚔️", home: "홈"},
};
export default function EnglishArticle({title, intro, sections, practice, locale = "en", children}: {title: string; intro: string; sections: ArticleSection[]; practice?: string; locale?: Exclude<Locale, "ja">; children?: React.ReactNode}) {
 const nav = NAV[locale];
 return <main className="min-h-screen p-4 text-gray-200">
 <article className="max-w-2xl mx-auto py-8 leading-relaxed">
 <Link href={localePath("/guide/", locale)} className="text-sm text-gold-300 underline">{nav.guides}</Link>
 <h1 className="text-3xl font-black text-white mt-4 mb-3">{title}</h1><p className="text-red-100/75 mb-8">{intro}</p>
 <div className="space-y-8">{sections.map(section => <section key={section.title}>
 <h2 className="text-xl font-bold text-white mb-3">{section.title}</h2>
 {section.paragraphs?.map(p => <p key={p} className="mb-3 whitespace-pre-line">{p}</p>)}
 {section.bullets && <ul className="list-disc pl-6 space-y-2">{section.bullets.map(p => <li key={p}>{p}</li>)}</ul>}
 {section.table && <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr>{section.table[0].map(h=><th key={h} className="p-2 bg-black/25">{h}</th>)}</tr></thead><tbody>{section.table.slice(1).map((row,i)=><tr key={i} className="border-b border-gold-400/20">{row.map((cell,j)=><td key={j} className="p-2">{cell}</td>)}</tr>)}</tbody></table></div>}
 </section>)}</div>{children}
 <nav className="mt-10 flex flex-wrap gap-4"><Link href={practice ?? localePath("/", locale)} className="bg-gold-400 text-gray-900 px-6 py-3 rounded-xl font-bold">{nav.practice}</Link><Link href={localePath("/", locale)} className="px-4 py-3 underline">{nav.home}</Link></nav>
 </article></main>;
}
