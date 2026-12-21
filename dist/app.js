'use strict';
const $ = id => document.getElementById(id);
const {sources:S, claims:data, asOf} = window.ARCHIVE;
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unique = list => [...new Set(list)];
const byId = id => data.find(d => d.id===id);
const icons = {
 bell:'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 2 4 0M12 2v1',
 archive:'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
 timeline:'M3 12h3m4 0h4m4 0h3 M8 10a2 2 0 1 0 .01 0 M16 10a2 2 0 1 0 .01 0 M8 8V4m8 12v4',
 layers:'m12 3-10 5 10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
 bookmark:'M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.5 5.5 21z',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7.5 3v4m9-4v4M3 10h18',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18',
 check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 sort:'M4 6h12M4 11h8M4 16h5M18 10v10m-3-3 3 3 3-3',
 grid:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 work:'M4 7h16q1 0 1 1v11H3V8q0-1 1-1M9 7V4h6v3M3 12q9 4 18 0M12 13v2',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 warn:'M12 3 2 20h20zM12 9v4m0 3v.3',
 shield:'M12 3q4 3 8 3v6q0 6-8 9-8-3-8-9V6q4 0 8-3M12 9v4m0 3v.1',
 people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 20v-2q0-4 7-4t7 4v2M17 5q5 3 0 6m2 4q3 1 2 5',
 link:'M10 6H5q-2 0-2 2v11q0 2 2 2h11q2 0 2-2v-5M14 3h7v7M21 3 11 13',
 close:'m6 6 12 12M6 18 18 6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 copy:'M9 9h11v12H9zM5 15H3V3h11v2',
 doc:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4'
};
const svg = name => '<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=svg(i.dataset.icon));
const topics={'全部预言':'archive','生存风险':'warn','就业冲击':'work','技术突破':'chip','社会变革':'people','安全隐患':'shield'};
let today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());

const years = d => !d.years?'未定年':unique(d.years).join('–');
const status = d => d.evidence?.verdict || (!d.years?'无明确期限':endDate(d)<today?'到期待核验':'追踪中');
const proof = s => s.indirect?'间接印证':'已查原文';
const date = s => s.published.replaceAll('-','.');
const stamp = s => esc(s.published+(s.time?' '+s.time:''));
const theme = d => '<span class="tag '+topics[d.topic]+'">'+svg(topics[d.topic])+esc(d.topic)+'</span>';
const external = (url,label,cls='')=>'<a rel="noopener noreferrer" target="_blank" class="'+cls+'" href="'+esc(url)+'">'+esc(label)+svg('link')+'</a>';
let saved=new Set(),layout='grid',page='archive',topic='全部预言',visible=12,active='',mode='target',items=[],timer;
try{
 saved=new Set(JSON.parse(localStorage.getItem('singularity:saved')||'[]').filter(byId));
 if(localStorage.getItem('singularity:layout')==='list')layout='list';
}catch{}
const controls=['target','author','channel','result','published','kind','proof','mine'];
const bind=(id,first,values)=>{
 $(id).innerHTML='<option value="">'+first+'</option>'+values.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
};
const profiles=window.ARCHIVE.profiles;
const names=Object.keys(profiles);
const solo=name=>profiles[name].group!=='机构与联合研究';
const endDate=d=>d.deadline||(d.years?d.years[1]+'-12-31':'');
const settled=d=>['已实现','到期未实现'].includes(status(d));
const eligible=d=>solo(S[d.source].author)&&!['情景推演','研究调查','概率预测','企业目标','机构预测'].includes(d.type);
const scoring=d=>eligible(d)&&settled(d);
function score(name){
 const all=data.filter(d=>S[d.source].author===name);
 const decided=all.filter(scoring);
 const hit=decided.filter(d=>status(d)==='已实现').length;
 const n=decided.length;
 return {count:all.length,n,hit,miss:n-hit,rate:n?Number((100*hit/n).toFixed(1))+'%':'暂无定论',
  part:all.filter(d=>status(d)==='部分实现').length,other:all.length-n};
}
const authorTag=s=>'<button type="button" data-author="'+esc(s.author)+'" class="person-tag" title="查看 '+esc(s.author)+' 的全部档案">'+esc(s.author)+'</button>';
const recordText=name=>{
 const r=score(name);
 return !solo(name)?'联合资料 · 不计个人成绩':r.n?'成功率 '+r.rate+' · '+r.hit+'/'+r.n+' 命中'+(r.n<5?' · 小样本':''):'尚无可判定样本';
};
function directory(){
 const q=$('findPerson').value.trim().toLowerCase(),group=$('chooseGroup').value;
 let people=names.filter(k=>(!group||profiles[k].group===group)&&[k,profiles[k].alias,profiles[k].role,I18n.keywords(k,profiles[k].role)].join(' ').toLowerCase().includes(q));
 if($('rated').checked)people=people.filter(k=>score(k).n>0);
 $('peopleGrid').innerHTML=people.map(name=>{
   const a=profiles[name],r=score(name);
   return '<article class="personBox"><small>'+esc(a.group)+'</small><h2>'+authorTag({author:name})+'</h2><p>'+esc(a.role)+'</p>'+
    '<div class="record"><strong>'+(solo(name)?r.n?r.rate:'—':'联合资料')+'</strong><span>'+(solo(name)?r.n?r.hit+' / '+r.n+' 命中'+(r.n<5?' · 小样本':''):'暂无可判定样本':'不计个人成绩')+'</span></div>'+
    '<button class="profileLink" data-author="'+esc(name)+'">查看全部 '+r.count+' 条'+(r.n?' · '+r.miss+' 条未命中':'')+'</button></article>'
 }).join('')||'<p>没有匹配的人物，请调整姓名或身份筛选。</p>';
}
function profile(name){
 if(!names.includes(name))return;
 if(dialog.open)dialog.close();
 go('person');$('author').value=name;
 $('intro').innerHTML='<button class="return" data-page="people">全部人物档案</button><h1>'+esc(name)+'</h1><p>'+esc(profiles[name].role)+' · '+esc(profiles[name].group)+'</p><div id="scorePanel"></div>';
 const a=score(name);
 $('scorePanel').innerHTML='<div class="scoreFocus"><strong>'+recordText(name)+'</strong><span>全部 '+a.count+' 条 · '+a.hit+' 条命中 · '+a.miss+' 条未命中 · '+a.other+' 条不计分</span></div><button class="border" id="rules">计分说明</button>';
 $('order').value='最新发布';visible=data.length;render();
}
function dailyView(){
 const d=window.DAILY||{items:[],sources:[]}, count=d.sources.filter(s=>s.ok).length;
 const format=v=>esc((v||'').slice(0,16).replace('T',' '));
 const meta=d.checked?'最近采集 '+format(d.checked)+'（北京时间） · '+count+' / '+d.sources.length+' 个公开源可用':'本地快照 · 联网采集后展示最近更新';
 const stale=d.checked&&!count?'<p class="stale">此次没有成功获取数据。'+(d.lastSuccess?'上次成功采集于 '+format(d.lastSuccess)+'。':'')+'</p>':'';
 $('intro').innerHTML='<div class="dayHeader"><h1>每日动态</h1>'+external('https://github.com/hahawanga/ai-horizon','开源项目')+'</div><p>每天北京时间 08:17 计划更新。近 90 天的原文中，含预测措辞的文章优先列出。线索经人工核验后才计入预言库。</p>'+
 '<p class="dayMeta">'+meta+'</p>'+stale+'<div class="dayBar"><button class="active" data-feed="">全部来源</button>'+
 d.sources.map(s=>'<button data-feed="'+esc(s.origin)+'">'+esc(s.origin)+(s.ok?'':' · 暂不可用')+'</button>').join('')+'</div><div id="newsList"></div>';
 const run=origin=>{
  const rows=d.items.filter(item=>!origin||item.origin===origin);
  $('newsList').innerHTML=rows.length?rows.map(item=>'<article class="newsItem"><time>'+esc(item.published)+'</time><b>'+esc(item.origin)+(item.forecast?'<span class="forecastMark">预测线索</span>':'')+'</b>'+'<span class="headline" data-original>'+external(item.url,item.title)+'</span>'+'</article>').join(''):
   '<div class="empty"><h2>暂无近期原文</h2><p>可先查看经过核验的预测和来源。</p><button class="border" data-page="archive">查看预言库</button></div>';
  document.querySelectorAll('[data-feed]').forEach(el=>{el.classList.toggle('active',el.dataset.feed===origin);el.setAttribute('aria-pressed',String(el.dataset.feed===origin))});
 };
 document.querySelectorAll('[data-feed]').forEach(el=>el.onclick=()=>run(el.dataset.feed));run('');
}

function archiveIntro(p){
 if(p==='daily')return dailyView();
 if(p==='people'){
  $('intro').innerHTML='<h1>人物档案</h1><p>查看某位人物的全部收录发言。成功率 = 已实现 ÷（已实现 ＋ 到期未实现），按本站可判定的个人预测计算。</p>'+
    '<p>部分实现、证据不足、概率预测、情景与机构资料不计分。少于 5 条计分样本时标注小样本。投票不影响核验结论。</p>'+
    '<div class="dirTools"><label class="search">'+svg('search')+'<input id="findPerson" aria-label="查找人物" type="search" placeholder="输入姓名、别名或机构"></label><label class="border"><select id="chooseGroup" aria-label="身份类别"><option value="">全部身份</option><option value="大模型与 AI">大模型与 AI</option><option value="科技企业领袖">科技企业领袖</option><option value="机构与联合研究">机构与联合研究</option></select></label><label><input type="checkbox" id="rated"> 只看有成绩的人物</label></div><div id="peopleGrid"></div>';
  for(const id of ['findPerson','chooseGroup','rated'])$(id).addEventListener('input',directory);
  directory();
 }
 if(p==='review'){
  const options=['已实现','到期未实现','部分实现','证据不足','到期待核验'];
  $('intro').innerHTML='<h1>预言复盘</h1><p>证据更新至 '+esc(asOf)+' · 到期状态按北京时间计算，点击卡片查看核验依据和原文。</p><div id="resultQuick">'+['',...options].map(v=>'<button data-verdict="'+v+'">'+(v||'全部复盘')+' <b>'+data.filter(d=>v?status(d)===v:reviewable(d)).length+'</b></button>').join('')+'</div>';
  visible=data.length;
 }
}
function reviewable(d){return !!d.evidence?.verdict||status(d)==='到期待核验'}
function setResult(v){
 if(page!=='review')go('review');
 $('result').value=v;visible=data.length;render()
}
let live=false,canMail=false,checking=location.protocol.startsWith('http')&&!location.hostname.endsWith('.github.io'),totals={},visitor='',localVotes={};
try{
 visitor=localStorage.getItem('ai:visitor')||'';
 localVotes=JSON.parse(localStorage.getItem('ai:votes')||'{}')||{};
}catch{}
if(!/^[a-f0-9]{32}$/.test(visitor)){
 visitor=[...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,'0')).join('');
 try{localStorage.setItem('ai:visitor',visitor)}catch{}
}
async function api(action,payload={}){
 const r=await fetch('/api/community',{method:'POST',headers:{'Content-Type':'application/json','X-Archive-Request':'1'},body:JSON.stringify({action,visitor,...payload}),signal:AbortSignal.timeout(10000)});
 const response=await r.json();
 if(!r.ok||response.error)throw new Error(response.error||'服务暂不可用，请稍后重试。');
 return response;
}
function poll(d,type='belief'){
 const current=live?(totals[d.id]?.[type]||{}):{mine:localVotes[d.id+':'+type]};
 const options=type==='belief'?[['yes','相信'],['no','不相信']]:[['met','实现了'],['part','部分实现'],['miss','未实现'],['unsure','不确定']];
 const n=options.reduce((sum,[key])=>sum+(current[key]||0),0);
 const note=checking?'连接中':!live?'仅本机':n&&type==='belief'?Math.round(100*(current.yes||0)/n)+'% 相信 · '+n+' 票':n+' 票';
 return '<div data-ballot="'+d.id+'" data-poll="'+type+'" class="ballot">'+options.map(([k,label])=>'<button data-choice="'+k+'" aria-pressed="'+(current.mine===k)+'" '+(checking?'disabled':'')+'>'+label+(live?' '+(current[k]||0):'')+'</button>').join('')+'<small>'+note+'</small></div>'
}
const canReview=d=>settled(d)||(!!endDate(d)&&endDate(d)<today);
const canRemind=d=>!!endDate(d)&&!canReview(d);
function cardActions(d){
 return '<div class="actions">'+poll(d)+(canRemind(d)?'<button data-remind="'+d.id+'" aria-label="到期提醒" title="到期提醒">'+svg('bell')+'</button>':'')+'</div>'
}
function reminderDay(d){return new Date(Date.parse(endDate(d)+'T00:00:00Z')+86400000).toISOString().slice(0,10)}
function previewVote(id){return {yes:'相信',no:'不相信'}[myChoice(id,'belief')]||'未投票'}
function reminder(d){
 if(!canRemind(d))return !endDate(d)&&!settled(d)?'<p class="fine">原文没有给出明确期限，暂不安排提醒。</p>':'';
 const day=reminderDay(d);
 return '<section id="reminder"><h3>'+svg('bell')+'到期提醒</h3><p>北京时间 '+day+' 09:00 起提醒。'+(d.deadline?'日期按发言日或发布日期推算。':'按观察窗口末年结束后的次日提醒。')+'</p>'+
   (canMail?'<form id="mailform"><label>接收提醒的邮箱<input id="mailAddress" name="email" type="email" required maxlength="254" placeholder="name@example.com" autocomplete="email"></label><label class="consent"><input required type="checkbox" id="consent">我同意仅为本条预言保存邮箱、关联本浏览器的选择并发送确认及到期邮件，可随时退订。</label><button type="submit" class="primary">发送确认邮件</button><small>请在 24 小时内确认，未确认的邮箱届时清除。到期尚无定论时，最多再等一年并在明确后补发一次。发出最终结果 30 天后清除邮箱。</small><p id="mailMsg" role="status"></p></form>':
   '<p class="fine">'+(checking?'正在检查通知服务。':live?'当前服务器未配置邮件。':'静态版不收集邮箱。')+'可下载日历文件，导入后由日历应用提醒。</p>')+
   '<button class="border" id="ics">'+svg('calendar')+'下载日历提醒</button>'+
   '<details class="mailPreview"><summary>查看到期邮件示例</summary><p>示例预览 · 不会发送邮件</p><b>'+esc(d.title)+'</b><p>'+esc(S[d.source].author)+' · '+stamp(S[d.source])+'</p><p>你到期前的选择　<span data-preview="'+d.id+'">'+previewVote(d.id)+'</span></p><p>编辑核验　到期待核验</p><p>点击邮件中的预言链接，查看最新证据，并选择“实现了”“部分实现”“未实现”或“不确定”。</p><small>此处用当前选择举例。实际邮件包含原文、核验进展与退订链接。</small></details></section>';
}
function interactive(d){
 return '<section class="opinion"><h3>你相信这条预言吗？</h3>'+poll(d)+'<small>'+(live?'每个浏览器可投一票，再次选择可改票。票数包含截止后投票。':'当前投票只保存在本浏览器。')+' 投票不计入人物成绩。可在“更多筛选”中查看自己的投票。</small>'+
 (canReview(d)?'<h3>你认为它实现了吗？</h3>'+poll(d,'review'):'')+'<p id="pollmsg" role="status"></p></section>'+reminder(d)
}
function refreshPolls(){
 document.querySelectorAll('[data-preview]').forEach(el=>el.textContent=previewVote(el.dataset.preview));
 document.querySelectorAll('[data-ballot]').forEach(el=>{el.outerHTML=poll(byId(el.dataset.ballot),el.dataset.poll)})
}
let voting=false;
async function vote(button){
 if(voting||checking)return;
 voting=true;
 const box=button.closest('[data-ballot]'),id=box.dataset.ballot,type=box.dataset.poll,choice=button.dataset.choice;
 let message='已记录你的选择';
 try{
  if(live){const res=await api('vote',{id,poll:type,choice});totals=res.totals}
  else{localVotes[id+':'+type]=choice;try{localStorage.setItem('ai:votes',JSON.stringify(localVotes));message='已记录在此浏览器'}catch{message='浏览器禁止存储，选择仅在本页有效'}}
  refreshPolls();if($('mine').value)render()
 }catch{message='未能提交投票，请稍后重试。'}
 finally{voting=false}
 if(dialog.open&&$('pollmsg'))$('pollmsg').textContent=message;else toast(message)
}
function calendar(d){
 const when=reminderDay(d).replaceAll('-','');
 const fix=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[;,]/g,'\\$&');
 const choice=myChoice(d.id,'belief');
 const pageURL=live?location.origin+'/#claim/'+d.id:S[d.source].url;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AI Forecast Archive//Reminder//ZH','BEGIN:VEVENT','UID:'+d.id+'-'+when+'@forecast.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),'DTSTART:'+when+'T010000Z','DTEND:'+when+'T011500Z','SUMMARY:'+fix(I18n.t('复核预言')+' · '+I18n.t(d.title)),'DESCRIPTION:'+fix(I18n.international?[I18n.t(S[d.source].author),I18n.t('我的投票')+' · '+I18n.t(previewVote(d.id)),S[d.source].url,pageURL].join('\n'):S[d.source].author+' · '+d.when+'\n创建提醒时的投票：'+({yes:'相信',no:'不相信'}[choice]||'未投票')+'\n核验方法：'+d.check+'\n原文：'+S[d.source].url+'\n查看：'+pageURL),'URL:'+pageURL,'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:AI forecast review','END:VALARM','END:VEVENT','END:VCALENDAR'];
 const enc=new TextEncoder();
 const fold=line=>{let row='',out='';for(const c of line){if(enc.encode(row+c).length>74){out+=row+'\r\n ';row=''}row+=c}return out+row};
 const href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=href;a.download=(I18n.international?'AI-reminder-':'AI提醒-')+d.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(href),8000)
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='mailform')return;
 e.preventDefault();
 const button=e.target.querySelector('button'),msg=$('mailMsg');button.disabled=true;
 try{const v=await api('subscribe',{id:active,email:$('mailAddress').value,consent:$('consent').checked});msg.textContent=v.message;e.target.reset()}
 catch(err){msg.textContent=I18n.international&&I18n.t(err.message)===err.message?'请求失败，请稍后再试。':err.message||'请求失败，请稍后再试。'}
 finally{button.disabled=false}
});
function route(){
 const [,act,key]=location.hash.match(/^#(confirm|unsubscribe|claim)\/([a-zA-Z0-9_-]+)$/)||[];
 if(!act){
  if(['#daily','#people','#review','#archive'].includes(location.hash))go(location.hash.slice(1));
  return
 }
 if(act==='claim'){if(byId(key))show(key);else toast('未找到对应预言');return}
 const title=act==='confirm'?'确认订阅到期提醒':'取消本条预言的订阅';
 openModal('<div class="meta"><span class="kicker">AI FORECAST ARCHIVE</span>'+closeButton+'</div><h2 id="detailTitle">'+title+'</h2><p id="tokenMsg">'+(act==='confirm'?'确认后，我们将在预测到期时发送原始发言、你到期前的选择和核验进展。':'确认后删除该条订阅中的邮箱，不再发送本条提醒。')+'</p><button class="primary" id="tokenAction">'+title+'</button>');
 $('tokenAction').onclick=async e=>{
  const b=e.target,msg=$('tokenMsg');b.disabled=true;
  try{const v=await api(act,{token:key});msg.textContent=v.message;b.hidden=true;history.replaceState(null,'',location.pathname);if(v.id&&byId(v.id))msg.insertAdjacentHTML('afterend','<button class="border" data-open="'+v.id+'">查看预言</button>')}
  catch(err){msg.textContent=I18n.international&&I18n.t(err.message)===err.message?'请求失败，请稍后再试。':err.message||'请求未成功。';b.disabled=false}
 }
}
async function loadCommunity(){
 if(checking){
   try{
    const r=await api('state');
    if(!r.totals)throw Error('no service');
    live=true;canMail=r.mail;totals=r.totals;
    if(r.today&&r.today!==today){
     today=r.today;const prev=$('result').value;
     bind('result','核验状态',unique([...data.map(status),'已实现','到期未实现','部分实现','证据不足','到期待核验']));
     if(prev)$('result').value=prev;
     if(page==='review')archiveIntro(page);render()
    }
   }catch{live=false}
   checking=false;refreshPolls();if($('mine').value)render();
   if(active&&dialog.open)show(active);
 }
 route();
}
window.addEventListener('hashchange',route);

bind('author','人物标签',names);
const bucket = new Set();
for(const d of data) if(d.years) for(let n=d.years[0];n<=d.years[1];n++)bucket.add(n);
bind('target','预测年份',[...[...bucket].sort((a,b)=>a-b),'未定年']);
bind('channel','来源类型',unique(Object.values(S).map(s=>s.channel)));
bind('result','核验状态',unique([...data.map(status),'已实现','到期未实现','部分实现','证据不足','到期待核验']));
bind('published','全部',unique(Object.values(S).map(s=>s.published.slice(0,4))).sort().reverse());
bind('kind','全部',unique(data.map(d=>d.type)));
bind('mine','全部',['已投票','相信','不相信','未投票','已复核']);
bind('proof','全部',['已查原文','间接印证']);
const fac=(ic,num,t)=>'<span>'+svg(ic)+'<strong>'+num+'</strong>'+t+'</span>';
$('facts').innerHTML=fac('archive',data.length,'条预言')+'<i></i>'+fac('people',names.filter(solo).length,'位人物')+'<i></i><button data-verdict="已实现">'+fac('check',data.filter(d=>status(d)==='已实现').length,'条已实现')+'</button>'+'<i></i><span>'+svg('clock')+'更新于 '+esc(asOf.replaceAll('-','.'))+'</span>';
$('topics').innerHTML=Object.entries(topics).map(([name,ic])=>'<button data-topic="'+name+'">'+name+'</button>').join('');
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2150)}
function toggle(id){
 if(saved.has(id))saved.delete(id);else saved.add(id);
 try{localStorage.setItem('singularity:saved',JSON.stringify([...saved]));toast(saved.has(id)?'已加入我的收藏':'已取消收藏')}
 catch{toast('浏览器未开放本地存储，本次更改仅在当前页有效')}
 render();if(active)show(active);
 if(!active)document.querySelector('[data-save="'+id+'"]')?.focus({preventScroll:true})
}
function mark(id){let on=saved.has(id),label=on?'取消收藏':'收藏预言';return '<button class="save '+(on?'on':'')+'" data-save="'+id+'" aria-pressed="'+on+'" title="'+label+'" aria-label="'+label+'">'+svg('bookmark')+'</button>'}
function myChoice(id,poll){
 return live?totals[id]?.[poll]?.mine:localVotes[id+':'+poll]
}
function match(d){
 const s=S[d.source],v=id=>$(id).value,t=v('target');
 if(page==='review'&&!reviewable(d))return false;
 if(v('mine')){
  const choice=myChoice(d.id,'belief');
  if(!({'已投票':!!choice,'相信':choice==='yes','不相信':choice==='no','未投票':!choice,'已复核':!!myChoice(d.id,'review')})[v('mine')])return false
 }
 if(v('author')&&s.author!==v('author'))return false;
 if((page==='saved'&&!saved.has(d.id))||(topic!=='全部预言'&&d.topic!==topic))return false;
 if(t && (t==='未定年'?d.years:!d.years||Number(t)<d.years[0]||Number(t)>d.years[1]))return false;
 if(v('channel')&&s.channel!==v('channel')||v('result')&&status(d)!==v('result')||v('published')&&!s.published.startsWith(v('published'))||v('kind')&&v('kind')!==d.type||v('proof')&&v('proof')!==proof(s))return false;
 const hay=[I18n.keywords(s.author,d.title,d.type,d.topic,s.channel),profiles[s.author].alias,profiles[s.author].role,s.author,s.origin,s.document,s.channel,d.title,d.summary,d.topic,d.when,d.type,years(d),s.published].join(' ').toLowerCase();
 return v('query').trim().toLowerCase().split(/\s+/).every(word=>hay.includes(word));
}
const keyDate=d=>S[d.source].published;
const sorts={'最新发布':(a,b)=>keyDate(b).localeCompare(keyDate(a)),'最早发布':(a,b)=>keyDate(a).localeCompare(keyDate(b)),'期限由近到远':(a,b)=>(a.years?.[1]??1e5)-(b.years?.[1]??1e5),'发布由近到远':(a,b)=>keyDate(b).localeCompare(keyDate(a)),'资料最多':(a,b)=>0};
const tagStatus=d=>'<span class="status '+({'已实现':'good','到期未实现':'bad','部分实现':'partial'}[status(d)]||'')+'">'+status(d)+'</span>';
function card(d){
 const s=S[d.source];
 return '<article class="card"><div class="meta">'+theme(d)+tagStatus(d)+mark(d.id)+'</div>'+
 '<div class="claim"><h2><button class="title" data-open="'+d.id+'">'+esc(d.title)+'</button></h2><p class="zhNote">'+esc(d.summary)+'</p><p class="intlNote">'+esc(d.type)+(d.deadline?' · 截止日期 '+esc(d.deadline):'')+'</p></div>'+
 '<div class="timing"><div><span>预测时间</span><strong>'+years(d)+'</strong></div><div><span>发布时间</span><time>'+date(s)+'</time></div></div>'+
 '<div class="byline"><div>'+authorTag(s)+'<span>'+esc(s.channel)+(s.indirect?' · 间接印证':'')+'</span></div>'+external(s.url,'原文')+'</div>'+cardActions(d)+'</article>';
}
function timeline(rows){
 const byPub=mode==='pub', t=$('target').value, groups=new Map();
 for(const d of rows){
  const k=byPub?keyDate(d).slice(0,4):t||String(d.years?.[1]??'未定年');
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(d);
 }
 return [...groups.keys()].sort((a,b)=>byPub?b.localeCompare(a):a.localeCompare(b,'en')).map(k=>'<section class="period"><h2>'+esc(k)+' <small>'+groups.get(k).length+' 条</small></h2><div>'+groups.get(k).map(d=>{
 const s=S[d.source];return '<article class="event"><div>'+theme(d)+authorTag(s)+'<small>'+date(s)+' 发布</small>'+tagStatus(d)+'</div><button data-open="'+d.id+'">'+esc(d.title)+'</button><p>预测时间　'+years(d)+'<span class="zhNote"> · '+esc(d.when)+'</span></p></article>'}).join('')+'</div></section>').join('')
}
function sources(rows){
 let keys=unique(rows.map(d=>d.source));const by=k=>rows.filter(d=>d.source===k);
 if(!$('order').value)keys.sort((a,b)=>by(b).length-by(a).length||S[b].published.localeCompare(S[a].published));
 return '<div class="sources">'+keys.map(k=>{let s=S[k];return '<article><div class="meta"><small>'+esc(s.channel)+' · '+stamp(s)+'</small><small>'+proof(s)+'</small></div><h2>'+authorTag(s)+'</h2><p data-original><span class="zhNote">'+esc(s.origin)+' · </span>'+esc(s.document)+'</p><div>'+by(k).map(d=>'<button data-open="'+d.id+'"><b>'+years(d)+'</b>'+esc(d.title)+'</button>').join('')+'</div>'+external(s.url,'原始来源')+'</article>'}).join('')+'</div>';
}
function render(){
 document.querySelectorAll('#resultQuick button').forEach(b=>b.classList.toggle('active',b.dataset.verdict===$('result').value));
 items=data.filter(match);const sort=sorts[$('order').value];if(sort)items.sort(sort);
 $('savedCount').textContent=saved.size||'';
 document.querySelectorAll('[data-page],[data-topic],#layout button,[data-mode]').forEach(b=>{
   const on=b.dataset.page===page||b.dataset.topic===topic||b.id===layout||b.dataset.mode===mode;
   b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
 });
 for(let id of controls)$(id).parentElement.classList.toggle('chosen',!!$(id).value);
 const count=controls.filter(id=>$(id).value).length;
 $('more').classList.toggle('chosen',!!controls.slice(4).filter(id=>$(id).value).length);
 const filtered=count||topic!=='全部预言'||$('query').value.trim();
 $('notice').hidden=!filtered;
 $('notice').innerHTML='<span>匹配 '+items.length+' 条预言'+(page==='sources'?' · '+unique(items.map(x=>x.source)).length+' 份资料':'')+'</span><button data-clear>清除筛选</button>';
 const cards=['archive','saved','person','review'].includes(page);
 $('bottom').innerHTML='';
 const blank=page==='saved'&&!saved.size;
 $('results').innerHTML=!items.length?'<div class="empty">'+svg(blank?'bookmark':'search')+'<h2>'+(blank?'还没有收藏':'没有符合条件的预言')+'</h2><p>'+(blank?'使用预言卡片右上角的书签保存感兴趣的预言。':'可以减少筛选条件，或使用更短的关键词。')+'</p><button class="border" '+(blank?'data-page="archive">浏览预言库':'data-clear>清除筛选')+'</button></div>':
 cards?'<div class="cards '+layout+'">'+items.slice(0,visible).map(card).join('')+'</div>':page==='timeline'?timeline(items):sources(items);
 if(page==='people'||page==='daily'){$('results').innerHTML='';return}
 if(cards&&items.length)$('bottom').innerHTML=(items.length>visible?'<button class="border" id="load">加载更多</button>':'')+'<span>已显示 '+Math.min(visible,items.length)+' / '+items.length+' 条</span>';
}
function clearFilters(){
 topic='全部预言';for(let id of [...controls,'query','order'])$(id).value='';visible=12;render()
}
function go(p){
 page=p;$('filters').hidden=p==='people'||p==='daily'; $('authorLabel').hidden=p==='person';const a=p==='archive',t=p==='timeline',s=p==='sources';
 $('hero').hidden=!a;$('intro').hidden=a;
 $('intro').innerHTML=a?'':'<h1>'+({timeline:'时间轴',sources:'来源索引',saved:'我的收藏',person:'人物档案',people:'人物档案',review:'预言复盘'})[p]+'</h1><p>'+(t?'按预测窗口末年或发布年排列。选择某个预测年份时，同时显示该年覆盖的跨年预言。':s?'按原始文献和帖子归集预言。相同作者的多次发言独立保留。':'收藏保存在当前浏览器。可在更多筛选中导出当前结果。')+'</p>'+(t?'<div class="switch"><button data-mode="target">预测时间</button><button data-mode="pub">发布时间</button></div>':'');
 $('layout').hidden=t||s;document.querySelector('.sort').hidden=t;
 bind('order',s?'资料最多':'精选优先',s?['最新发布','最早发布']:['最新发布','最早发布','期限由近到远']);
 $('extras').hidden=true;$('more').setAttribute('aria-expanded','false');
 clearFilters();archiveIntro(p);if(p==='review')render();window.scrollTo({top:0})
}
const dialog=document.querySelector('dialog');
const closeButton='<button id="close" aria-label="关闭">'+svg('close')+'</button>';
function openModal(html){
 $('detail').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;document.body.classList.add('locked');$('close').focus({preventScroll:true})
}
function show(id){
 const d=byId(id);if(!d)return;active=id;
 const s=S[d.source],e=d.evidence;
 let others=unique([...(d.related||[]),...data.filter(x=>x.id!==id&&x.source===d.source).map(x=>x.id)]).map(byId).filter(Boolean);
 openModal('<div class="meta">'+theme(d)+tagStatus(d)+mark(id)+closeButton+'</div><h2 id="detailTitle">'+esc(d.title)+'</h2><p class="zhNote">'+esc(d.summary)+'</p>'+
 '<div class="detailDates"><div>资料发布<strong>'+stamp(s)+'</strong>'+(s.spoken?'发言于 '+esc(s.spoken):'')+'</div><div>预测时间<strong>'+years(d)+'</strong><span class="zhNote">'+esc(d.when)+'</span>'+(d.deadline?'<span class="intlNote">截止日期 '+esc(d.deadline)+'</span>':'')+'</div></div>'+
 '<div class="authorStrip">'+authorTag(s)+'<span>'+recordText(s.author)+'</span></div>'+
 '<h3>原始来源</h3><div class="source"><b>'+esc(s.author)+'</b><span class="zhNote" data-original> · '+esc(s.origin)+'</span><span class="intlNote"> · '+esc(s.channel)+'</span><p data-original>'+esc(s.document)+'</p><div class="sourceLinks">'+external(s.url,'查看原文')+(s.support?external(s.support,s.indirect?'核对旁证':'补充出处'):'')+'</div></div>'+
 '<p class="fine">'+esc(s.channel)+' · '+proof(s)+' · '+esc(d.type)+'</p><p class="zhNote">'+esc(d.locate)+' '+esc(s.note)+'</p>'+
 '<h3>核验依据</h3><p class="zhNote">'+esc(d.check)+'</p>'+
 '<details class="intlNote note"><summary>编辑说明（简体中文）</summary><div lang="zh-CN" data-original><p>'+esc(d.summary)+'</p><p>'+esc(d.when)+'</p><p>'+esc(d.locate)+' '+esc(s.note)+'</p><p>'+esc(d.check)+'</p>'+(e?'<p>'+esc(e.note)+'</p>':'')+'</div></details>'+(e?'<div class="evidence"><b>'+esc(e.date)+' · '+esc(e.verdict||'阶段观察')+'</b><p class="zhNote">'+esc(e.note)+'</p><div class="zhNote">'+external(e.url,e.label)+(e.extraUrl?external(e.extraUrl,e.extraLabel):'')+'</div><div class="intlNote"><p>'+esc(e.note)+'</p>'+external(e.url,'核验证据')+(e.extraUrl?external(e.extraUrl,'补充证据'):'')+'</div>'+'</div>':'')+
 '<p class="fine">'+(scoring(d)?'计入个人成功率 · '+status(d):'本条暂不计入个人成功率')+'</p>'+interactive(d)+
 (others.length?'<h3>关联预言</h3>'+others.map(o=>'<button class="related" data-open="'+o.id+'">'+esc(o.title)+'</button>').join(''):'')+
 '<button class="border" id="copy">'+svg('copy')+'复制预言与出处</button><textarea id="manual" readonly hidden aria-label="可手动复制的文本"></textarea>')
}
function method(){
 if(I18n.international){
  active='';
  openModal('<div class="meta"><span class="kicker">AI HORIZON</span>'+closeButton+'</div><h2 id="detailTitle">收录说明</h2>'+
   '<h3>收录范围</h3><p>选录 AI 研究人员与科技企业负责人的公开发言。标题为编辑概述，原文以链接为准。</p>'+
   '<h3>核验规则</h3><p>发布时间和预测目标分开显示。到期后需人工核验，未核验不算失败。</p>'+
   '<h3>计分说明</h3><p>查看某位人物的全部收录发言。成功率 = 已实现 ÷（已实现 ＋ 到期未实现），按本站可判定的个人预测计算。</p>'+
   '<p>部分实现、证据不足、概率预测、情景与机构资料不计分。少于 5 条计分样本时标注小样本。投票不影响核验结论。</p>'+
   '<h3>资料与投票</h3><p>已选预言和日期沿用原始档案。离线投票与收藏保存在浏览器中。</p>');
  return;
 }
 active='';openModal('<div class="meta"><span class="kicker">METHODOLOGY</span>'+closeButton+'</div><h2 id="detailTitle">收录说明</h2>'+
 '<h3>谁可以入选</h3><p>重点收录大模型创始人、AI 研究者、技术负责人及科技企业决策者。机构与联合报告作为独立资料归档。每条记录需能定位到原始发言。</p>'+
 '<h3>每条说法都能追溯</h3><p>档案以公开可定位的发言为单位。中文内容是编辑摘要，保留概率、条件和不确定性。一个原帖可拆成多条预言。资料数按原文链接去重，排序默认采用编辑选编顺序。</p>'+
 '<h3>怎么理解两个时间</h3><p>发布时间采用原文、原始访谈或首版论文的标注。能确认实际发言日时会另列。只标到月份的文章保留月份。“明年”按发言年份推算。预测时间用年份做索引，单年也可能代表上界，具体口径请看详情。</p>'+
 '<h3>原文与旁证</h3><p>已查原文表示编辑查阅了原始材料。访问受限但有可核对的引文及链接时标为间接印证。部分平台需要登录，帖子可能被修改或移除。社交平台只选可核对身份的科技人物。个人观点和机构文章分列。</p>'+
 '<h3>如何读核验状态</h3><p>有明确观察日时在该日之后，其余在目标年份结束后，追踪中的记录自动列为到期待核验。未给出截止年的记录独立列示。情景推演须对照前提，调查数字属于受访者估计，企业目标属于计划。人工补入证据和说明后才可标记结论。期限已过并不等于预测失败。</p>'+
 '<h3>人物成功率</h3><p>以个人全部收录记录为范围，已实现 ÷（已实现 ＋ 到期未实现）。产品预告也计入。机构声明、企业目标、调查、概率、情景、证据不足和部分实现均不计。无可判断记录显示暂无定论。少于 5 条标记小样本。选编样本不代表一个人所有公开发言。</p>'+
 '<h3>投票和到期通知</h3><p>相信度可修改，代表当前意见，和结果复核投票分开。每个浏览器独立计票。服务版可通过验证邮件自愿订阅，邮件中可退订。若到期尚无结论，随后一年内可再发送一次明确结果。离线版仅保留本机选择，日历提醒需要自行导入。</p>'+
 '<h3>更新与个人数据</h3><p>本版为 '+esc(asOf)+' 的人工选编快照。收录规模不能代表社会共识。收藏只保存在本浏览器，搜索框支持 / 快捷键。可在更多筛选中导出 CSV。</p>')
}
async function copy(){
 const d=byId(active),s=S[d.source];const tr=I18n.t;
 const value=I18n.international?[tr(d.title),tr('发布时间')+' '+s.published+' · '+tr(s.author),tr('预测时间')+' '+tr(years(d)),tr(d.type)+' · '+tr(proof(s)),s.url,s.support||''].join('\n').trim():[tr(d.title),tr(d.summary),'发布于 '+s.published+' · '+s.author,'预测时间 '+years(d)+'（'+d.when+'）',d.type+' · '+proof(s),s.url,s.support||''].join('\n').trim();
 try{await navigator.clipboard.writeText(value);$('copy').textContent='已复制'}catch{$('manual').hidden=false;$('manual').value=value;$('manual').select();$('copy').textContent='已选中文本，请手动复制'}
}
function exportData(){
 if(!items.length)return toast('当前筛选没有可导出的内容');
 const rows=[['编号','预言','摘要','主题','性质','发布者','出处','渠道','发布日期','时刻','发言日','预测开始年','预测结束年','期限说明','原文','原文位置','来源核对','旁证','核验状态','核验口径','进展日期','进展','进展链接','补充证据','个人成功率','命中数','可判定数','本条计分','核验截止日']];
 for(const d of items){const s=S[d.source],e=d.evidence||{};rows.push([d.id,d.title,d.summary,d.topic,d.type,s.author,s.origin,s.channel,s.published,s.time,s.spoken,...(d.years||['','']),d.when,s.url,d.locate,proof(s),s.support,status(d),d.check,e.date,e.note,e.url,e.extraUrl,score(s.author).n?score(s.author).rate:"",score(s.author).hit,score(s.author).n,scoring(d)?"是":"否",endDate(d)])}
 if(I18n.lang!=='zh-CN'){
  for(const row of rows.slice(1))for(const i of [1,3,4,5,7,16,18])row[i]=I18n.t(row[i]);
  if(I18n.international){
   rows[0]='id,title,summary_zh,topic,type,speaker,source,channel,published,time,spoken,start_year,end_year,period_zh,url,location_zh,check,support,status,criteria_zh,evidence_date,evidence_zh,evidence_url,additional_url,rate,hits,decided,scored,deadline'.split(',');
   for(const row of rows.slice(1))row[27]=row[27]==='是'?'1':'0';
  }else rows[0]=rows[0].map(I18n.t);
 }
 const quote=x=>{const v=String(x??'');return '"'+(/^\s*[=+\-@]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'};
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=(I18n.international?'AI-forecasts-':'AI预言-')+asOf+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
dialog.addEventListener('close',()=>{if(dialog.open)return;if(/^#(claim|confirm|unsubscribe)\//.test(location.hash)&&live)history.replaceState(null,'',location.pathname+location.search);active='';document.body.classList.remove('locked')});
document.addEventListener('click',e=>{
 if(e.target===dialog){dialog.close();return}
 const b=e.target.closest('button,#brand');if(!b)return;
 const a=b.dataset;
 if(a.choice)return vote(b);
 if(a.author)return profile(a.author);
 if(a.verdict!==undefined)return setResult(a.verdict);
 if(a.remind){show(a.remind);$('reminder')?.scrollIntoView({block:'center'});return}
 if(b.id==='ics')return calendar(byId(active));
 if(b.id==='rules')return method();
 if(a.open)return show(a.open);
 if(a.save)return toggle(a.save);
 if(a.page||b.id==='brand'){
  e.preventDefault();const dest=a.page||'archive';go(dest);
  if(!location.hash.startsWith('#confirm/')&&!location.hash.startsWith('#unsubscribe/')){
   try{history.replaceState(null,'',location.pathname+location.search+(['daily','people','review'].includes(dest)?'#'+dest:''))}catch{}
  }
  return
 }
 if(a.topic){topic=a.topic;visible=12;render();return}
 if(a.mode){mode=a.mode;render();return}
 if(a.clear!==undefined){
  if(page==='person'){const who=$('author').value;profile(who);return}
  return clearFilters()
 }
 switch(b.id){
 case 'close':dialog.close();break;
 case 'copy':copy();break;
 case 'method':method();break;
 case 'more':$('extras').hidden=!$('extras').hidden;b.setAttribute('aria-expanded',String(!$('extras').hidden));break;
 case 'export':exportData();break;
 case 'load':visible+=12;render();break;
 case 'list':case 'grid':layout=b.id;try{localStorage.setItem('singularity:layout',layout)}catch{}render();break;
 case 'backtop':window.scrollTo({top:0,behavior:'smooth'});break
 }
});
for(const id of [...controls,'order','query'])$(id).addEventListener(id==='query'?'input':'change',()=>{visible=12;render()});
document.addEventListener('keydown',e=>{if(page!=='daily'&&e.key==='/'&&!dialog.open&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();(page==='people'?$('findPerson'):$('query')).focus()}});
go('archive');
if(location.hostname.endsWith('.github.io')&&!location.pathname.endsWith('offline.html'))$('backtop').insertAdjacentHTML('beforebegin','<a href="./offline.html" download="AI末日预言录.html">下载离线版</a>');
loadCommunity();
document.querySelector('#facts > span:last-child').dataset.short=asOf.replaceAll('-', '.');
