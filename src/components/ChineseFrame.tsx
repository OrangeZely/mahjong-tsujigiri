// 画面のふちに金の中華フレーム（二重線＋四隅の回紋）を描く背景飾り。
// 内容より奥（-z-10）に固定し、タップは素通りさせる。
// ネイティブではノッチや角丸に隠れないよう、セーフエリアの内側に置く。

const EDGE_INSET = 6; // 画面端から外枠までの距離(px)
const CORNER = 56; // 四隅の飾りの大きさ(px)。図柄は 46 四方で描いて拡大する

// 左上用の回紋。ほかの角は反転して使う
function Corner({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 46 46"
      width={CORNER}
      height={CORNER}
      className={`absolute ${className}`}
      fill="none"
      stroke="currentColor"
    >
      {/* 枠線が角で交わる部分を背景色で隠す */}
      <rect x="0" y="0" width="34" height="34" className="fill-lacquer-700" stroke="none" />
      <rect x="1" y="1" width="32" height="32" strokeWidth="2" />
      <rect x="7" y="7" width="20" height="20" strokeWidth="1.5" />
      <path d="M13 21V13H21V18H17" strokeWidth="1.5" />
      {/* 外枠・内枠につながる鉤 */}
      <path d="M33 8H40V1" strokeWidth="1.5" />
      <path d="M8 33V40H1" strokeWidth="1.5" />
      <path d="M33 26H46" strokeWidth="1" />
      <path d="M26 33V46" strokeWidth="1" />
    </svg>
  );
}

export default function ChineseFrame() {
  const inset = (side: "top" | "right" | "bottom" | "left") =>
    `calc(env(safe-area-inset-${side}) + ${EDGE_INSET}px)`;

  return (
    <div
      aria-hidden
      className="fixed -z-10 pointer-events-none text-gold-400"
      style={{ top: inset("top"), right: inset("right"), bottom: inset("bottom"), left: inset("left") }}
    >
      {/* 外枠（太）と内枠（細）の二重線 */}
      <div className="absolute inset-0 border-2 border-gold-400/80" />
      <div className="absolute inset-[7px] border border-gold-400/50" />
      <Corner className="top-0 left-0" />
      <Corner className="top-0 right-0 -scale-x-100" />
      <Corner className="bottom-0 left-0 -scale-y-100" />
      <Corner className="bottom-0 right-0 -scale-100" />
    </div>
  );
}
