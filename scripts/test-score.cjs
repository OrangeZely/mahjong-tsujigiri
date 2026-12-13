/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS test script. */
// 点数表（src/lib/score.ts）を、よく知られた早見表の値と突き合わせる
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require(path.join(process.cwd(), 'node_modules/typescript'));
const code = ts.transpileModule(fs.readFileSync('src/lib/score.ts', 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}}).outputText;
const mod = {exports: {}};
new Function('module', 'exports', code)(mod, mod.exports);
const {payment, paymentFromBase, isImpossible, isMangan, minimumHand, minimumFu, scoresAfterWin, isAheadOfTargets} = mod.exports;

const ron = (han, fu, dealer) => payment(han, fu, dealer, false).total;
const tsumo = (han, fu) => { const p = payment(han, fu, false, true); return `${p.fromNonDealer}/${p.fromDealer}`; };
const all = (han, fu) => payment(han, fu, true, true).each;

// 子ロン
assert.equal(ron(1, 30, false), 1000);
assert.equal(ron(1, 40, false), 1300);
assert.equal(ron(2, 25, false), 1600);
assert.equal(ron(2, 30, false), 2000);
assert.equal(ron(3, 30, false), 3900);
assert.equal(ron(3, 60, false), 7700);
assert.equal(ron(4, 30, false), 7700);
assert.equal(ron(1, 110, false), 3600);
assert.equal(ron(2, 110, false), 7100);
// 親ロン
assert.equal(ron(1, 30, true), 1500);
assert.equal(ron(2, 25, true), 2400);
assert.equal(ron(3, 30, true), 5800);
assert.equal(ron(4, 30, true), 11600);
assert.equal(ron(1, 110, true), 5300);
assert.equal(ron(2, 110, true), 10600);
// 子ツモ（子 / 親）
assert.equal(tsumo(1, 30), '300/500');
assert.equal(tsumo(2, 20), '400/700');
assert.equal(tsumo(3, 25), '800/1600');
assert.equal(tsumo(3, 30), '1000/2000');
assert.equal(tsumo(4, 30), '2000/3900');
// 親ツモ（オール）
assert.equal(all(1, 30), 500);
assert.equal(all(2, 20), 700);
assert.equal(all(3, 30), 2000);
assert.equal(all(4, 30), 3900);
// 満貫の境目
assert.ok(isMangan(4, 40));
assert.ok(isMangan(3, 70));
assert.ok(!isMangan(3, 60));
assert.ok(!isMangan(4, 30));
assert.equal(ron(4, 40, false), 8000);
// 満貫以上
const limit = (base) => [paymentFromBase(base, false, false).total, paymentFromBase(base, true, false).total];
assert.deepEqual(limit(2000), [8000, 12000]);
assert.deepEqual(limit(3000), [12000, 18000]);
assert.deepEqual(limit(4000), [16000, 24000]);
assert.deepEqual(limit(6000), [24000, 36000]);
assert.deepEqual(limit(8000), [32000, 48000]);
assert.equal(`${paymentFromBase(2000, false, true).fromNonDealer}/${paymentFromBase(2000, false, true).fromDealer}`, '2000/4000');
// 存在しない組み合わせ
assert.ok(isImpossible(1, 20, true));
assert.ok(isImpossible(2, 20, false));
assert.ok(!isImpossible(2, 20, true));
assert.ok(isImpossible(1, 25, false));
assert.ok(isImpossible(2, 25, true));
assert.ok(!isImpossible(2, 25, false));
assert.ok(!isImpossible(3, 25, true));

// 捲り計算（A:26000 B:30000 C:24000 D:20000、Dが自分、Aが親）
const A = 0, B = 1, C = 2, D = 3;
const base = {scores: [26000, 30000, 24000, 20000], me: D, dealer: A, honba: 0, kyotaku: 0, target: 'top'};
const ronFrom = (from) => ({kind: 'ron', from});
const TSUMO = {kind: 'tsumo'};
const label = (h) => (h === null ? null : h.limit ?? `${h.han}/${h.fu}`);
// トップ狙い：他家ロンはBとの差10000を超える必要あり → 跳満
assert.equal(label(minimumHand(base, ronFrom(A))), 'haneman');
assert.equal(label(minimumHand(base, ronFrom(C))), 'haneman');
// Bから直撃：Bは下がるがAの26000が残る → 6000超 → 6400
assert.equal(label(minimumHand(base, ronFrom(B))), '3/50');
// ツモ：満貫(2000/4000)だとD:28000 B:28000で同点なので届かず跳満
assert.deepEqual(scoresAfterWin(base, TSUMO, 2000), [22000, 28000, 22000, 28000]);
assert.equal(label(minimumHand(base, TSUMO)), 'haneman');
// Bだけを捲る：直撃は差の半分超 → 5200
const vsB = {...base, target: B};
assert.equal(label(minimumHand(vsB, ronFrom(B))), '3/40');
assert.equal(paymentFromBase(minimumHand(vsB, ronFrom(B)).base, false, false).total, 5200);
// 相手が親なら親被りの分だけツモ条件が軽くなる（どちらも差6000）
const sameGap = {...base, scores: [26000, 30000, 26000, 20000]};
assert.equal(paymentFromBase(minimumHand({...sameGap, target: A}, TSUMO).base, false, true).fromNonDealer, 1200);
assert.equal(paymentFromBase(minimumHand({...sameGap, target: C}, TSUMO).base, false, true).fromNonDealer, 1300);
// 自分が親のツモ：相手も1人分払うので差は「オール×4」で縮む
const meDealer = {...base, dealer: D, target: B};
assert.equal(paymentFromBase(minimumHand(meDealer, TSUMO).base, true, true).each, 2600);
// 自分が親のロンは×6
assert.equal(paymentFromBase(minimumHand(meDealer, ronFrom(A)).base, true, false).total, 10600);
// 本場と供託が必要点を下げる
const withSticks = {...base, target: B, honba: 2, kyotaku: 2}; // 他家ロン：差10000 - 2000 - 600
assert.equal(paymentFromBase(minimumHand(withSticks, ronFrom(A)).base, false, false).total, 7700);
assert.deepEqual(scoresAfterWin(withSticks, TSUMO, 2000), [26000 - 4200, 30000 - 2200, 24000 - 2200, 20000 + 8600 + 2000]);
// 翻ごとの最小符
assert.equal(minimumFu(vsB, ronFrom(B), 1), null);
assert.equal(minimumFu(vsB, ronFrom(B), 2), 80);
assert.equal(minimumFu(vsB, ronFrom(B), 3), 40);
assert.equal(minimumFu(vsB, ronFrom(B), 4), 25);
// 役満でも届かない・すでに上
assert.equal(minimumHand({...base, scores: [80000, 90000, 0, 0], target: 'top'}, ronFrom(C)), null);
assert.ok(isAheadOfTargets({...base, scores: [10000, 10000, 10000, 40000]}));
assert.ok(!isAheadOfTargets({...base, scores: [25000, 25000, 25000, 25000]}));
console.log('Score table checks passed.');
