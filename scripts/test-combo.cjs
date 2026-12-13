/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const ts = require("typescript");
const source = fs.readFileSync(path.join(__dirname, "../src/lib/combo.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const mod = { exports: {} };
vm.runInNewContext(compiled, { exports: mod.exports });
const { comboStats, comboMedal, comboTier, nextComboTarget, correctAnswerGain, earnedScore, scoreFxLevel } = mod.exports;
for (const [count, tier] of [[0, 0], [2, 0], [3, 1], [4, 1], [5, 2], [9, 2], [10, 3], [19, 3], [20, 4], [100, 4]]) {
  assert.equal(comboTier(count), tier);
}
const stats = (...values) => JSON.parse(JSON.stringify(comboStats(values.map(isCorrect => ({ isCorrect })))));

assert.deepEqual(stats(), { current: 0, best: 0 });
assert.deepEqual(stats(false, false), { current: 0, best: 0 });
assert.deepEqual(stats(true, true, true, false, true), { current: 1, best: 3 });
assert.deepEqual(stats(true, false, true, true, true), { current: 3, best: 3 });
assert.deepEqual(JSON.parse(JSON.stringify(comboStats([
  { isCorrect: true }, { isCorrect: true }, { isCorrect: false, timedOut: true },
]))), { current: 0, best: 2 });

for (const [count, medal, target] of [
  [0, null, 3], [2, null, 3], [3, "疾風", 5], [4, "疾風", 5],
  [5, "烈火", 10], [9, "烈火", 10], [10, "無双", 20],
  [19, "無双", 20], [20, "剣神", null], [100, "剣神", null],
]) {
  assert.equal(comboMedal(count), medal);
  assert.equal(nextComboTarget(count), target);
}
// 表示は「次に得る点」ではなく「今得た点」。3モードの素点と8倍上限を確認。
for (const base of [100, 1000]) {
  for (const [count, multiplier] of [[1, 1], [2, 2], [3, 4], [4, 8], [20, 8], [10000, 8]]) {
    assert.equal(correctAnswerGain(base, count, true), base * multiplier);
    assert.equal(correctAnswerGain(base, count, false), base);
  }
}
// 演出レベルは連続でなくても積み上がり、不正解で下がらない。
const answersOf = (...values) => values.map(isCorrect => ({ isCorrect }));
assert.equal(earnedScore(answersOf(true, false, true, false, true), 100, false), 300);
assert.equal(earnedScore(answersOf(true, true, true, false, true), 100, true), 800);
for (const base of [100, 1000]) {
  for (const [units, level] of [[0, 0], [2, 0], [3, 1], [5, 1], [6, 2], [10, 3], [14, 3], [15, 4], [99, 4]]) {
    assert.equal(scoreFxLevel(units * base, base), level);
  }
}
console.log("Combo checks passed: resets, timeouts, best streak, medal boundaries, all score bases and multiplier cap.");
