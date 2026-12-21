// Run with node tests/languages.cjs [path/to/offline.html].
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const url=pathToFileURL(path.resolve(process.argv[2]||'dist/index.html')).href;
 try{
  const p=await browser.newPage({locale:'zh-HK'}),errors=[],network=[];
  p.setDefaultTimeout(3500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await p.goto(url);
  const lang=()=>p.getAttribute('html','lang');
  const choose=async key=>{await p.selectOption('#language',key);assert.equal(await lang(),key)};
  const click=s=>p.locator(s).first().click();
  assert.equal(await lang(),'zh-TW');
  assert.equal(await p.innerText('h1'),'AI 末日預言錄');
  assert.equal(await p.locator('#language option').count(),9);
  assert.deepEqual(await p.evaluate(()=>['zh-SG','zh-Hant','en-GB','pt-BR','ja-JP','ko-KR','de-DE','fr-CA','es-MX'].map(I18n.resolve)),['zh-CN','zh-TW','en','pt','ja','ko','de','fr','es']);
  await choose('en');await p.reload();assert.equal(await lang(),'en');
  await p.goto(url+'?lang=fr-CA#people');assert.equal(await lang(),'fr');
  await p.selectOption('#chooseGroup',{value:'大模型与 AI'});
  await p.fill('#findPerson','Altman');assert.equal(await p.locator('.personBox').count(),1);
  await choose('de');assert.equal(await p.inputValue('#chooseGroup'),'大模型与 AI');
  await click('.personBox button');assert.match(await p.innerText('#scorePanel'),/66.7%/);
  await choose('en');await click('[data-page=archive]');
  const id='junior-jobs',title='[data-open="'+id+'"]',ballot='[data-ballot="'+id+'"] [data-choice=yes]';
  await p.fill('#query','white-collar');assert.equal(await p.locator('.card').count(),1);
  await click('[data-save="'+id+'"]');await click(ballot);
  await p.selectOption('#author',{value:'Dario Amodei'});
  const forecasts=await p.evaluate(()=>window.ARCHIVE.claims.length);
  for(const key of ['es','ko','de','zh-CN','zh-TW','pt','ja','fr','en']){
    await choose(key);
    assert.equal(await p.inputValue('#author'),'Dario Amodei');
    assert.equal(await p.inputValue('#query'),'white-collar');
    assert.equal(await p.locator(title).count(),1);
    assert.equal(await p.getAttribute(ballot,'aria-pressed'),'true');
    assert.equal(await p.getAttribute('[data-save="'+id+'"]','aria-pressed'),'true');
    if(!key.startsWith('zh')){
     const missing=await p.evaluate(()=>window.ARCHIVE.claims.filter(d=>I18n.t(d.title)===d.title||(d.evidence&&I18n.t(d.evidence.note)===d.evidence.note)).map(d=>d.id));
     assert.deepEqual(missing,[],key+' missing translations');
    }
    for(const w of [320,375,490,600,720,768,1024,1366,1500]){
      await p.setViewportSize({width:w,height:900});
      const overflow=await p.evaluate(()=>[...document.querySelectorAll('html,nav,#topics,header,.hero,.bar,.card')].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.id||n.className||n.tagName));
      assert.deepEqual(overflow,[],key+' overflow '+w);
      const control=await p.evaluate(()=>{
        window.scrollTo(0,0);
        const box=sel=>document.querySelector(sel).getBoundingClientRect();
        const label=box('.language'),brand=box('#brand'),select=document.querySelector('#language');
        const hits=[0.1,0.5,0.9].every(f=>document.elementFromPoint(label.left+f*label.width,label.top+label.height/2)===select);
        return [
          box('.langGlobe').width>=18 && box('.langArrow').width>=12,
          box('.langText small').width>0 && document.querySelector('.langText small').textContent==='Language',
          document.querySelector('#languageName').innerText===select.selectedOptions[0].text,
          Math.abs(label.y+label.height/2-brand.y-brand.height/2)<2 && box('.tools').left>=brand.right,
          hits && label.height>=44
        ];
      });
      assert.deepEqual(control,[true,true,true,true,true],key+' language control '+w);
    }
    await p.setViewportSize({width:375,height:900});
    await click(title);
    assert.equal(await p.innerText('#detailTitle'),await p.innerText(title));
    assert.equal(await p.locator('.sourceLinks a').first().getAttribute('href'),await p.evaluate(()=>window.ARCHIVE.sources[window.ARCHIVE.claims.find(d=>d.id==='junior-jobs').source].url));
    assert.equal(await p.locator('dialog .note').isVisible(),!key.startsWith('zh'));
    assert(await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1),key+' dialog');
    if(key==='en'){
      assert.match(await p.innerText('dialog .evidence'),/entry-level/);
      assert.doesNotMatch(await p.innerText('dialog .opinion'),/[\u4e00-\u9fff]/);
      const [file]=await Promise.all([p.waitForEvent('download'),click('#ics')]);
      const calendar=fs.readFileSync(await file.path(),'utf8').replaceAll('\r\n ','');
      assert.match(calendar,/SUMMARY:Review forecast/);assert.match(calendar,/DTSTART:20300529T010000Z/);
    }
    await click('#close');
  }
  await click('[data-clear]');await p.selectOption('#result',{label:'Came true'});
  await choose('fr');assert.equal(await p.inputValue('#result'),'已实现');
  assert.equal(await p.locator('.card').count(),4);
  await click('[data-page=timeline]');assert.equal(await p.locator('.event').count(),forecasts);
  await choose('en');
  await click('[data-page=sources]');assert.equal(await p.locator('.sources [data-open]').count(),forecasts);
  await click('[data-page=daily]');assert.equal(await p.innerText('#intro h1'),'Daily news');
  await click('#method');assert.match(await p.innerText('#detail'),/Scoring rules/);
  await click('#close');await click('[data-page=saved]');assert.equal(await p.locator('.card').count(),1);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: 9 locales × 9 widths, '+forecasts+' translated titles, evidence, filters, votes, reminders, profiles and zero external requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
