import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import CombatFeedback from '../../src/components/CombatFeedback';
import ComboResult from '../../src/components/ComboResult';
import CombatEffectsOptions from '../../src/components/CombatEffectsOptions';
import { LocaleProvider } from '@/i18n/client';

function Preview() {
  const [combo, setCombo] = useState(0);
  const [serial, setSerial] = useState(0);
  const [outcome, setOutcome] = useState<'correct'|'incorrect'|'timeout'|null>(null);
  const [medalCount, setMedalCount] = useState(20);
  const [oni, setOni] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function play(count: number, result: 'correct'|'incorrect'|'timeout' = 'correct') {
    if (timer.current) clearTimeout(timer.current);
    setCombo(count); setSerial(n=>n+1); setOutcome(result);
    if (result === 'correct') setMedalCount(count);
    timer.current=setTimeout(()=>setOutcome(null),500);
  }
  const answers=Array.from({length:medalCount},(_,i)=>({problemId:`preview-${i}`,isCorrect:true,timeMs:1000}));
  return <LocaleProvider locale="ja">
    <main className="preview-shell">
      <header className="preview-header">
        <span className="preview-label">麻雀 辻斬る！ · 演出テスト</span>
        <h1>一閃の手応えを、試す。</h1>
        <p>ボタンを押すと、実際のゲームと同じエフェクトを再生します。</p>
        <p className="preview-note">プレイ回数・成績・ランキングには影響しません。</p>
      </header>
      <div className="preview-columns">
        <section className="preview-panel" aria-labelledby="effects-heading">
          <div className="preview-section-title"><h2 id="effects-heading">斬撃エフェクト</h2><span>約0.5秒</span></div>
          <div className="preview-stage" data-combat-stage>
            <CombatFeedback key={serial} combo={combo} earned={combo*100} answerCount={serial} outcome={outcome} base={100} oni={oni}/>
            <div className="preview-tiles" aria-hidden="true">{[1,2,3,4,5,6,7].map(n=><img key={n} src={`/tiles/p_ms${n}_1.png`} alt=""/>)}</div>
            <p className="preview-note">演出は牌の上に重ならない設計です。</p>
          </div>
          <p className="preview-field-label">見たい演出を選んで再生</p>
          <div className="preview-presets">
            {[[1,'Lv.1'],[3,'Lv.2'],[6,'Lv.3'],[10,'Lv.4'],[15,'Lv.5']].map(([n,label])=><button key={n} onClick={()=>play(Number(n))} aria-pressed={combo===n}>
              <strong>{label}</strong><span>{n===1?'通常の正解':`素点の${n}倍`}</span>
            </button>)}
          </div>
          <button className="preview-primary" onClick={()=>play(combo+1)}>斬る！ 連続正解を試す</button>
          <div className="preview-secondary">
            <button onClick={()=>play(0,'incorrect')}>不正解</button>
            <button onClick={()=>play(0,'timeout')}>時間切れ</button>
          </div>
          <label className="preview-oni"><input type="checkbox" checked={oni} onChange={e=>setOni(e.target.checked)}/>鬼斬りの獲得点を表示</label>
          <CombatEffectsOptions/>
        </section>
        <section className="preview-panel" aria-labelledby="medals-heading">
          <div className="preview-section-title"><h2 id="medals-heading">勲章プレビュー</h2><span>全4種類</span></div>
          <p className="preview-note">3・5・10・20連斬で順番に獲得。斬撃の再生と連動します。</p>
          <div className="preview-medal-options">
            <button onClick={()=>setMedalCount(0)} aria-pressed={medalCount===0}>未獲得の状態</button>
            <button onClick={()=>setMedalCount(20)} aria-pressed={medalCount===20}>すべて獲得した状態</button>
          </div>
          <ComboResult key={medalCount} answers={answers}/>
          <p className="preview-note preview-bottom-note">現在の勲章は、そのプレイ内での達成を表します。<br/>永続コレクションや交換機能はまだありません。</p>
        </section>
      </div>
    </main>
  </LocaleProvider>;
}
createRoot(document.getElementById('root')!).render(<Preview/>);
