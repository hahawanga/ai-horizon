const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [, ,url,tmp]=process.argv;
async function letter(n){
 const file=path.join(tmp,'letter'+n);
 for(let i=0;i<60&&!fs.existsSync(file);i++)await new Promise(r=>setTimeout(r,100));
 return fs.readFileSync(file,'utf8')
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const a=await browser.newPage({locale:'zh-CN'}),b=await browser.newPage({locale:'zh-CN',viewport:{width:375,height:900}}),errors=[];
  for(const p of [a,b]){
   p.setDefaultTimeout(5000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   await p.waitForFunction(()=>typeof canMail!=='undefined'&&canMail&&live);
  }
  const ballot='[data-ballot="junior-jobs"] ';
  const vote=async(p,v)=>{
   const button=ballot+'[data-choice="'+v+'"]';
   await p.click(button);
   await p.waitForSelector(button+'[aria-pressed="true"]')
  };
  await vote(a,'yes');await vote(b,'yes');await vote(b,'no');
  assert.match(await b.innerText(ballot+'small'),/50% 相信 · 2 票/);
  await a.reload();await a.waitForFunction(()=>canMail&&live);
  assert.equal(await a.getAttribute(ballot+'[data-choice="yes"]','aria-pressed'),'true');
  await a.click('[data-remind="junior-jobs"]');
  await a.fill('#mailAddress','reader@example.com');await a.check('#consent');
  await a.click('#mailform button');
  await a.getByText('已受理。',{exact:false}).waitFor();
  const confirm=(await letter(1)).match(/http:\S+#confirm\/\S+/)[0];
  await a.goto(confirm);await a.click('#tokenAction');
  await a.getByText('邮箱已确认。',{exact:false}).waitFor();
  fs.writeFileSync(path.join(tmp,'advance'),'go');
  const body=await letter(2);
  assert(body.includes('到期待核验'));
  await b.goto(body.match(/http:\S+#claim\/\S+/)[0]);
  await b.reload();
  const review='dialog [data-poll="review"] [data-choice="part"]';
  await b.click(review);await b.waitForSelector(review+'[aria-pressed="true"]');
  assert(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await a.goto(body.match(/http:\S+#unsubscribe\/\S+/)[0]);await a.click('#tokenAction');
  await a.getByText('已退订，',{exact:false}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS: two visitors, changed vote, totals, opt-in, simulated deadline, review and unsubscribe');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
