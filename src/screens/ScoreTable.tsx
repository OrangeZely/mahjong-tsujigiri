"use client";

import React, { useEffect, useState } from "react";
import { useI18n, useRouter } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages";
import AdBanner from "@/components/AdBanner";
import {
  LIMIT_HANDS,
  SCORE_FU,
  SCORE_HAN,
  isAheadOfTargets,
  isImpossible,
  isMangan,
  makuriTargets,
  minimumFu,
  minimumHand,
  payment,
  paymentFromBase,
  routeClears,
  type MakuriHand,
  type MakuriRoute,
  type MakuriSituation,
  type Payment,
} from "@/lib/score";

type Tab = "score" | "fu" | "makuri";

const TAB_HASH: Partial<Record<Tab, string>> = { fu: "#fu", makuri: "#makuri" };

const PLAYERS = ["A", "B", "C", "D"];

const LIMIT_LABELS: Record<(typeof LIMIT_HANDS)[number]["key"], MessageKey> = {
  mangan: "満貫",
  haneman: "跳満",
  baiman: "倍満",
  sanbaiman: "三倍満",
  yakuman: "役満",
};

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex bg-black/25 rounded-xl p-1 gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
            value === o.value ? "bg-gold-400 text-gray-900" : "text-gray-300 hover:bg-black/25"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function formatPayment(p: Payment, t: ReturnType<typeof useI18n>["t"], compact = false) {
  if (p.kind === "ron") return p.total.toLocaleString();
  if (p.kind === "tsumo-dealer") return compact ? p.each.toLocaleString() : t("{n}オール", { n: p.each.toLocaleString() });
  return `${p.fromNonDealer.toLocaleString()}/${p.fromDealer.toLocaleString()}`;
}

function ScoreTab() {
  const { t } = useI18n();
  const [dealer, setDealer] = useState(false);
  const [tsumo, setTsumo] = useState(false);

  // 表のマスは幅が狭いので、親のツモは「オール」を付けずに数字だけ出す（説明文で補う）
  const format = (p: Payment, compact = false) => formatPayment(p, t, compact);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2">
        <Segmented
          value={dealer ? "dealer" : "child"}
          options={[
            { value: "child", label: t("子") },
            { value: "dealer", label: t("親") },
          ]}
          onChange={(v) => setDealer(v === "dealer")}
        />
        <Segmented
          value={tsumo ? "tsumo" : "ron"}
          options={[
            { value: "ron", label: t("ロン") },
            { value: "tsumo", label: t("ツモ") },
          ]}
          onChange={(v) => setTsumo(v === "tsumo")}
        />
      </div>
      <p className="text-red-100/75 text-xs">
        {!tsumo
          ? t("ロンした人が、放銃した1人から受け取る点数")
          : dealer
            ? t("親のツモ：子3人がそれぞれ払う点数（○○オール）")
            : t("子のツモ：「子が払う点 / 親が払う点」")}
      </p>

      <div className="overflow-x-auto rounded-xl border border-gold-400/20">
        <table className="w-full text-center text-sm tabular-nums">
          <thead className="bg-black/25 text-gray-300">
            <tr>
              <th className="py-2 px-1 font-bold text-left pl-3 whitespace-nowrap">{t("符＼翻")}</th>
              {SCORE_HAN.map((han) => (
                <th key={han} className="py-2 px-1 font-bold">
                  {t("{n}翻", { n: han })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCORE_FU.map((fu) => (
              <tr key={fu} className="border-t border-gold-400/20">
                <th className="py-2 px-1 text-left pl-3 font-bold text-gray-300 whitespace-nowrap">{t("{n}符", { n: fu })}</th>
                {SCORE_HAN.map((han) => {
                  if (isImpossible(han, fu, tsumo)) {
                    return (
                      <td key={han} className="py-2 px-1 text-red-100/60">
                        —
                      </td>
                    );
                  }
                  if (isMangan(han, fu)) {
                    return (
                      <td key={han} className="py-2 px-1 text-amber-300 font-bold">
                        {t("満貫")}
                      </td>
                    );
                  }
                  return (
                    <td key={han} className={`py-2 px-1 text-white whitespace-nowrap ${tsumo && !dealer ? "text-xs" : ""}`}>
                      {format(payment(han, fu, dealer, tsumo), true)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section>
        <h2 className="text-lg font-black text-white mb-2">{t("満貫以上")}</h2>
        <div className="rounded-xl border border-gold-400/20 overflow-hidden">
          <table className="w-full text-sm tabular-nums">
            <tbody>
              {LIMIT_HANDS.map((limit, i) => (
                <tr key={limit.key} className={i > 0 ? "border-t border-gold-400/20" : ""}>
                  <th className="py-2 pl-3 text-left font-bold text-amber-300">{t(LIMIT_LABELS[limit.key])}</th>
                  <td className="py-2 text-red-100/75">
                    {limit.to === null
                      ? t("{n}翻以上", { n: limit.from })
                      : limit.from === limit.to
                        ? t("{n}翻", { n: limit.from })
                        : t("{from}〜{to}翻", { from: limit.from, to: limit.to })}
                  </td>
                  <td className="py-2 pr-3 text-right text-white font-bold">
                    {format(paymentFromBase(limit.base, dealer, tsumo))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-red-100/75 text-xs mt-2">{t("4翻40符以上・3翻70符以上も満貫になります")}</p>
      </section>

      <section className="bg-black/20 border border-gold-400/20 rounded-xl p-4 text-sm text-gray-300 space-y-2">
        <h2 className="text-white font-bold">{t("表の見方と注意")}</h2>
        <p>{t("「—」はその符と翻の組み合わせが存在しないことを表します（20符は平和ツモ、25符は七対子だけ）。")}</p>
        <p>{t("計算式は、基本点＝符×2の(翻＋2)乗。子は基本点×4、親は×6を、100点未満を切り上げて受け取ります。")}</p>
        <p>{t("本場（1本につき300点）と供託リーチ棒は含みません。4翻30符・3翻60符を満貫として扱うルール（切り上げ満貫）もあります。")}</p>
      </section>
    </div>
  );
}

function FuTab() {
  const { t } = useI18n();
  const router = useRouter();
  const rows: [MessageKey, string, string][] = [
    ["明刻（ポンした刻子）", "2", "4"],
    ["暗刻（自分でそろえた刻子）", "4", "8"],
    ["明槓（鳴いたカン）", "8", "16"],
    ["暗槓（自分でそろえたカン）", "16", "32"],
  ];
  const card = "bg-black/20 border border-gold-400/20 rounded-xl p-4";

  return (
    <div className="space-y-4 text-sm text-gray-200">
      <section className={card}>
        <h2 className="text-white font-bold mb-2">{t("① 基本の符")}</h2>
        <ul className="space-y-1">
          <li>{t("副底：どんな手でも 20符")}</li>
          <li>{t("門前でロン：+10符")}</li>
          <li>{t("ツモ：+2符（平和のツモは加えない）")}</li>
        </ul>
      </section>

      <section className={card}>
        <h2 className="text-white font-bold mb-2">{t("② 面子の符")}</h2>
        <p className="mb-2">{t("順子は0符。刻子・槓子は次のとおりです。")}</p>
        <table className="w-full text-center tabular-nums">
          <thead className="text-red-100/75 text-xs">
            <tr>
              <th className="text-left font-normal pb-1"></th>
              <th className="font-normal pb-1">{t("2〜8")}</th>
              <th className="font-normal pb-1">{t("1・9・字牌")}</th>
            </tr>
          </thead>
          <tbody className="text-white">
            {rows.map(([label, simple, terminal]) => (
              <tr key={label} className="border-t border-gold-400/20">
                <td className="text-left py-1.5">{t(label)}</td>
                <td>{t("{n}符", { n: simple })}</td>
                <td className="font-bold">{t("{n}符", { n: terminal })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={card}>
        <h2 className="text-white font-bold mb-2">{t("③ 雀頭の符")}</h2>
        <ul className="space-y-1">
          <li>{t("三元牌・場風・自風の雀頭：+2符")}</li>
          <li>{t("場風と自風が同じ風（連風牌）の雀頭：+4符")}</li>
          <li>{t("それ以外：0符")}</li>
        </ul>
      </section>

      <section className={card}>
        <h2 className="text-white font-bold mb-2">{t("④ 待ちの符")}</h2>
        <ul className="space-y-1">
          <li>{t("両面・シャンポン：0符")}</li>
          <li>{t("カンチャン・ペンチャン・単騎：+2符")}</li>
        </ul>
      </section>

      <section className={card}>
        <h2 className="text-white font-bold mb-2">{t("⑤ 合計して切り上げ")}</h2>
        <p>{t("①〜④を足して、10符単位に切り上げます（例：32符 → 40符）。")}</p>
      </section>

      <section className={card}>
        <h2 className="text-white font-bold mb-2">{t("決まった符になる手")}</h2>
        <ul className="space-y-1">
          <li>{t("平和のツモ：20符")}</li>
          <li>{t("七対子：25符（切り上げない）")}</li>
          <li>{t("鳴いた手で合計20符（喰い平和の形）のロン：30符")}</li>
        </ul>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => router.push("/guide/fu-calculation")}
          className="bg-black/25 border border-gold-400/40 text-white font-bold py-3 rounded-xl hover:bg-black/35 transition-colors"
        >
          {t("符計算の詳しい解説")}
        </button>
        <button
          onClick={() => router.push("/fu-game")}
          className="bg-purple-700 border border-purple-400 text-white font-bold py-3 rounded-xl hover:bg-purple-600 transition-colors"
        >
          {t("符計算モードで練習")}
        </button>
      </div>
    </div>
  );
}

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const { t } = useI18n();
  const button = "w-9 h-9 rounded-lg bg-black/25 text-white font-bold hover:bg-black/35 disabled:opacity-40";
  return (
    <div className="bg-black/20 border border-gold-400/20 rounded-xl p-2">
      <p className="text-gray-300 text-xs mb-1 text-center">{label}</p>
      <div className="flex items-center justify-between">
        <button aria-label={`${label} ${t("本数を減らす")}`} className={button} disabled={value === 0} onClick={() => onChange(value - 1)}>
          −
        </button>
        <span className="text-white font-bold tabular-nums">{value}</span>
        <button aria-label={`${label} ${t("本数を増やす")}`} className={button} onClick={() => onChange(value + 1)}>
          ＋
        </button>
      </div>
    </div>
  );
}

function MakuriTab() {
  const { t } = useI18n();
  const [inputs, setInputs] = useState(["26000", "30000", "24000", "20000"]);
  const [me, setMe] = useState(3);
  const [dealer, setDealer] = useState(0);
  const [target, setTarget] = useState<number | "top">("top");
  const [honba, setHonba] = useState(0);
  const [kyotaku, setKyotaku] = useState(0);

  const situation: MakuriSituation = {
    scores: inputs.map((value) => parseInt(value, 10) || 0),
    me,
    dealer,
    honba,
    kyotaku,
    target: target === me ? "top" : target,
  };
  const targets = makuriTargets(situation);
  // 差を見せる相手、兼「直撃」の相手。トップ狙いなら今いちばん上の人
  const leader = targets.reduce((a, b) => (situation.scores[b] > situation.scores[a] ? b : a));
  const opponents = PLAYERS.map((_, i) => i).filter((i) => i !== me);
  const routes: MakuriRoute[] = [{ kind: "tsumo" }, ...opponents.map((from) => ({ kind: "ron" as const, from }))];
  const ahead = isAheadOfTargets(situation);

  const handLabel = (hand: MakuriHand) =>
    hand.limit ? t(LIMIT_LABELS[hand.limit]) : t("{han}翻{fu}符", { han: hand.han, fu: hand.fu ?? 0 });
  const handPayment = (hand: MakuriHand, route: MakuriRoute) =>
    formatPayment(paymentFromBase(hand.base, me === dealer, route.kind === "tsumo"), t);
  const playerLabel = (i: number) => (i === dealer ? `${PLAYERS[i]}（${t("親")}）` : PLAYERS[i]);
  const toggle = (active: boolean) =>
    `px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
      active ? "bg-gold-400 text-gray-900" : "bg-black/25 text-gray-300 hover:bg-black/35"
    }`;

  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-lg font-black text-white mb-2">{t("点数状況")}</h2>
        <div className="space-y-2">
          {PLAYERS.map((name, i) => (
            <div key={name} className="flex items-center gap-2">
              <span className="w-5 text-white font-bold text-center">{name}</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label={t("{name}の点数", { name })}
                value={inputs[i]}
                onChange={(e) => setInputs(inputs.map((v, j) => (j === i ? e.target.value.replace(/[^\d-]/g, "") : v)))}
                className="min-w-0 flex-1 bg-black/25 border border-gold-400/40 rounded-lg px-3 py-2 text-white text-right font-bold tabular-nums"
              />
              <button aria-pressed={dealer === i} className={toggle(dealer === i)} onClick={() => setDealer(i)}>
                {t("親")}
              </button>
              <button aria-pressed={me === i} className={toggle(me === i)} onClick={() => setMe(i)}>
                {t("自分")}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-black text-white mb-2">{t("捲る相手")}</h2>
        <Segmented
          value={String(situation.target)}
          options={[
            { value: "top", label: t("トップ") },
            ...opponents.map((i) => ({ value: String(i), label: PLAYERS[i] })),
          ]}
          onChange={(v) => setTarget(v === "top" ? "top" : Number(v))}
        />
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Stepper label={t("本場")} value={honba} onChange={setHonba} />
        <Stepper label={t("供託（リーチ棒）")} value={kyotaku} onChange={setKyotaku} />
      </div>

      {ahead ? (
        <p className="bg-black/20 border border-gold-400/40 rounded-xl p-4 text-white font-bold">
          {situation.target === "top"
            ? t("すでにトップです。どのアガりでも順位は上がったままです")
            : t("すでに{name}より上です。どのアガりでも順位は入れ替わりません", { name: PLAYERS[leader] })}
        </p>
      ) : (
        <>
          <section>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <h2 className="text-lg font-black text-white">{t("必要なアガり")}</h2>
              <p className="text-amber-300 text-sm font-bold tabular-nums">
                {t("{name}まで{n}点差", {
                  name: PLAYERS[leader],
                  n: (situation.scores[leader] - situation.scores[me]).toLocaleString(),
                })}
              </p>
            </div>
            <div className="rounded-xl border border-gold-400/20 overflow-hidden">
              {routes.map((route, index) => {
                const hand = minimumHand(situation, route);
                return (
                  <div
                    key={route.kind === "ron" ? route.from : "tsumo"}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 ${index > 0 ? "border-t border-gold-400/20" : ""}`}
                  >
                    <div className="text-sm text-gray-200 font-bold">
                      {route.kind === "tsumo" ? t("ツモ") : t("{name}からロン", { name: playerLabel(route.from) })}
                      {route.kind === "ron" && route.from === leader && (
                        <span className="ml-1 text-xs text-amber-300">{t("直撃")}</span>
                      )}
                    </div>
                    {hand ? (
                      <div className="text-right tabular-nums whitespace-nowrap">
                        <div className="text-white font-bold">{handPayment(hand, route)}</div>
                        <div className="text-amber-300 text-xs">{handLabel(hand)}</div>
                      </div>
                    ) : (
                      <div className="text-red-100/75 text-xs text-right">{t("役満でも届きません")}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-black text-white mb-2">{t("翻ごとの条件")}</h2>
            <div className="overflow-x-auto rounded-xl border border-gold-400/20">
              <table className="w-full text-center text-sm tabular-nums">
                <thead className="bg-black/25 text-gray-300">
                  <tr>
                    <th className="py-2 pl-3 pr-1"></th>
                    {routes.map((route) => (
                      <th key={route.kind === "ron" ? route.from : "tsumo"} className="py-2 px-1 font-bold whitespace-nowrap">
                        {route.kind === "tsumo" ? t("ツモ") : t("{name}ロン", { name: PLAYERS[route.from] })}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SCORE_HAN.map((han) => (
                    <tr key={han} className="border-t border-gold-400/20">
                      <th className="py-2 pl-3 pr-1 text-left font-bold text-gray-300 whitespace-nowrap">{t("{n}翻", { n: han })}</th>
                      {routes.map((route) => {
                        const fu = minimumFu(situation, route, han);
                        return (
                          <td
                            key={route.kind === "ron" ? route.from : "tsumo"}
                            className={`py-2 px-1 whitespace-nowrap ${fu === null ? "text-red-100/60" : "text-white"}`}
                          >
                            {fu === null ? "—" : t("{n}符〜", { n: fu })}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {LIMIT_HANDS.map((limit) => (
                    <tr key={limit.key} className="border-t border-gold-400/20">
                      <th className="py-2 pl-3 pr-1 text-left font-bold text-amber-300 whitespace-nowrap">{t(LIMIT_LABELS[limit.key])}</th>
                      {routes.map((route) => {
                        const clears = routeClears(situation, route, limit.base);
                        return (
                          <td
                            key={route.kind === "ron" ? route.from : "tsumo"}
                            className={`py-2 px-1 ${clears ? "text-white font-bold" : "text-red-100/60"}`}
                          >
                            {clears ? "◯" : "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <section className="bg-black/20 border border-gold-400/20 rounded-xl p-4 text-sm text-gray-300 space-y-2">
        <h2 className="text-white font-bold">{t("捲り計算の見方")}</h2>
        <p>{t("相手が放銃すれば相手の点も減り、ツモなら相手も支払います（親被りを含む）。トップ狙いは他の人を上回れるかも一緒に見ています。")}</p>
        <p>{t("同点は捲りに含めません。満貫で同点になる場合などは、順位の扱いがルールによって変わるためです。")}</p>
        <p>{t("場に出ているリーチ棒は供託に入れてください。自分のリーチ棒はアガれば戻るので、差し引きはありません。切り上げ満貫は採用していません。")}</p>
      </section>
    </div>
  );
}

export default function ScoreTablePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("score");

  /* eslint-disable react-hooks/set-state-in-effect -- URLのハッシュ（#fu）はハイドレーション後に読む */
  useEffect(() => {
    if (window.location.hash === "#fu") setTab("fu");
    if (window.location.hash === "#makuri") setTab("makuri");
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const changeTab = (next: Tab) => {
    setTab(next);
    history.replaceState(null, "", TAB_HASH[next] ?? window.location.pathname + window.location.search);
  };

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-md mx-auto py-6">
        <h1 className="text-2xl font-black text-white mb-1">{t("📊 点数表・符計算表・捲り表")}</h1>
        <p className="text-red-100/75 text-sm mb-5">{t("アガったときの点数、符の数え方、捲りの条件をすぐ確認")}</p>

        <div className="mb-6">
          <Segmented
            value={tab}
            options={[
              { value: "score", label: t("点数表") },
              { value: "fu", label: t("符計算表") },
              { value: "makuri", label: t("捲り表") },
            ]}
            onChange={changeTab}
          />
        </div>

        {tab === "score" ? <ScoreTab /> : tab === "fu" ? <FuTab /> : <MakuriTab />}

        <div className="mt-8 text-center">
          <button
            onClick={() => router.push("/")}
            className="text-red-100/70 hover:text-gray-300 text-sm underline transition-colors"
          >
            {t("トップに戻る")}
          </button>
        </div>
      </div>
      <AdBanner />
    </main>
  );
}
