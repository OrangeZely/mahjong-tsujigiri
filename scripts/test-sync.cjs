/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS test script. */
// ログイン時の記録の統合（src/lib/syncMerge.ts）と、ログイン補助（src/lib/auth.ts）を確かめる
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = process.cwd();
const ts = require(path.join(root, 'node_modules/typescript'));

// ブラウザやSupabaseに触れる依存は差し替える
const stubs = {
  '@capacitor/core': {Capacitor: {isNativePlatform: () => false}},
  '@/lib/supabase': {supabase: {}},
  '@capgo/capacitor-social-login': {SocialLogin: {}},
  '@capacitor-community/apple-sign-in': {SignInWithApple: {}},
};
const cache = new Map();
function load(file) {
  if (stubs[file]) return stubs[file];
  if (file.startsWith('@/')) file = 'src/' + file.slice(2);
  file = path.resolve(root, file);
  if (!path.extname(file)) file += '.ts';
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}}).outputText;
  vm.runInNewContext(code, {exports, require: name => load(name.startsWith('.') ? path.resolve(path.dirname(file), name) : name), console, URL, process: {env: {}}});
  return exports;
}

const {mergeHistory, mergeLessons, mergeProgress} = load('src/lib/syncMerge.ts');
// vm の中で作られた配列は別の Array なので、比べる前にこちら側の値にする
const plain = v => JSON.parse(JSON.stringify(v));
const rec = (id, playedAt, score = 0) => ({id, playedAt, score});

// 同じ記録は1つにまとめ、新しい順に並べる
const merged = mergeHistory([rec('a', '2026-10-01'), rec('b', '2026-10-03')], [rec('b', '2026-10-03'), rec('c', '2026-10-02')], 50);
assert.deepEqual(plain(merged.map(r => r.id)), ['b', 'c', 'a']);
// 上限を超えた古い記録は落とす
assert.deepEqual(plain(mergeHistory([rec('a', '2026-10-01'), rec('b', '2026-10-02')], [rec('c', '2026-10-03')], 2).map(r => r.id)), ['c', 'b']);
// 壊れた記録は無視する
assert.deepEqual(plain(mergeHistory([null, {playedAt: 'x'}, rec('a', '2026-10-01')], [], 50).map(r => r.id)), ['a']);

assert.deepEqual(plain(mergeLessons(['tiles', 'naki'], ['naki', 'yaku'])), ['tiles', 'naki', 'yaku']);

// 最高スコアは、保存値と履歴のうち一番大きいもの
const progress = mergeProgress(
  {history: [rec('a', '2026-10-01', 300)], bestScore: 100, lessonsDone: ['tiles']},
  {history: [rec('b', '2026-10-02', 200)], bestScore: 250, lessonsDone: []},
  50,
);
assert.equal(progress.bestScore, 300);
assert.deepEqual(plain(progress.lessonsDone), ['tiles']);
assert.equal(mergeProgress({history: [], bestScore: 0, lessonsDone: []}, {history: [], bestScore: 0, lessonsDone: []}, 50).bestScore, 0);

const {isLineInAppBrowser, externalBrowserUrl, safeNextPath} = load('src/lib/auth.ts');
assert.ok(isLineInAppBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Line/14.16.0'));
assert.ok(!isLineInAppBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile/15E148 Safari/604.1'));
assert.equal(externalBrowserUrl('https://tsujigiri.orangezely.com/en/?x=1'), 'https://tsujigiri.orangezely.com/en/?x=1&openExternalBrowser=1');
// ログイン後の戻り先は同じサイト内だけ
assert.equal(safeNextPath('/en/account'), '/en/account');
assert.equal(safeNextPath('//evil.example'), '/');
assert.equal(safeNextPath('https://evil.example'), '/');
assert.equal(safeNextPath(null), '/');
// ユーザーが途中で閉じたときはエラー表示しない
const {isLoginCancelled, apiUrl} = load('src/lib/auth.ts');
assert.ok(isLoginCancelled(new Error('The user canceled the sign-in flow.')));
assert.ok(isLoginCancelled(Object.assign(new Error('x'), {code: '1001'})));
assert.ok(!isLoginCancelled(new Error('network error')));
// Web版は同じサイトのAPIを相対URLで呼ぶ
assert.equal(apiUrl('/api/entitlements'), '/api/entitlements');
console.log('Sync checks passed.');
