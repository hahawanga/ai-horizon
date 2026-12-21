// Optional browser smoke test. Set PLAYWRIGHT_MODULE and CHROME_PATH to use a local installation.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
 const p=await browser.newPage({locale:'zh-CN'}); const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/index.html')).href);
 const click=s=>p.locator(s).first().click({timeout:3000});
 const count=s=>p.locator(s).count();
 const select=(id,val)=>p.selectOption('#'+id,{label:val});
 const data=await p.evaluate(()=>window.ARCHIVE);
 const total=data.claims.length;
 for(const w of [1440,1280,1024,768,390,360,320]){
  await p.setViewportSize({width:w,height:920});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+w);
 }
 await p.setViewportSize({width:1350,height:850});
 assert.equal(await count('.card'),12);
 await click('.card .title');assert(await p.locator('dialog').isVisible());
 assert((await p.locator('dialog .source a').first().getAttribute('href')).startsWith('https://'));
 await click('dialog .save');await click('#close');await p.reload();
 await click('[data-page="saved"]');assert.equal(await count('.card'),1);
 await click('[data-page="archive"]');await select('target','2027');
 assert.equal(await count('.card'),Math.min(12,data.claims.filter(d=>d.years&&d.years[0]<=2027&&d.years[1]>=2027).length));
 await click('[data-clear]');await click('#more');await select('proof','间接印证');
 assert.equal(await count('.card'),data.claims.filter(d=>data.sources[d.source].indirect).length);
 const [dl]=await Promise.all([p.waitForEvent('download'),click('#export')]);
 assert(require('node:fs').readFileSync(await dl.path(),'utf8').includes('https://x.com/'));
 await click('[data-clear]');await click('#list');await click('#load');await click('#load');
 assert.equal(await count('.list .card'),Math.min(total,36));
 await click('[data-page="timeline"]');assert.equal(await count('.event'),total);
 await click('[data-mode="pub"]');assert.equal(await count('.event'),total);
 await click('[data-page="sources"]');assert.equal(await count('.sources article'),Object.keys(data.sources).length);
 await p.fill('#query','不存在的测试关键词');assert.equal(await count('.empty'),1);
 await click('[data-clear]');await click('#method');await p.keyboard.press('Escape');
 await p.setViewportSize({width:390,height:900});await click('[data-page="archive"]');await click('#grid');
 await click('[data-topic="生存风险"]');await click('.card .title');
 assert(await p.locator('dialog .related').count()>0);await click('dialog .related');await click('#close');
 await click('[data-page="daily"]');assert(await p.locator('#newsList').isVisible());
 assert.equal(await p.locator('.newsItem').count(),await p.evaluate(()=>window.DAILY.items.length));
 await click('[data-page="people"]');
 await p.check('#rated');assert.equal(await count('.personBox'),4);
 await click('#peopleGrid [data-author="Sam Altman"]');
 assert((await p.locator('#scorePanel').innerText()).includes('66.7%'));
 assert.equal(await count('.card'),5);
 await click('[data-page="review"]');await click('#resultQuick [data-verdict="已实现"]');
 assert.equal(await count('.card'),4);
 await click('.card .title');assert(await p.locator('dialog .evidence a').count()>0);
 await click('dialog [data-poll="review"] [data-choice="part"]');await click('#close');
 await click('[data-page="archive"]');
 const ballot='[data-ballot="junior-jobs"] [data-choice="yes"]';
 await click(ballot);await p.reload();assert.equal(await p.locator(ballot).getAttribute('aria-pressed'),'true');
 await click('[data-remind="junior-jobs"]');assert.equal(await count('#mailAddress'),0);
 await click('.mailPreview summary');assert.equal(await p.innerText('[data-preview]'),'相信');
 const [reminder]=await Promise.all([p.waitForEvent('download'),click('#ics')]);
 const file=require('node:fs').readFileSync(await reminder.path(),'utf8').replaceAll('\r\n ','');
 assert(file.includes('DTSTART:20300529T010000Z'));assert(file.includes('创建提醒时的投票：相信'));
 await click('#close');await click('#more');await select('mine','相信');
 assert.equal(await count('.card'),1);await select('mine','已复核');assert.equal(await count('.card'),1);
 assert.deepEqual(errors,[]);console.log('PASS: 7 viewport widths, filters, profiles, scores, evidence, votes, ICS, saved items, timeline, CSV and search');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
