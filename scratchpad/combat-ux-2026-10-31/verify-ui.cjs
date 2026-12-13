const {chromium} = require('/Users/jelly/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const out='/Users/jelly/mahjong-tsujigiri/scratchpad/combat-ux-2026-10-31';
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 await context.route('**/*', route => new URL(route.request().url()).hostname==='localhost' ? route.continue() : route.abort());
 const page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3010/fu-game/');
 await page.getByRole('button',{name:'斬！⚔️'}).waitFor();
 await page.screenshot({path:out+'/start-mobile.png'});
 await page.getByRole('button',{name:'斬！⚔️'}).click();
 await page.locator('.combat-feedback').waitFor();
 await page.evaluate(()=>{window.__fuGameStore.setState({gameTimeLeft:45000,tickGame:()=>{}});});
 // 実際の選択肢をクリック。正解時のみ演出し、500ms後には次問へ進む。
 for(let i=0;i<3;i++){
  const correct=await page.evaluate(()=>{const s=window.__fuGameStore.getState();return s.rounds[s.currentIndex].result.total;});
  await page.getByRole('button',{name:`${correct}符`,exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.combat-feedback')?.dataset.outcome==='correct');
  if(i===2){
   assert.match(await page.locator('.combat-feedback').innerText(),/疾風/);
   await page.evaluate(()=>document.querySelectorAll('.combat-feedback *').forEach(el=>el.getAnimations().forEach(a=>{a.pause();a.currentTime=110;})));
   await page.screenshot({path:out+'/fu-3-streak-mobile.png'});
  }
  await page.waitForFunction(()=>window.__fuGameStore.getState().phase==='playing');
 }
 assert.equal(await page.locator('.combat-number').innerText(),'3');
 // 不正解で連斬だけリセット。時間切れも専用文言。
 await page.evaluate(()=>window.__fuGameStore.getState().submitAnswer(-100));
 await page.waitForFunction(()=>document.querySelector('.combat-feedback')?.dataset.outcome==='incorrect');
 assert.equal(await page.locator('.combat-number').innerText(),'0');
 assert.equal(await page.locator('.combat-strike').count(),0);
 await page.waitForFunction(()=>window.__fuGameStore.getState().phase==='playing');
 await page.evaluate(()=>window.__fuGameStore.getState().timeoutQuestion());
 await page.waitForFunction(()=>document.querySelector('.combat-feedback')?.dataset.outcome==='timeout');
 await page.waitForFunction(()=>window.__fuGameStore.getState().phase==='playing');
 await page.evaluate(()=>window.__fuGameStore.getState().finishGame());
 await page.locator('.combo-result').waitFor();
 await page.waitForTimeout(750);
 assert.equal(await page.locator('.combo-medal[data-earned="true"]').count(),1);
 await page.screenshot({path:out+'/result-mobile.png'});
 await page.getByRole('button',{name:'もう一度プレイ 🔄'}).click();
 await page.getByLabel('斬撃演出を控えめにする',{exact:true}).check();
 await page.reload();
 assert.equal(await page.getByLabel('斬撃演出を控えめにする',{exact:true}).isChecked(),true);
 await page.getByRole('button',{name:'斬！⚔️'}).click();
 await page.evaluate(()=>{const s=window.__fuGameStore.getState();s.submitAnswer(s.rounds[s.currentIndex].result.total);});
 await page.waitForFunction(()=>document.querySelector('.combat-feedback')?.dataset.outcome==='correct');
 assert.equal(await page.locator('.combat-strike').count(),0);
 assert.equal(await page.locator('.combat-feedback').getAttribute('data-reduced'),'true');
 await page.waitForFunction(()=>window.__fuGameStore.getState().phase==='playing');
 // 清一色・何切るはネットワークに触れず既存デバッグストアへ固定問題を注入。
 for (const mode of ['casual','speed']) {
  await page.goto(`http://localhost:3010/game/?mode=${mode}`);
  await page.getByRole('button',{name:'斬！⚔️'}).waitFor();
  await page.getByLabel('斬撃演出を控えめにする',{exact:true}).uncheck();
  await page.evaluate(({mode})=>{
   const tiles=Array.from({length:14},(_,i)=>({suit:'m',num:i%9+1,id:`tile${i}`}));
   const problems=Array.from({length:10},(_,i)=>({id:`fixture${i}`,tiles,correctDiscards:['m1'],dora:[],description:'テスト用の手牌'}));
   window.__gameStore.setState({phase:'playing',gameMode:mode,oniMode:true,problems,currentIndex:0,answers:[{isCorrect:true},{isCorrect:true}],tickGame:()=>{},gameStartedAt:Date.now(),questionStartedAt:Date.now(),gameTimeLeft:45000,questionTimeLeft:5000,lastAnswer:null});
  },{mode});
  await page.locator('.combat-feedback').waitFor();
  await page.getByRole('button',{name:'1萬',exact:true}).first().click();
  await page.waitForFunction(()=>document.querySelector('.combat-feedback')?.dataset.outcome==='correct');
  assert.match(await page.locator('.combat-caption').innerText(),mode==='speed'?/4,000/:/400/);
  if(mode==='casual'){
   await page.evaluate(()=>document.querySelectorAll('.combat-feedback *').forEach(el=>el.getAnimations().forEach(a=>{a.pause();a.currentTime=110;})));
   await page.screenshot({path:out+'/discard-3-streak-mobile.png'});
  }
  await page.waitForFunction(()=>window.__gameStore.getState().phase==='playing');
  for(const size of [{width:320,height:568},{width:844,height:390},{width:1280,height:800}]) {
   await page.setViewportSize(size);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`horizontal overflow ${mode} ${size.width}`);
   if(size.width===844)await page.screenshot({path:out+`/${mode}-landscape.png`});
  }
 }
 // OS設定はアプリ設定に優先し、文字による結果を残す。
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://localhost:3010/en/fu-game/');
 await page.getByRole('button',{name:/Begin/}).waitFor();
 assert.equal(await page.getByLabel('Reduce slash effects',{exact:true}).isDisabled(),true);
 await page.getByRole('button',{name:/Begin/}).click();
 await page.evaluate(()=>{const s=window.__fuGameStore.getState();s.submitAnswer(s.rounds[s.currentIndex].result.total);});
 await page.waitForFunction(()=>document.querySelector('.combat-feedback')?.dataset.outcome==='correct');
 assert.equal(await page.locator('.combat-strike').count(),0);
 assert.match(await page.locator('.combat-feedback').innerText(),/Clean cut/);
 await page.waitForFunction(()=>window.__fuGameStore.getState().phase==='playing');
 await page.evaluate(()=>window.__fuGameStore.getState().finishGame());
 await page.locator('.combo-result').waitFor();
 await page.waitForTimeout(750);
 await page.setViewportSize({width:320,height:568});
 await page.screenshot({path:out+'/english-result-small.png'});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 console.log('Browser checks passed: actual answers, all 3 modes, medals, resets, timeout, gained score, persisted preferences, OS reduced motion, EN, 320px/landscape/desktop, no page errors.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
