// 解答時の効果音・振動・全画面の斬撃。音源ファイルと描画ライブラリは使わず、配点やタイマーにも触れない。
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

export type CombatOutcome = "correct" | "incorrect" | "timeout";

// 回答待ちの500ms以内に消す。次の問題に重ねない。
const HIT_STOP_MS = 45;
const BURST_MS = 440;
const TAP_FRESH_MS = 1000;

let lastTap: { x: number; y: number; at: number } | null = null;
let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let master: AudioNode | null = null;

function audioContext(): AudioContext | null {
  if (audio) return audio;
  const Ctor = window.AudioContext;
  if (!Ctor) return null;
  try {
    audio = new Ctor();
    return audio;
  } catch {
    return null;
  }
}

// ブラウザは操作の中でしか音を鳴らせないので、タップで解錠しつつ位置も覚える。
export function watchCombatTaps(): () => void {
  const onPointerDown = (event: PointerEvent) => {
    lastTap = { x: event.clientX, y: event.clientY, at: performance.now() };
    const context = audioContext();
    if (context?.state === "suspended") void context.resume().catch(() => {});
  };
  window.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
  return () => window.removeEventListener("pointerdown", onPointerDown, { capture: true });
}

function noiseBuffer(context: BaseAudioContext): AudioBuffer {
  if (noise?.sampleRate === context.sampleRate) return noise;
  noise = context.createBuffer(1, Math.floor(context.sampleRate * 0.4), context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

function tone(
  context: BaseAudioContext, output: AudioNode, type: OscillatorType, from: number, to: number,
  gain: number, start: number, length: number,
) {
  const osc = context.createOscillator();
  const env = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  env.gain.setValueAtTime(gain, start);
  env.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(env).connect(output);
  osc.start(start);
  osc.stop(start + length);
}

// 帯域を絞ったノイズ。立ち上がりを付けると「シュッ」、付けないと「ザシュッ」になる。
function noiseBurst(
  context: BaseAudioContext, output: AudioNode, filterType: BiquadFilterType,
  from: number, to: number, gain: number, start: number, attack: number, length: number,
) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const env = context.createGain();
  source.buffer = noiseBuffer(context);
  source.loop = true;
  filter.type = filterType;
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + length);
  env.gain.setValueAtTime(attack > 0 ? 0.0001 : gain, start);
  if (attack > 0) env.gain.exponentialRampToValueAtTime(gain, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(env).connect(output);
  source.start(start);
  source.stop(start + length);
}

// 刃の響きは倍音が整数倍にならない金属音にする（整数倍だと鈴やチャイムに聞こえる）。
const BLADE_PARTIALS = [2350, 3720, 5180, 7430];

function bladeCut(
  context: BaseAudioContext, output: AudioNode, start: number,
  pitch: number, weight: number, ring: number,
) {
  const hit = start + 0.055;
  noiseBurst(context, output, "bandpass", 800, 5000, 1.8, start, 0.045, 0.09); // 振り抜く風切り音
  noiseBurst(context, output, "highpass", 2600, 5200, 0.6, hit, 0, 0.05); // 刃が入る瞬間
  tone(context, output, "sine", 190, 60, 0.28 + weight * 0.3, hit, 0.07 + weight * 0.05); // 手応えの低音
  BLADE_PARTIALS.forEach((partial, i) => {
    tone(context, output, "sine", partial * pitch, partial * pitch * 0.992,
      0.17 / (i + 1), hit, ring / (1 + i * 0.35));
  });
}

export function scheduleCombatSound(
  context: BaseAudioContext, output: AudioNode, outcome: CombatOutcome,
  level: number, levelUp: boolean, now: number,
) {
  if (outcome === "correct") {
    // レベルが上がるほど刃が重く、響きも長くなる。
    const pitch = 2 ** (level * 1.5 / 12);
    bladeCut(context, output, now, pitch, level / 4, 0.24 + level * 0.04);
    if (levelUp) {
      bladeCut(context, output, now + 0.1, pitch * 1.12, 1, 0.6);
      tone(context, output, "sine", 120, 42, 0.5, now + 0.155, 0.32);
    }
  } else if (outcome === "incorrect") {
    tone(context, output, "triangle", 170, 70, 0.3, now, 0.2);
  } else {
    tone(context, output, "triangle", 230, 180, 0.2, now, 0.09);
    tone(context, output, "triangle", 170, 120, 0.2, now + 0.12, 0.13);
  }
}

// 音が重なっても割れないよう、最後に圧縮して音量を抑える。
export function combatSoundOutput(context: BaseAudioContext): AudioNode {
  const compressor = context.createDynamicsCompressor();
  const volume = context.createGain();
  volume.gain.value = 0.6;
  compressor.connect(volume).connect(context.destination);
  return compressor;
}

export function playCombatSound(outcome: CombatOutcome, level: number, levelUp: boolean) {
  const context = audioContext();
  if (!context || context.state !== "running") return;
  master ??= combatSoundOutput(context);
  scheduleCombatSound(context, master, outcome, level, levelUp, context.currentTime);
}

export function playCombatHaptic(outcome: CombatOutcome, levelUp: boolean) {
  const request = outcome === "correct"
    ? levelUp
      ? Haptics.notification({ type: NotificationType.Success })
      : Haptics.impact({ style: ImpactStyle.Light })
    : Haptics.impact({ style: ImpactStyle.Medium });
  // 非対応のブラウザや、プラグインを含まない旧バージョンのアプリでは何もしない。
  void request.catch(() => {});
}

export function shakeCombatStage(outcome: CombatOutcome, levelUp: boolean) {
  const stage = document.querySelector<HTMLElement>("[data-combat-stage]");
  if (!stage?.animate) return;
  if (outcome === "correct") {
    const d = levelUp ? 6 : 2.5;
    // 冒頭を一瞬止めて手応えを作る（見た目のみ。時間の進みは変えない）。
    stage.animate([
      { transform: "scale(1.012)", offset: 0 },
      { transform: "scale(1.012)", offset: 0.18 },
      { transform: `translate(${d}px, ${-d}px)`, offset: 0.34 },
      { transform: `translate(${-d * 0.7}px, ${d * 0.6}px)`, offset: 0.52 },
      { transform: `translate(${d * 0.35}px, ${d * 0.3}px)`, offset: 0.72 },
      { transform: "none", offset: 1 },
    ], { duration: levelUp ? 300 : 240, easing: "linear" });
  } else {
    stage.animate([
      { transform: "none" },
      { transform: "translateX(-5px)" },
      { transform: "translateX(4px)" },
      { transform: "translateX(-2px)" },
      { transform: "none" },
    ], { duration: 220, easing: "ease-out" });
  }
}

interface Spark {
  x: number; y: number; vx: number; vy: number; life: number; width: number; color: string;
}

function burstOrigin(fallback: DOMRect | undefined) {
  if (lastTap && performance.now() - lastTap.at < TAP_FRESH_MS) return lastTap;
  if (fallback) return { x: fallback.left + fallback.width / 2, y: fallback.top + fallback.height / 2 };
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

function drawSlash(
  ctx: CanvasRenderingContext2D, x: number, y: number, angle: number,
  reach: number, thickness: number, alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const gradient = ctx.createLinearGradient(-reach, 0, reach, 0);
  gradient.addColorStop(0, "rgba(232,184,74,0)");
  gradient.addColorStop(0.45, `rgba(246,218,143,${alpha})`);
  gradient.addColorStop(0.55, `rgba(255,252,238,${alpha})`);
  gradient.addColorStop(1, "rgba(232,184,74,0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(-reach, 0);
  ctx.quadraticCurveTo(0, -thickness, reach, 0);
  ctx.quadraticCurveTo(0, thickness, -reach, 0);
  ctx.fill();
  ctx.restore();
}

// 全画面の透明キャンバスを出し、描き終えたら取り除く。入力は常に下の画面へ通す。
export function playCombatBurst(tier: number, levelUp: boolean, gain: number, fallback?: DOMRect) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "combat-burst";
  document.body.appendChild(canvas);
  ctx.scale(scale, scale);

  const { x, y } = burstOrigin(fallback);
  const reach = Math.hypot(width, height);
  const angle = -0.32 + (Math.random() - 0.5) * 0.3;
  const colors = tier >= 3 ? ["#fff8df", "#ffb347", "#ff5a3c"] : ["#fff8df", "#f6da8f", "#e8b84a"];
  const count = [22, 34, 50, 76, 110][tier];
  const sparks: Spark[] = Array.from({ length: count }, () => {
    const direction = Math.random() * Math.PI * 2;
    const speed = 240 + Math.random() * (560 + tier * 140);
    return {
      x, y,
      vx: Math.cos(direction) * speed,
      vy: Math.sin(direction) * speed,
      life: 0.5 + Math.random() * 0.5,
      width: 1 + Math.random() * 1.8,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  });

  // 描画が止まる状況（バックグラウンド等）でも、次の問題に残さない。
  const failsafe = setTimeout(() => canvas.remove(), BURST_MS + 40);
  const started = performance.now();
  let previous = started;
  const frame = (time: number) => {
    const elapsed = time - started;
    const dt = Math.min(time - previous, 40) / 1000;
    previous = time;
    ctx.clearRect(0, 0, width, height);
    if (elapsed >= BURST_MS || !canvas.isConnected) {
      clearTimeout(failsafe);
      canvas.remove();
      return;
    }
    const progress = elapsed / BURST_MS;
    ctx.globalCompositeOperation = "lighter";

    if (levelUp && elapsed < 140) {
      ctx.fillStyle = `rgba(255,236,190,${0.2 * (1 - elapsed / 140)})`;
      ctx.fillRect(0, 0, width, height);
    }

    // 斬線は最初の一瞬で伸び切り、細くなって消える。
    const slashAlpha = Math.max(0, 1 - elapsed / 240);
    const slashReach = reach * Math.min(1, elapsed / 50 + 0.2);
    const thickness = (levelUp ? 16 : 10) * slashAlpha;
    if (slashAlpha > 0) {
      drawSlash(ctx, x, y, angle, slashReach, thickness, slashAlpha);
      if (levelUp) drawSlash(ctx, x, y, -angle - 0.5, slashReach, thickness, slashAlpha);
    }

    if (elapsed < HIT_STOP_MS) {
      const flash = ctx.createRadialGradient(x, y, 0, x, y, 70);
      flash.addColorStop(0, "rgba(255,250,230,.9)");
      flash.addColorStop(1, "rgba(255,220,140,0)");
      ctx.fillStyle = flash;
      ctx.fillRect(x - 70, y - 70, 140, 140);
    } else {
      if (levelUp) {
        ctx.strokeStyle = `rgba(246,218,143,${(1 - progress) * 0.8})`;
        ctx.lineWidth = 5 * (1 - progress) + 0.5;
        ctx.beginPath();
        ctx.arc(x, y, 30 + progress * Math.min(width, height) * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineCap = "round";
      for (const spark of sparks) {
        const remaining = 1 - (elapsed - HIT_STOP_MS) / ((BURST_MS - HIT_STOP_MS) * spark.life);
        if (remaining <= 0) continue;
        spark.vx *= 1 - 3 * dt;
        spark.vy = spark.vy * (1 - 3 * dt) + 620 * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        ctx.strokeStyle = spark.color;
        ctx.globalAlpha = remaining;
        ctx.lineWidth = spark.width;
        ctx.beginPath();
        ctx.moveTo(spark.x, spark.y);
        ctx.lineTo(spark.x - spark.vx * 0.03, spark.y - spark.vy * 0.03);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 獲得点は手元から浮かび上がる。
    const rise = 1 - (1 - Math.min(1, progress * 1.6)) ** 3;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = Math.min(1, (1 - progress) * 2.5);
    ctx.font = `900 ${levelUp ? 30 : 24}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#33080c";
    const label = `+${gain.toLocaleString()}`;
    const labelX = Math.min(Math.max(x, 50), width - 50);
    const labelY = Math.max(y - 24 - rise * 46, 34);
    ctx.strokeText(label, labelX, labelY);
    ctx.fillStyle = "#fff0bc";
    ctx.fillText(label, labelX, labelY);
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
