{
/* ---------- config ---------- */
const SB_URL='https://tuhrpfwjiskcuenyapbn.supabase.co';
const SB_KEY='sb_publishable_S7dNqT4elc7vnvNqnrDi9Q_IU45R3hs';
const ON_SITE=/\.vercel\.app$/.test(location.hostname);
const RECOVERY=/type=recovery/.test(location.hash);
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Math.round(Number(n)||0).toLocaleString('en-IN');
const pad=n=>String(n).padStart(2,'0');
const today=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const monthKey=s=>String(s).slice(0,7);
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ---------- 3D background ---------- */
const mouse={x:0,y:0};
(function bg(){
 if(!window.THREE)return;
 const cv=$('#bg'),R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
 R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.5:2));
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,200);cam.position.z=30;
 sc.fog=new THREE.Fog(0x0a0820,20,70);
 sc.add(new THREE.AmbientLight(0x6060ff,.6));
 const l1=new THREE.PointLight(0x4f7cff,1.6,120);l1.position.set(-20,15,20);sc.add(l1);
 const l2=new THREE.PointLight(0xb060ff,1.6,120);l2.position.set(20,-15,15);sc.add(l2);
 const geos=[new THREE.IcosahedronGeometry(2.2,0),new THREE.TorusGeometry(1.8,.55,16,40),new THREE.OctahedronGeometry(2,0),new THREE.TorusKnotGeometry(1.3,.4,64,10),new THREE.SphereGeometry(1.6,24,24)];
 const cols=[0x4f7cff,0x9b5cff,0x6a6cff,0xc070ff,0x3fa0ff];
 const shapes=[];
 for(let i=0;i<(innerWidth<700?10:16);i++){
  const m=new THREE.MeshStandardMaterial({color:cols[i%5],emissive:cols[(i+2)%5],emissiveIntensity:.25,metalness:.6,roughness:.25,wireframe:i%3===0,transparent:true,opacity:i%3===0?.55:.85});
  const s=new THREE.Mesh(geos[i%5],m);
  s.position.set((Math.random()-.5)*60,(Math.random()-.5)*36,-Math.random()*40);
  s.userData={r:[Math.random()*.01,Math.random()*.01],f:Math.random()*6,a:.5+Math.random()};
  sc.add(s);shapes.push(s);
 }
 const pg=new THREE.BufferGeometry(),N=900,pos=new Float32Array(N*3);
 for(let i=0;i<N*3;i++)pos[i]=(Math.random()-.5)*120;
 pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const stars=new THREE.Points(pg,new THREE.PointsMaterial({color:0xb9b6ff,size:.18,transparent:true,opacity:.8}));sc.add(stars);
 const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
 addEventListener('resize',size);size();
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let t=0;
 const loop=()=>{t+=.01;
  for(const s of shapes){s.rotation.x+=s.userData.r[0];s.rotation.y+=s.userData.r[1];s.position.y+=Math.sin(t+s.userData.f)*.012*s.userData.a}
  stars.rotation.y+=.0004;
  cam.position.x+=(mouse.x*4-cam.position.x)*.04;cam.position.y+=(-mouse.y*3-cam.position.y)*.04;cam.lookAt(0,0,-10);
  R.render(sc,cam);if(!still)requestAnimationFrame(loop)};
 loop();
})();

/* ---------- robot ---------- */
{const tpl=$('#botTpl').innerHTML;$$('[data-bot]').forEach((el,i)=>{el.innerHTML=tpl.replace(/\b(gBody|gFace|gShadow)\b/g,'$1'+i)})}
let scrollLook=0,scrollT;
function track(x,y){
 mouse.x=x/innerWidth*2-1;mouse.y=y/innerHeight*2-1;
 for(const svg of $$('svg.bot')){
  const r=svg.getBoundingClientRect();if(!r.width)continue;
  const cx=r.left+r.width/2,cy=r.top+r.height*.35;
  const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/300);
  const ex=dx/d*6*k,ey=dy/d*6*k+scrollLook;
  svg.querySelector('#pL').setAttribute('transform',`translate(${ex} ${ey})`);
  svg.querySelector('#pR').setAttribute('transform',`translate(${ex} ${ey})`);
  const rot=Math.max(-14,Math.min(14,dx/40));
  svg.querySelector('#head').style.transform=`rotate(${rot}deg) translate(${dx/d*4*k}px,${dy/d*2*k}px)`;
  svg.querySelector('#head').style.transformOrigin='100px 120px';
  svg.querySelector('#tilt').style.transform=`rotate(${rot/3}deg)`;
  svg.querySelector('#tilt').style.transformOrigin='100px 200px';
 }
}
let last={x:innerWidth/2,y:innerHeight/2};
addEventListener('pointermove',e=>{last={x:e.clientX,y:e.clientY};track(e.clientX,e.clientY)},{passive:true});
addEventListener('touchmove',e=>{const t=e.touches[0];if(t){last={x:t.clientX,y:t.clientY};track(t.clientX,t.clientY)}},{passive:true});
let lastSY=0;
document.addEventListener('scroll',e=>{const el=e.target.scrollTop!==undefined?e.target:document.scrollingElement;const y=el.scrollTop||0;scrollLook=Math.max(-5,Math.min(5,(y-lastSY)*.4));lastSY=y;track(last.x,last.y);clearTimeout(scrollT);scrollT=setTimeout(()=>{scrollLook=0;track(last.x,last.y)},250)},{capture:true,passive:true});
const MOUTH={smile:'M88 102 Q100 112 112 102',talk:'M92 100 Q100 114 108 100 Q100 106 92 100',grin:'M84 98 Q100 120 116 98 Z',worry:'M88 108 Q100 98 112 108'};
function bot(action,mood){
 for(const svg of $$('svg.bot')){
  if(action){svg.classList.remove(action);void svg.getBBox;svg.getBoundingClientRect();svg.classList.add(action);setTimeout(()=>svg.classList.remove(action),1000)}
  if(mood){const m=svg.querySelector('#mouth');m.setAttribute('d',MOUTH[mood]);m.setAttribute('fill',mood==='grin'?'#7df0ff':'none');clearTimeout(svg._mt);if(mood!=='smile')svg._mt=setTimeout(()=>{m.setAttribute('d',MOUTH.smile);m.setAttribute('fill','none')},mood==='talk'?900:2600)}
 }
}
let sayT;
function botSay(t){const b=$('#botSay');b.textContent=t;clearTimeout(sayT);sayT=setTimeout(()=>b.textContent='',4200)}
track(last.x,last.y-200);

/* ---------- stores ---------- */
async function sha(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 'f'+h}}
const Local={
 mode:'local',
 async restore(){const s=ls.get('kh_session',null);return s?{id:s.id,email:s.email}:null},
 async signUp(email,pw){const u=ls.get('kh_users',{});email=email.toLowerCase();if(u[email])throw new Error('That email already has an account here. Log in instead.');u[email]={id:uid(),h:await sha(email+'|'+pw)};ls.set('kh_users',u);ls.set('kh_session',{id:u[email].id,email});return {user:{id:u[email].id,email}}},
 async signIn(email,pw){const u=ls.get('kh_users',{});email=email.toLowerCase();const r=u[email];if(!r||r.h!==await sha(email+'|'+pw))throw new Error('Email or password does not match.');ls.set('kh_session',{id:r.id,email});return {user:{id:r.id,email}}},
 async signOut(){localStorage.removeItem('kh_session')},
 d(){const d=ls.get('kh_data_'+this.u,{profile:null,cats:[],tx:[],rewards:[]});d.up=d.up||[];return d},
 w(d){ls.set('kh_data_'+this.u,d)},
 async load(u){this.u=u.id;const d=this.d();d.up=d.up.filter(x=>x.status==='pending');return d},
 async addUp(x){const d=this.d(),row={id:uid(),status:'pending',created_at:new Date().toISOString(),...x};d.up.push(row);this.w(d);return row},
 async updUp(id,p){const d=this.d();d.up=d.up.map(x=>x.id===id?{...x,...p}:x);this.w(d)},
 async delUp(id){const d=this.d();d.up=d.up.filter(x=>x.id!==id);this.w(d)},
 async saveProfile(p){const d=this.d();d.profile={...d.profile,...p};this.w(d);return d.profile},
 async addCat(c){const d=this.d(),row={id:uid(),...c};d.cats.push(row);this.w(d);return row},
 async delCat(id){const d=this.d();d.cats=d.cats.filter(c=>c.id!==id);this.w(d)},
 async addTx(t){const d=this.d(),row={id:uid(),created_at:new Date().toISOString(),...t};d.tx.unshift(row);this.w(d);return row},
 async delTx(id){const d=this.d();d.tx=d.tx.filter(t=>t.id!==id);this.w(d)},
 async addReward(r){const d=this.d();if(d.rewards.some(x=>x.milestone===r.milestone))return;const row={id:uid(),earned_at:new Date().toISOString(),...r};d.rewards.push(row);this.w(d);return row}
};
let sb;
const Cloud={
 mode:'cloud',
 chk(r){if(r.error)throw new Error(r.error.message);return r.data},
 async restore(){const {data}=await sb.auth.getSession();return data.session?.user||null},
 async signUp(email,pw){const d=this.chk(await sb.auth.signUp({email,password:pw,options:{emailRedirectTo:location.origin}}));if(!d.session)return {confirm:true};return {user:d.user}},
 async signIn(email,pw){const d=this.chk(await sb.auth.signInWithPassword({email,password:pw}));return {user:d.user}},
 async signOut(){await sb.auth.signOut()},
 async load(u){this.u=u.id;
  const [p,c,t,r,up]=await Promise.all([sb.from('exp_profiles').select('*').eq('user_id',u.id).maybeSingle(),sb.from('exp_categories').select('*').order('created_at'),sb.from('exp_transactions').select('*').order('txn_date',{ascending:false}).order('created_at',{ascending:false}),sb.from('exp_rewards').select('*'),sb.from('exp_upcoming').select('*').eq('status','pending').order('due_date')]);
  return {profile:this.chk(p),cats:this.chk(c),tx:this.chk(t),rewards:this.chk(r),up:this.chk(up)}},
 async addUp(x){return this.chk(await sb.from('exp_upcoming').insert({...x,user_id:this.u}).select().single())},
 async updUp(id,p){this.chk(await sb.from('exp_upcoming').update(p).eq('id',id))},
 async delUp(id){this.chk(await sb.from('exp_upcoming').delete().eq('id',id))},
 async saveProfile(p){return this.chk(await sb.from('exp_profiles').upsert({...p,user_id:this.u}).select().single())},
 async addCat(c){return this.chk(await sb.from('exp_categories').insert({...c,user_id:this.u}).select().single())},
 async delCat(id){this.chk(await sb.from('exp_categories').delete().eq('id',id))},
 async addTx(t){return this.chk(await sb.from('exp_transactions').insert({...t,user_id:this.u}).select().single())},
 async delTx(id){this.chk(await sb.from('exp_transactions').delete().eq('id',id))},
 async addReward(r){const x=await sb.from('exp_rewards').upsert({...r,user_id:this.u},{onConflict:'user_id,milestone',ignoreDuplicates:true}).select();return x.data?.[0]}
};
function initSb(){sb=window.supabase.createClient(SB_URL,SB_KEY);sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')setTimeout(showReset,0)})}
async function pickStore(){
 if(!window.supabase)return ON_SITE?null:Local;
 if(ON_SITE){initSb();return Cloud}
 try{const c=new AbortController();const tm=setTimeout(()=>c.abort(),3500);
  const r=await fetch(SB_URL+'/rest/v1/exp_profiles?select=user_id&limit=1',{headers:{apikey:SB_KEY},signal:c.signal});clearTimeout(tm);
  if(!r.ok)return Local;initSb();return Cloud}catch{return Local}
}

/* ---------- state ---------- */
let Store,S={user:null,profile:null,cats:[],tx:[],rewards:[],up:[]},tab='chat';
const prof=()=>S.profile||{};
const sum=(arr,k)=>arr.filter(t=>t.kind===k).reduce((a,t)=>a+Number(t.amount),0);
const balance=()=>Number(prof().opening_balance||0)+sum(S.tx,'income')-sum(S.tx,'expense')-sum(S.tx,'saving')+sum(S.tx,'withdraw')-sum(S.tx,'given')+sum(S.tx,'taken');
const savedTotal=()=>sum(S.tx,'saving')-sum(S.tx,'withdraw');
const KL={expense:'expense',income:'income',saving:'to savings',withdraw:'from savings',given:'you gave',taken:'you took'};
const SG={expense:'−',income:'+',saving:'',withdraw:'',given:'−',taken:'+'};
const catKind=k=>k==='given'||k==='taken'?'person':k==='withdraw'?'saving':k;
const peopleCats=()=>S.cats.filter(c=>c.kind==='person');
const accCats=()=>S.cats.filter(c=>c.kind==='saving');
const txOf=(name,kinds)=>S.tx.filter(t=>t.category===name&&kinds.includes(t.kind));
const personNet=n=>txOf(n,['given']).reduce((a,t)=>a+Number(t.amount),0)-txOf(n,['taken']).reduce((a,t)=>a+Number(t.amount),0);
const accBal=n=>txOf(n,['saving']).reduce((a,t)=>a+Number(t.amount),0)-txOf(n,['withdraw']).reduce((a,t)=>a+Number(t.amount),0);
const personLine=n=>{const v=personNet(n);return v>0?`${n} owes you ${inr(v)}`:v<0?`You owe ${n} ${inr(-v)}`:`All settled with ${n}`};
const findName=(t,pool)=>[...pool].sort((x,y)=>y.name.length-x.name.length).find(c=>new RegExp('(^|[^a-z])'+escRe(c.name.toLowerCase())+'($|[^a-z])').test(t));
const upSum=k=>S.up.filter(x=>x.kind===k).reduce((a,x)=>a+Number(x.amount),0);
const projected=()=>balance()+upSum('income')-upSum('expense');
const daysTo=d=>Math.round((new Date(d+'T00:00')-new Date(today()+'T00:00'))/864e5);
const dueLabel=d=>{const n=daysTo(d);return n<0?`${-n} day${n===-1?'':'s'} late`:n===0?'Today':n===1?'Tomorrow':`In ${n} days`};
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,2600)}
function confetti(){const c=['#4f7cff','#9b5cff','#ff7ad9','#7df0ff','#ffc65c'];for(let i=0;i<70;i++){const d=document.createElement('i');d.className='conf';d.style.left=Math.random()*100+'vw';d.style.background=c[i%5];d.style.animationDuration=1.6+Math.random()*1.8+'s';d.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),4000)}}

/* ---------- auth ---------- */
let signup=false;
function setAuthMode(){$('#authBtn').textContent=signup?'Create account':'Log in';$('#authSwitch').textContent=signup?'Already have an account? Log in':'New here? Create your account';$('#pw').autocomplete=signup?'new-password':'current-password';$('#authMsg').textContent=''}
$('#authSwitch').addEventListener('click',()=>{signup=!signup;setAuthMode()});
$('#forgot').addEventListener('click',async()=>{const m=$('#authMsg'),email=$('#em').value.trim();
 if(Store!==Cloud){m.style.color='var(--bad)';m.textContent='Password reset works on the live app link.';return}
 if(!email){m.style.color='var(--bad)';m.textContent='Type your email above first, then tap Forgot password.';$('#em').focus();return}
 m.style.color='';m.textContent='Sending…';
 const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin});
 m.style.color=error?'var(--bad)':'var(--good)';m.textContent=error?error.message:'Check your inbox for a reset link, then open it on this device.'});
function showReset(){$('#app').hidden=true;$('#auth').hidden=false;$('#authForm').hidden=true;$('#authSwitch').hidden=true;$('#forgot').hidden=true;$('#resetForm').hidden=false;$('#newPw').focus()}
$('#resetForm').addEventListener('submit',async e=>{e.preventDefault();const m=$('#resetMsg');m.textContent='Saving…';
 const {data,error}=await sb.auth.updateUser({password:$('#newPw').value});
 if(error){m.style.color='var(--bad)';m.textContent=error.message;return}
 $('#newPw').value='';history.replaceState(null,'',location.pathname);
 $('#resetForm').hidden=true;$('#authForm').hidden=false;$('#authSwitch').hidden=false;$('#forgot').hidden=false;m.textContent='';
 toast('Password changed');await enter(data.user)});
$('#authForm').addEventListener('submit',async e=>{
 e.preventDefault();const m=$('#authMsg');m.style.color='';m.textContent='One sec…';bot('hop','talk');
 try{const email=$('#em').value.trim(),pw=$('#pw').value;
  const r=signup?await Store.signUp(email,pw):await Store.signIn(email,pw);
  if(r.confirm){m.style.color='var(--good)';m.textContent='Account made! Check your inbox, confirm your email, then log in.';signup=false;$('#authBtn').textContent='Log in';return}
  $('#pw').value='';await enter(r.user)}
 catch(err){m.style.color='var(--bad)';m.textContent=err.message;bot(null,'worry')}
});
async function enter(user){
 S.user=user;const d=await Store.load(user);Object.assign(S,d);
 $('#auth').hidden=true;$('#app').hidden=false;
 $('#whoami').textContent=user.email||'';
 $('#storeNote').textContent=Store.mode==='cloud'?'Your data is saved to your account in the cloud, so it follows you to any device.':'Your data is saved in this browser on this device.';
 renderAll();
 $('#log').innerHTML='';
 if(!prof().onboarded)startOnboarding();
 else{say(`Welcome back, ${prof().user_nickname}! Tell me what you spent, earned or saved.`).then(dueNudge);quickChips()}
 track(last.x,last.y);
}

/* ---------- tabs ---------- */
const lines={chat:n=>`Talk to me, ${n}!`,statement:n=>`Here's every rupee, ${n}.`,insights:n=>`Let's see where it goes…`,cats:n=>`Your own categories!`,rewards:n=>`Goals & shiny badges!`,me:n=>`That's you, ${n}.`,upcoming:n=>`What's coming up, ${n}?`,people:n=>`Who owes whom?`,savings:n=>`Your money stash!`};
function show(t){
 tab=t;for(const b of $$('nav button'))b.setAttribute('aria-selected',b.dataset.tab===t);
 for(const p of $$('[data-panel]'))p.hidden=p.dataset.panel!==t;
 bot(t==='rewards'?'spin':'wave','talk');botSay(lines[t](prof().user_nickname||'friend'));
 renderAll();if(t==='chat')$('#say').focus({preventScroll:true});
 if(innerWidth<=860)requestAnimationFrame(()=>$('main').scrollIntoView({behavior:'smooth',block:'start'}));
}
for(const b of $$('nav button'))b.addEventListener('click',()=>show(b.dataset.tab));

/* ---------- chat ---------- */
const log=$('#log');
function add(cls,html){const d=document.createElement('div');d.className='m '+cls;d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
function say(text,extra=''){
 const t=add('ai','<span class="typing"><span></span><span></span><span></span></span>');bot(null,'talk');
 return new Promise(r=>setTimeout(()=>{t.innerHTML=esc(text)+extra;log.scrollTop=log.scrollHeight;r()},420))
}
function chips(list,fn){const c=$('#chips');c.innerHTML=list.map((x,i)=>`<button type="button" data-i="${i}">${esc(x)}</button>`).join('');for(const b of c.querySelectorAll('button'))b.onclick=()=>{const v=list[b.dataset.i];c.innerHTML='';fn?fn(v):run(v)}}
function quickChips(){chips(['Spent 250 on food','Gave 500 to Abhi','Saved 2000','Took out 1000 from savings','Rent 15000 due on 1st','Balance',...(window.kharchuCanInstall?.()?['Install app']:[])])}

let onb=null,pend=null;
const steps=[
 {k:'user_nickname',q:()=>`Hi there! I'm your new money buddy. Before anything — what should I call you?`,c:[]},
 {k:'bot_name',q:p=>`Lovely to meet you, ${p.user_nickname}! Now give me a name. What should I be called?`,c:['Kharchu','Paisa Pal','Bolt','Chillar']},
 {k:'cats',q:p=>`I'm ${p.bot_name} now! Tell me your own categories, separated by commas — I'll keep them just for you.`,c:['Shopping, Saving, Travel, Food, Home','Food, Bills, Rent, Saving, Fun']},
 {k:'opening_balance',q:()=>`How much money do you have right now? This is your starting balance.`,c:['0','10000','25000'],num:true},
 {k:'min_balance',q:()=>`What's your minimum balance? I'll warn you if you go below it.`,c:['1000','3000','5000'],num:true},
 {k:'reward_goal',q:()=>`Last one! Reward you every time your savings reach how much?`,c:['5000','10000','25000'],num:true}
];
function startOnboarding(){onb={i:0,p:{}};log.innerHTML='';ask()}
async function ask(){const s=steps[onb.i];await say(s.q(onb.p));if(s.c.length)chips(s.c);else $('#chips').innerHTML=''}
async function onbAnswer(text){
 const s=steps[onb.i];let v=text.trim();
 if(s.num){v=parseAmt(v);if(v==null){await say('Just a number please, like 3000.');return}}
 if(s.k==='cats'){
  const names=[...new Set(v.split(/[,\n]+|\band\b/i).map(x=>x.trim()).filter(Boolean).map(x=>x[0].toUpperCase()+x.slice(1)))];
  if(!names.length){await say('Give me at least one category, separated by commas.');return}
  onb.p.cats=names;
 }else onb.p[s.k]=v;
 onb.i++;
 if(onb.i<steps.length)return ask();
 const p=onb.p;onb=null;
 try{
  S.profile=await Store.saveProfile({user_nickname:p.user_nickname,bot_name:p.bot_name,opening_balance:p.opening_balance,min_balance:p.min_balance,reward_goal:p.reward_goal,onboarded:true});
  const have=new Set(S.cats.map(c=>c.name.toLowerCase()));
  for(const n of p.cats)if(!have.has(n.toLowerCase()))S.cats.push(await Store.addCat({name:n,kind:/sav|invest|sip|fd\b/i.test(n)?'saving':'expense'}));
  if(!S.cats.some(c=>c.kind==='income'))S.cats.push(await Store.addCat({name:'Income',kind:'income'}));
 }catch(e){await say('Hmm, I could not save that: '+e.message);return}
 renderAll();bot('hop','grin');confetti();
 await say(`All set, ${p.user_nickname}! Your categories: ${p.cats.join(', ')}. I'll alert you below ${inr(p.min_balance)} and reward you every ${inr(p.reward_goal)} saved.\n\nNow just tell me things like “spent 300 on food”, “gave 500 to Abhi” or “took out 2000 from savings”.`);
 quickChips();
}

function parseAmt(t){const m=String(t).replace(/,/g,'').match(/(\d+(?:\.\d+)?)\s*(k\b|thousand|lakh|lac|l\b)?/i);if(!m)return null;let n=parseFloat(m[1]);const u=(m[2]||'').toLowerCase();if(u==='k'||u==='thousand')n*=1e3;if(/^(lakh|lac|l)$/.test(u))n*=1e5;return n>0?n:null}
const KW={food:/zomato|swiggy|lunch|dinner|breakfast|snack|cafe|coffee|restaurant|pizza|burger|chai|grocer|food|eat/,travel:/uber|ola|rapido|cab|auto|metro|flight|train|bus|petrol|fuel|trip|hotel|travel/,shopping:/amazon|flipkart|myntra|ajio|shopping|clothes|shoes|bought|mall|meesho/,home:/rent|electricity|bill|wifi|maid|grocery|kirana|gas|home|house/,bills:/bill|recharge|electricity|wifi|phone/,fun:/movie|netflix|party|game|concert/};
function guessCat(text,kind){
 const t=text.toLowerCase(),pool=S.cats.filter(c=>c.kind===kind);
 const direct=pool.find(c=>new RegExp('\\b'+c.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(t))||pool.find(c=>c.name.toLowerCase().split(/\s+/).some(w=>w.length>2&&t.includes(w)));
 if(direct)return direct.name;
 for(const [k,re] of Object.entries(KW))if(re.test(t)){const c=pool.find(c=>c.name.toLowerCase().includes(k));if(c)return c.name}
 if(kind!=='expense'&&pool.length===1)return pool[0].name;
 return null;
}
function parseTx(text){
 const t=text.toLowerCase();
 const kind=/\b(sav(e|ed|ing)|invest(ed)?|sip|fd|deposit(ed)? in)\b/.test(t)?'saving':/\b(got|received|salary|earn(ed)?|credited|income|bonus|refund|freelanc\w*|stipend)\b/.test(t)?'income':'expense';
 const amount=parseAmt(t);
 let date=today();if(/yesterday|kal\b/.test(t)){const d=new Date();d.setDate(d.getDate()-1);date=today(d)}
 const ago=t.match(/(\d+)\s*days?\s*ago/);if(ago){const d=new Date();d.setDate(d.getDate()-+ago[1]);date=today(d)}
 const note=text.replace(/(₹|rs\.?|inr)\s*/ig,'').replace(/\d[\d,]*(\.\d+)?\s*(k\b|thousand|lakh|lac)?/ig,'').replace(/\b(i|have|has|just|spent|spend|paid|pay|got|received|saved|save|invested|on|for|at|from|in|to|the|a|an|today|yesterday|\d+\s*days?\s*ago|rupees?|bucks)\b/ig,' ').replace(/\s+/g,' ').trim();
 return {kind,amount,category:guessCat(text,kind),note,txn_date:date,hasWords:note.length>1};
}
async function handle(text){
 text=text.trim();if(!text)return;add('me',esc(text));$('#chips').innerHTML='';
 if(onb)return onbAnswer(text);
 const t=text.toLowerCase();
 if(pend){
  const fresh=(pend.need==='amount'&&/[a-z]{3,}/i.test(t.replace(/\b(k|thousand|lakh|lac|rs|rupees?|inr)\b/g,'')))||(pend.need==='category'&&parseAmt(t)&&t.split(/\s+/).length>1)||(pend.need==='due'&&parseAmt(t)&&!parseDue(t).date);
  if(fresh){pend=null;toast('Skipped the unfinished entry')}
 }
 if(pend){
  if(/^(cancel|no|stop|nevermind)/.test(t)){pend=null;await say('Okay, dropped it.');return quickChips()}
  if(pend.need==='amount'){const a=parseAmt(t);if(!a){await say('How much was it? Just the number.');return}pend.amount=a;return next()}
  if(pend.need==='category'){const ck=catKind(pend.kind),c=S.cats.find(c=>c.kind===ck&&c.name.toLowerCase()===t)||{name:text.trim()[0].toUpperCase()+text.trim().slice(1),fresh:true};pend.category=c.name;if(c.fresh){S.cats.push(await Store.addCat({name:c.name,kind:ck}));toast(ck==='person'?`Added ${c.name} to People`:ck==='saving'?`New savings account “${c.name}”`:`New category “${c.name}” added`)}return next()}
  if(pend.need==='note'){if(!/^skip$/.test(t))pend.note=text;return next()}
  if(pend.need==='due'){const d=parseDue(t).date;if(!d){await say('When is it due? Try “tomorrow”, “in 5 days” or “on 1st jan”.');return}pend.due_date=d;return next()}
 }
 if(/^(help|hi|hello|hey)\b/.test(t)){await say(`Tell me any money moment, ${prof().user_nickname}:\n• “spent 450 on food at zomato”\n• “got salary 60k”\n• “saved 2000 in SIP”\n• “paid 500 to Naman yesterday”\nAsk me “balance”, “where do I spend most?”, “this month” or “undo”.`);return quickChips()}
 {const who=findName(t,peopleCats());if(who&&/\b(balance|owe|owes|hisa+b|kitna|status|ledger|account|summary)\b/.test(t)){const h=txOf(who.name,['given','taken']).slice(0,5).map(x=>`• ${x.txn_date}: ${x.kind==='given'?'you gave':'you took'} ${inr(x.amount)}${x.note?' ('+x.note+')':''}`).join('\n');await say(`${personLine(who.name)}.${h?'\n\nRecent:\n'+h:''}`);return quickChips()}}
 if(/\b(savings?|fd|stash)\b.*\b(balance|kitna|total|how much|left)\b|how much (have i|did i) saved?/.test(t)){const ac=accCats();await say(ac.length?`You have ${inr(savedTotal())} in savings.\n${ac.map(c=>`• ${c.name}: ${inr(accBal(c.name))}`).join('\n')}`:'You have no savings accounts yet. Add one in the Savings tab.');return quickChips()}
 if(/balance|kitna|how much.*(left|have)/.test(t)){await say(`You have ${inr(balance())} right now.${balance()<prof().min_balance?` That's below your minimum of ${inr(prof().min_balance)} — careful!`:''}`);return quickChips()}
 if(/most|top|where.*spend|biggest/.test(t)){const g=groupMonth();if(!g.length){await say('No expenses this month yet!');return quickChips()}const tot=g.reduce((a,x)=>a+x[1],0);await say(`This month you spend most on ${g[0][0]}: ${inr(g[0][1])} (${Math.round(g[0][1]/tot*100)}% of spending).${g[1]?` Next is ${g[1][0]} at ${inr(g[1][1])}.`:''}`);return quickChips()}
 if(/this month|summary|report/.test(t)){const m=S.tx.filter(x=>monthKey(x.txn_date)===monthKey(today()));await say(`This month: earned ${inr(sum(m,'income'))}, spent ${inr(sum(m,'expense'))}, saved ${inr(sum(m,'saving'))}.`);return quickChips()}
 if(/^(upcoming|what'?s (due|coming)|due|bills)\b/.test(t)){await listUpcoming();return quickChips()}
 if(/^install( the)? app\b/.test(t)){window.kharchuInstall?.();await say('Follow the steps on screen to add me to your home screen.');return quickChips()}
 {const sp=parseSpecial(text);if(sp){if(sp.newPerson){S.cats.push(await Store.addCat({name:sp.newPerson,kind:'person'}));toast(`Added ${sp.newPerson} to People`);sp.category=sp.newPerson;delete sp.newPerson}pend={...sp,need:null};return next()}}
 if(isUpcoming(t)){const u=parseUpcoming(text);pend={...u,up:true,need:null};return next()}
 if(/^undo/.test(t)){const l=[...S.tx].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];if(!l){await say('Nothing to undo.');return quickChips()}await Store.delTx(l.id);S.tx=S.tx.filter(x=>x.id!==l.id);renderAll();await say(`Removed ${inr(l.amount)} · ${l.category}.`);return quickChips()}
 const ai=await askAI(text);
 if(ai&&ai.intent==='chat'&&ai.reply){await say(ai.reply);return quickChips()}
 if(ai&&ai.intent==='log'&&['expense','income','saving'].includes(ai.kind)){
  const pool=S.cats.filter(c=>c.kind===ai.kind),cat=pool.find(c=>c.name.toLowerCase()===String(ai.category||'').toLowerCase());
  const amt=Number(ai.amount)>0?Number(ai.amount):parseAmt(text);
  const p=parseTx(text);
  pend={kind:ai.kind,amount:amt||null,category:cat?cat.name:guessCat(text,ai.kind),note:String(ai.note||p.note||'').slice(0,120),txn_date:/^\d{4}-\d{2}-\d{2}$/.test(ai.date||'')&&ai.date<=today()?ai.date:p.txn_date,need:null};
  return next();
 }
 const p=parseTx(text);pend={...p,need:null};return next();
}
async function next(){
 const p=pend,word={expense:'expense',income:'income',saving:'saving',withdraw:'withdrawal',given:'payment',taken:'amount'}[p.kind];
 if(!p.amount){p.need='amount';await say(`Got it — ${p.kind==='expense'?'an':'a'} ${word}. How much was it?`);return chips(['100','500','1000','5000'])}
 if(!p.category){p.need='category';const ck=catKind(p.kind),pool=S.cats.filter(c=>c.kind===ck).map(c=>c.name);
  const q=ck==='person'?(p.kind==='given'?`Who did you give ${inr(p.amount)} to?`:`Who did you take ${inr(p.amount)} from?`):p.kind==='withdraw'?`Which savings account did you take ${inr(p.amount)} out of?`:`Which category is this ${word} of ${inr(p.amount)}?`;
  await say(q+(pool.length?'':' Type a name.'));return chips(pool.length?pool:[ck==='person'?'Abhi':ck==='saving'?'Saving':p.kind==='income'?'Income':'Other'])}
 if(!p.note&&p.need!=='note'&&!['given','taken','withdraw'].includes(p.kind)){p.need='note';await say(`And what was it for?`);return chips(['skip'])}
 if(p.up&&!p.due_date){p.need='due';await say(`When is this ${word} due?`);return chips(['Tomorrow','In 7 days','On 1st'])}
 if(p.note&&p.category&&p.note.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim()===String(p.category).toLowerCase())p.note='';
 pend=null;
 if(p.up)return saveUpcoming(p);
 let row;try{row=await Store.addTx({kind:p.kind,amount:p.amount,category:p.category,note:p.note||'',txn_date:p.txn_date})}catch(e){await say('Could not save: '+e.message);return}
 S.tx.unshift(row);renderAll();bot('hop','smile');
 const head={expense:'Noted that expense',income:'Yay, money in',saving:'Proud of you — saved',withdraw:'Taken out of savings',given:`Noted — you gave money to ${p.category}`,taken:`Noted — you took money from ${p.category}`}[p.kind];
 const extra=catKind(p.kind)==='person'?`<span>${esc(p.category)}</span><b>${esc(personLine(p.category))}</b>`:catKind(p.kind)==='saving'?`<span>${esc(p.category)}</span><b>${inr(accBal(p.category))} left in it</b>`:'';
 await say(`${head}!`,`<div class="receipt"><span>Type</span><b class="k-${p.kind}">${KL[p.kind]}</b><span>Amount</span><b>${inr(p.amount)}</b><span>${catKind(p.kind)==='person'?'Person':catKind(p.kind)==='saving'?'Account':'Category'}</span><b>${esc(p.category)}</b><span>For</span><b>${esc(p.note||'—')}</b><span>Date</span><b>${esc(p.txn_date)}</b><span>Balance</span><b>${inr(balance())}</b>${extra}</div>`);
 if(p.kind==='withdraw'&&accBal(p.category)<0)await say(`Careful: that's more than you had in ${p.category}. It now shows ${inr(accBal(p.category))}.`);
 await checkRules(p);quickChips();
}
async function checkRules(p){
 const pr=prof(),b=balance();
 if(pr.min_balance&&b<pr.min_balance&&['expense','saving','given'].includes(p.kind)){bot('hop','worry');await say(`Alert, ${pr.user_nickname}! Your balance is ${inr(b)}, below your minimum of ${inr(pr.min_balance)}. Maybe slow down on spending for a bit?`);botSay('Balance is low!')}
 if(pr.reward_goal>0){
  const lvl=Math.floor(savedTotal()/pr.reward_goal);
  for(let i=1;i<=lvl;i++){const ms=i*pr.reward_goal;if(!S.rewards.some(r=>Number(r.milestone)===ms)){const r=await Store.addReward({milestone:ms,title:`Saved ${inr(ms)}`});if(r)S.rewards.push(r);confetti();bot('spin','grin');await say(`REWARD UNLOCKED! You've saved ${inr(ms)} in total, ${pr.user_nickname}. New badge in Alerts & rewards!`);botSay('You earned a badge!')}}
 }
 if(p.kind==='expense'){const g=groupMonth(),tot=g.reduce((a,x)=>a+x[1],0),c=g.find(x=>x[0]===p.category);if(c&&tot>0&&c[1]/tot>.45&&S.tx.filter(x=>x.kind==='expense'&&monthKey(x.txn_date)===monthKey(today())).length>=4)await say(`Heads up: ${p.category} is ${Math.round(c[1]/tot*100)}% of your spending this month.`)}
 renderAll();
}
function groupMonth(mk=monthKey(today())){const g={};for(const x of S.tx)if(x.kind==='expense'&&monthKey(x.txn_date)===mk)g[x.category]=(g[x.category]||0)+Number(x.amount);return Object.entries(g).sort((a,b)=>b[1]-a[1])}
/* ---------- optional Ollama brain (server function keeps the key secret) ---------- */
let aiOff=false;
async function askAI(text){
 if(aiOff||Store.mode!=='cloud'||location.protocol!=='https:')return null;
 const wait=add('ai','<span class="typing"><span></span><span></span><span></span></span>');
 try{
  const {data}=await sb.auth.getSession();const tok=data.session?.access_token;if(!tok)return null;
  const c=new AbortController(),tm=setTimeout(()=>c.abort(),9000);
  const r=await fetch('/api/chat',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({text,today:today(),name:prof().user_nickname||'',bot:prof().bot_name||'',cats:S.cats.map(c=>({name:c.name,kind:c.kind}))})});
  clearTimeout(tm);
  if(r.status===501||r.status===404){aiOff=true;return null}
  if(!r.ok)return null;
  return await r.json();
 }catch{return null}finally{wait.remove()}
}
let Q=Promise.resolve();
const run=v=>{Q=Q.then(()=>handle(v)).catch(e=>{console.error(e);pend=null;say('Oops, that did not save: '+(e.message||'network problem')+'. Please try again.')})};
$('#chatForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#say').value;$('#say').value='';run(v)});
$('#say').addEventListener('input',()=>bot(null,'talk'));

/* ---------- people ledger + savings withdrawals in chat ---------- */
const STOP=new Set(['me','my','him','her','them','the','a','an','savings','saving','account','bank','fd','rd','office','work','job','salary','company','client','shop','store','zomato','swiggy','amazon','flipkart','myntra','uber','ola','rapido','home','house','rent','college','school','emergency','piggy','wallet','upi','paytm','gpay','phonepe']);
const capW=w=>w[0].toUpperCase()+w.slice(1);
function parseSpecial(text){
 const t=text.toLowerCase(),base=parseTx(text),amount=parseAmt(t),who=findName(t,peopleCats());
 const clean=n=>String(base.note||'').replace(new RegExp('(^|\\s)'+escRe((n||'').toLowerCase())+'(\\s|$)','i'),' ').replace(/\b(gave|given|give|lent|lend|udhaa?r|returned|back|sent|transferred|diye|diya|de|bheje|bheja|took|taken|borrowed|liye|liya|le|mile|mila|withdrew|withdraw|withdrawn|out|take|nikale|nikala|nikal|ne|me|my|of|account|savings?)\b/gi,' ').replace(/\s+/g,' ').trim();
 const mk=(kind,category,extra={})=>({kind,amount,category,note:clean(category||extra.newPerson),txn_date:base.txn_date,...extra});
 if(/\b(withdr\w*|took out|take out|taken out|nikal\w*)\b/.test(t)||(!who&&/\b(took|taken|used|got|liye|liya)\b/.test(t)&&/\bfrom\s+(my\s+)?(savings?|fd|rd|piggy|emergency|stash)\b/.test(t))){
  const ac=accCats(),a=findName(t,ac)||(ac.length===1?ac[0]:null)||(/\bsavings?\b/.test(t)?ac.find(c=>/sav/i.test(c.name)):null);
  return mk('withdraw',a?a.name:null);
 }
 if(who){
  const nm=escRe(who.name.toLowerCase());
  if(new RegExp(nm+'\\s+(gave|returned|paid|sent|ne\\s+(diye|diya|bheje|lautaye))').test(t))return mk('taken',who.name);
  if(/\b(gave|given|give|lent|lend|udhaa?r|returned|paid|pay|sent|transferred|diye|diya|de diye|bheje|bheja)\b/.test(t)&&!/\bfrom\b/.test(t))return mk('given',who.name);
  if(/\b(took|taken|borrowed|got|received|got back|liye|liya|le liye|mile|mila)\b/.test(t))return mk('taken',who.name);
  return null;
 }
 let m;
 if(/\b(gave|lent|lend|udhaa?r|sent|transferred|diye|diya)\b/.test(t)&&(m=t.match(/\bto\s+([a-z]{2,20})\b/))&&!STOP.has(m[1]))return mk('given',null,{newPerson:capW(m[1])});
 if(/\b(borrowed|udhaa?r|took|liye|liya)\b/.test(t)&&(m=t.match(/\bfrom\s+([a-z]{2,20})\b/))&&!STOP.has(m[1]))return mk('taken',null,{newPerson:capW(m[1])});
 return null;
}

/* ---------- upcoming ---------- */
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function parseDue(text){
 const t=text.toLowerCase(),base=new Date(today()+'T00:00'),add=n=>{const d=new Date(base);d.setDate(d.getDate()+n);return d};
 const rules=[
  [/\bday after tomorrow\b|\bparso\b/,()=>add(2)],
  [/\b(today|aaj)\b/,()=>add(0)],
  [/\b(tomorrow|kal)\b/,()=>add(1)],
  [/\bin\s+(\d+)\s*(day|days|week|weeks|month|months)\b/,m=>{const n=+m[1];if(/^w/.test(m[2]))return add(n*7);if(/^m/.test(m[2])){const d=new Date(base);d.setMonth(d.getMonth()+n);return d}return add(n)}],
  [/\bnext week\b/,()=>add(7)],
  [/\bnext month\b/,()=>{const d=new Date(base);d.setMonth(d.getMonth()+1);return d}],
  [/\b(\d{4})-(\d{2})-(\d{2})\b/,m=>new Date(+m[1],m[2]-1,+m[3])],
  [/\b(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\b/,m=>{let y=m[3]?+m[3]:base.getFullYear();if(y<100)y+=2000;let d=new Date(y,m[2]-1,+m[1]);if(!m[3]&&d<base)d.setFullYear(y+1);return d}],
  [/\b(?:on\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/,m=>{let d=new Date(base.getFullYear(),MON.indexOf(m[2]),+m[1]);if(d<base)d.setFullYear(d.getFullYear()+1);return d}],
  [/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?\b/,m=>{let d=new Date(base.getFullYear(),MON.indexOf(m[1]),+m[2]);if(d<base)d.setFullYear(d.getFullYear()+1);return d}],
  [/\bon\s+(\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)\b/,m=>{const n=+(m[1]||m[2]);let d=new Date(base.getFullYear(),base.getMonth(),n);if(d<base)d.setMonth(d.getMonth()+1);return d}]
 ];
 for(const [re,fn] of rules){const m=t.match(re);if(m){const d=fn(m);if(d&&!isNaN(d))return {date:today(d),rest:text.slice(0,m.index)+' '+text.slice(m.index+m[0].length)}}}
 return {date:null,rest:text};
}
function isUpcoming(t){
 if(/\b(gave|lent|borrowed|took|withdr\w*|took out|nikal\w*)\b/.test(t)&&!/\b(will|have to|need to|going to|due)\b/.test(t))return false;
 if(/\b(saved|spent|paid|bought|got|received)\b/.test(t)&&!/\b(upcoming|due|will|have to|need to|going to|expect)/.test(t))return false;
 if(/\b(upcoming|due|will (pay|get|receive|spend|give)|have to (pay|give)|need to (pay|give)|going to (pay|get|spend|receive)|expect(ed|ing)?|to be paid|to receive|plan(ned)? to (pay|spend)|bill (is )?due|next (week|month)|tomorrow|day after tomorrow|in \d+ (days?|weeks?|months?)|dena hai|milega|milenge|aayega)\b/.test(t))return true;
 if(/\b(spent|paid|bought|got|received|saved|gave|diye|diya|kiya|kharcha|ordered|invested)\b/.test(t))return false;
 const d=parseDue(t).date;return !!(d&&d>today());
}
function parseUpcoming(text){
 const t=text.toLowerCase(),{date,rest}=parseDue(text);
 const kind=/\b(get|receive|received|salary|income|credited|earn|refund|bonus|stipend|milega|milenge|aayega|payment from|client)\b/.test(t)?'income':'expense';
 const amount=parseAmt(rest.replace(/\b\d{1,2}(st|nd|rd|th)\b/gi,''));
 const note=rest.replace(/(₹|rs\.?|inr)\s*/ig,'').replace(/\d[\d,]*(\.\d+)?\s*(k\b|thousand|lakh|lac)?/ig,'').replace(/\b(i|will|have|has|to|need|going|upcoming|due|is|on|for|at|from|in|the|a|an|pay|paid|get|receive|spend|give|expect(ed|ing)?|bill|of|rupees?|dena|hai|milega|milenge|aayega|plan(ned)?)\b/ig,' ').replace(/\s+/g,' ').trim();
 return {kind,amount,category:guessCat(text,kind),note,due_date:date&&date>=today()?date:null};
}
async function saveUpcoming(p){
 let row;try{row=await Store.addUp({kind:p.kind,amount:p.amount,category:p.category,note:p.note||'',due_date:p.due_date})}catch(e){await say('Could not save: '+e.message);return}
 S.up.push(row);S.up.sort((a,b)=>a.due_date.localeCompare(b.due_date));renderAll();bot('hop','smile');
 await say(`Got it, I'll keep an eye on this upcoming ${p.kind}.`,`<div class="receipt"><span>Type</span><b class="k-${p.kind}">upcoming ${p.kind}</b><span>Amount</span><b>${inr(p.amount)}</b><span>Category</span><b>${esc(p.category)}</b><span>For</span><b>${esc(p.note||'—')}</b><span>Due</span><b>${esc(p.due_date)} · ${dueLabel(p.due_date)}</b><span>Projected</span><b>${inr(projected())}</b></div>`);
 const pr=prof();if(pr.min_balance&&projected()<pr.min_balance){bot(null,'worry');await say(`Heads up: after your upcoming items your balance would be ${inr(projected())}, below your minimum of ${inr(pr.min_balance)}.`)}
 quickChips();
}
async function listUpcoming(){
 if(!S.up.length){await say('Nothing upcoming. Tell me things like “rent 15000 due on 1st” or “will get salary 50000 on 31st”.');return}
 const lines=S.up.slice(0,8).map(x=>`• ${dueLabel(x.due_date)}: ${x.kind==='income'?'+':'−'}${inr(x.amount)} ${x.category}${x.note?' ('+x.note+')':''}`).join('\n');
 await say(`Here's what's coming up:\n${lines}\n\nUpcoming expenses ${inr(upSum('expense'))}, upcoming income ${inr(upSum('income'))}. Projected balance ${inr(projected())}.`);
}
async function dueNudge(){
 const soon=S.up.filter(x=>daysTo(x.due_date)<=3);if(!soon.length)return;
 bot('wave','talk');await say(`Reminder: ${soon.map(x=>`${x.category} ${inr(x.amount)} (${dueLabel(x.due_date).toLowerCase()})`).join(', ')}. Tap Done in Upcoming once it happens.`);
}
const doneBusy=new Set();
async function markDone(id){
 const x=S.up.find(u=>u.id===id);if(!x||doneBusy.has(id))return;doneBusy.add(id);setTimeout(()=>doneBusy.delete(id),4000);
 let row;try{row=await Store.addTx({kind:x.kind,amount:x.amount,category:x.category,note:x.note||'',txn_date:today()});await Store.updUp(id,{status:'done',done_txn_id:row.id})}catch(e){toast('Could not save: '+e.message);return}
 S.tx.unshift(row);S.up=S.up.filter(u=>u.id!==id);renderAll();bot('hop','grin');toast(`Moved to statement: ${inr(x.amount)} ${x.category}`);
 await checkRules({kind:x.kind,category:x.category});
}
function upItem(x){const n=daysTo(x.due_date),d=new Date(x.due_date+'T00:00');return `<div class="up ${n<0?'over':n<=3?'soon':''}"><div class="due"><b>${d.getDate()}</b>${d.toLocaleString('en-IN',{month:'short'})}</div><div><span class="pill">${esc(x.category)}</span> ${esc(x.note||'')}<br><small class="muted">${dueLabel(x.due_date)}</small></div><div class="amt k-${esc(x.kind)}">${inr(x.amount)}</div><div class="acts" style="grid-column:2/4"><button class="ok" data-done="${esc(x.id)}">Done</button><button class="x" data-updel="${esc(x.id)}" aria-label="Remove">✕</button></div></div>`}
function renderUpcoming(){
 const pr=prof(),pj=projected(),low=pr.min_balance&&pj<pr.min_balance;
 $('#upTot').innerHTML=`<div><span class="muted">Upcoming expenses</span><b class="k-expense">${inr(upSum('expense'))}</b></div><div><span class="muted">Upcoming income</span><b class="k-income">${inr(upSum('income'))}</b></div><div><span class="muted">Balance now</span><b>${inr(balance())}</b></div><div><span class="muted">Projected balance</span><b class="${low?'low':''}">${inr(pj)}</b></div>`;
 const e=S.up.filter(x=>x.kind==='expense'),i=S.up.filter(x=>x.kind==='income');
 $('#upExp').innerHTML=e.length?e.map(upItem).join(''):'<p class="muted">No upcoming expenses.</p>';
 $('#upInc').innerHTML=i.length?i.map(upItem).join(''):'<p class="muted">No upcoming income.</p>';
 fillUpCats();if(!$('#uDate').value){const d=new Date();d.setDate(d.getDate()+7);$('#uDate').value=today(d)}$('#uDate').min=today();
}
function fillUpCats(){const k=$('#uKind').value,cur=$('#uCat').value,pool=S.cats.filter(c=>c.kind===k).map(c=>c.name);if(!pool.length)pool.push(k==='income'?'Income':'Other');$('#uCat').innerHTML=pool.map(n=>`<option>${esc(n)}</option>`).join('');if(pool.includes(cur))$('#uCat').value=cur}
$('#uKind').addEventListener('change',fillUpCats);
for(const id of ['#upExp','#upInc'])$(id).addEventListener('click',async e=>{const d=e.target.dataset||{};if(d.done)return markDone(d.done);if(d.updel){await Store.delUp(d.updel);S.up=S.up.filter(u=>u.id!==d.updel);renderAll();toast('Removed')}});
$('#upForm').addEventListener('submit',async e=>{e.preventDefault();const amount=+$('#uAmt').value;if(!(amount>0))return;
 try{const row=await Store.addUp({kind:$('#uKind').value,amount,category:$('#uCat').value,note:$('#uNote').value.trim(),due_date:$('#uDate').value});S.up.push(row);S.up.sort((a,b)=>a.due_date.localeCompare(b.due_date))}catch(err){return toast('Could not save: '+err.message)}
 $('#uAmt').value='';$('#uNote').value='';renderAll();bot('hop','grin');toast('Added to upcoming')});

/* ---------- People & Savings tabs ---------- */
const openHist=new Set();
function histHtml(name,kinds){const rows=txOf(name,kinds);return rows.length?rows.slice(0,30).map(x=>`<div><span>${esc(x.txn_date)} · ${esc(KL[x.kind])}${x.note?' · '+esc(x.note):''}</span><b class="k-${esc(x.kind)}">${inr(x.amount)}</b></div>`).join(''):'<p class="muted">No entries yet.</p>'}
function renderPeople(){
 const ps=peopleCats(),nets=ps.map(c=>personNet(c.name)),owed=nets.filter(v=>v>0).reduce((a,v)=>a+v,0),owe=-nets.filter(v=>v<0).reduce((a,v)=>a+v,0);
 $('#pTot').innerHTML=`<div><span class="muted">People owe you</span><b class="pos">${inr(owed)}</b></div><div><span class="muted">You owe people</span><b class="neg">${inr(owe)}</b></div><div><span class="muted">Net</span><b class="${owed-owe<0?'neg':'pos'}">${owed-owe<0?'−':''}${inr(Math.abs(owed-owe))}</b></div>`;
 $('#pList').innerHTML=ps.length?ps.map(c=>{const v=personNet(c.name),id=esc(c.id);return `<div class="pc"><div class="top"><span class="nm">${esc(c.name)}</span><span class="net ${v>0?'pos':v<0?'neg':''}">${v<0?'−':''}${inr(Math.abs(v))}</span></div><span class="muted">${esc(personLine(c.name))}</span><div class="row"><button data-pg="${id}">I gave</button><button data-pt="${id}">I took</button><button data-ph="${id}">${openHist.has(c.id)?'Hide':'History'}</button><button class="x" data-pdel="${id}" aria-label="Remove ${esc(c.name)}">✕</button></div>${openHist.has(c.id)?`<div class="hist">${histHtml(c.name,['given','taken'])}</div>`:''}</div>`}).join(''):'<p class="muted">No people yet. Add someone below, or just tell me “gave 500 to Abhi”.</p>';
 const cur=$('#pWho').value;$('#pWho').innerHTML=ps.map(c=>`<option>${esc(c.name)}</option>`).join('');if(ps.some(c=>c.name===cur))$('#pWho').value=cur;
 $('#pTxForm').hidden=!ps.length;
}
function renderSavings(){
 const ac=accCats();
 $('#sTot').innerHTML=`<div><span class="muted">Total in savings</span><b class="k-saving">${inr(savedTotal())}</b></div><div><span class="muted">Put in, all time</span><b>${inr(sum(S.tx,'saving'))}</b></div><div><span class="muted">Taken out, all time</span><b>${inr(sum(S.tx,'withdraw'))}</b></div>`;
 $('#sList').innerHTML=ac.length?ac.map(c=>{const v=accBal(c.name),id=esc(c.id);return `<div class="pc"><div class="top"><span class="nm">${esc(c.name)}</span><span class="net ${v<0?'neg':'k-saving'}">${v<0?'−':''}${inr(Math.abs(v))}</span></div><div class="row"><button data-si="${id}">Put in</button><button data-so="${id}">Take out</button><button data-sh="${id}">${openHist.has(c.id)?'Hide':'History'}</button></div>${openHist.has(c.id)?`<div class="hist">${histHtml(c.name,['saving','withdraw'])}</div>`:''}</div>`}).join(''):'<p class="muted">No savings accounts yet. Add one below, e.g. “FD” or “Emergency fund”.</p>';
 const cur=$('#sAcc').value;$('#sAcc').innerHTML=ac.map(c=>`<option>${esc(c.name)}</option>`).join('');if(ac.some(c=>c.name===cur))$('#sAcc').value=cur;
 $('#sTxForm').hidden=!ac.length;
}
const catById=id=>S.cats.find(c=>c.id===id);
$('#pList').addEventListener('click',async e=>{const d=e.target.dataset||{},c=catById(d.pg||d.pt||d.ph||d.pdel);if(!c)return;
 if(d.ph){openHist.has(c.id)?openHist.delete(c.id):openHist.add(c.id);return renderPeople()}
 if(d.pdel){if(personNet(c.name)!==0&&!$('#pList').dataset.warned){$('#pList').dataset.warned=1;toast('Tap ✕ again to remove. Their entries stay in your statement.');return}await Store.delCat(c.id);S.cats=S.cats.filter(x=>x.id!==c.id);delete $('#pList').dataset.warned;return renderAll()}
 $('#pWho').value=c.name;$('#pDir').value=d.pg?'given':'taken';$('#pAmt').focus();$('#pTxForm').scrollIntoView({behavior:'smooth',block:'center'})});
$('#sList').addEventListener('click',e=>{const d=e.target.dataset||{},c=catById(d.si||d.so||d.sh);if(!c)return;
 if(d.sh){openHist.has(c.id)?openHist.delete(c.id):openHist.add(c.id);return renderSavings()}
 $('#sAcc').value=c.name;$('#sDir').value=d.si?'saving':'withdraw';$('#sAmt').focus();$('#sTxForm').scrollIntoView({behavior:'smooth',block:'center'})});
async function quickTx(kind,category,amount,note){
 if(!(amount>0)||!category)return false;
 let row;try{row=await Store.addTx({kind,amount,category,note,txn_date:today()})}catch(err){toast('Could not save: '+err.message);return false}
 S.tx.unshift(row);renderAll();bot('hop','grin');await checkRules({kind,category});return true;
}
$('#pTxForm').addEventListener('submit',async e=>{e.preventDefault();const btn=e.submitter;if(btn)btn.disabled=true;
 const ok=await quickTx($('#pDir').value,$('#pWho').value,+$('#pAmt').value,$('#pNote').value.trim());
 if(btn)btn.disabled=false;if(ok){$('#pAmt').value='';$('#pNote').value='';toast(personLine($('#pWho').value))}});
$('#sTxForm').addEventListener('submit',async e=>{e.preventDefault();const btn=e.submitter;if(btn)btn.disabled=true;
 const ok=await quickTx($('#sDir').value,$('#sAcc').value,+$('#sAmt').value,$('#sNote').value.trim());
 if(btn)btn.disabled=false;if(ok){$('#sAmt').value='';$('#sNote').value='';toast(`${$('#sAcc').value}: ${inr(accBal($('#sAcc').value))}`)}});
async function addNamed(input,kind,label){const n=input.value.trim();if(!n)return;if(S.cats.some(c=>c.kind===kind&&c.name.toLowerCase()===n.toLowerCase()))return toast(`You already have ${n}`);
 try{S.cats.push(await Store.addCat({name:capW(n),kind}))}catch(err){return toast('Could not save: '+err.message)}input.value='';renderAll();bot('hop','grin');botSay(`Added ${capW(n)}!`)}
$('#pAddForm').addEventListener('submit',e=>{e.preventDefault();addNamed($('#pNew'),'person')});
$('#sAddForm').addEventListener('submit',e=>{e.preventDefault();addNamed($('#sNew'),'saving')});

/* ---------- renders ---------- */
function renderAll(){
 const pr=prof();
 $('#botNameEl').textContent=pr.bot_name||'Kharchu';
 const b=balance();$('#balEl').textContent=inr(b);$('#balBox').classList.toggle('low',!!pr.min_balance&&b<pr.min_balance);
 if(tab==='statement')renderStatement();if(tab==='insights')renderInsights();if(tab==='cats')renderCats();if(tab==='rewards')renderRewards();if(tab==='me')renderMe();if(tab==='upcoming')renderUpcoming();if(tab==='people')renderPeople();if(tab==='savings')renderSavings();
}
function renderStatement(){
 const months=[...new Set(S.tx.map(t=>monthKey(t.txn_date)))].sort().reverse();
 const fm=$('#fMonth'),cur=fm.value;fm.innerHTML='<option value="">All months</option>'+months.map(m=>`<option value="${esc(m)}">${new Date(m+'-01T00:00').toLocaleString('en-IN',{month:'long',year:'numeric'})}</option>`).join('');fm.value=months.includes(cur)?cur:'';
 const fc=$('#fCat'),cc=fc.value,names=[...new Set([...S.cats.map(c=>c.name),...S.tx.map(t=>t.category)])];fc.innerHTML='<option value="">All categories</option>'+names.map(n=>`<option>${esc(n)}</option>`).join('');fc.value=names.includes(cc)?cc:'';
 const q=$('#fQ').value.toLowerCase(),rows=S.tx.filter(t=>(!fm.value||monthKey(t.txn_date)===fm.value)&&(!$('#fKind').value||t.kind===$('#fKind').value)&&(!fc.value||t.category===fc.value)&&(!q||(t.note+' '+t.category).toLowerCase().includes(q)));
 $('#stTot').innerHTML=[['Income',sum(rows,'income'),'k-income'],['Spent',sum(rows,'expense'),'k-expense'],['Saved (net)',sum(rows,'saving')-sum(rows,'withdraw'),'k-saving'],['Balance now',balance(),'']].map(([l,v,c])=>`<div><span class="muted">${l}</span><b class="${c}">${inr(v)}</b></div>`).join('');
 $('#stBody').innerHTML=rows.length?rows.map(t=>`<tr><td data-l="Date">${esc(t.txn_date)}</td><td data-l="Type" class="k-${esc(t.kind)}">${esc(KL[t.kind]||t.kind)}</td><td data-l="Category"><span class="pill">${esc(t.category)}</span></td><td data-l="For what">${esc(t.note||'—')}</td><td data-l="Amount" class="amt k-${esc(t.kind)}">${SG[t.kind]??''}${inr(t.amount)}</td><td><button class="x" data-del="${esc(t.id)}" aria-label="Delete entry">✕</button></td></tr>`).join(''):`<tr><td colspan="6" class="empty">Nothing here yet — tell the bot about your first expense.</td></tr>`;
 window._rows=rows;
}
$('#stBody').addEventListener('click',async e=>{const id=e.target.dataset?.del;if(!id)return;await Store.delTx(id);S.tx=S.tx.filter(t=>t.id!==id);renderAll();toast('Entry deleted')});
for(const id of ['#fMonth','#fKind','#fCat','#fQ'])$(id).addEventListener('input',renderStatement);
$('#copyCsv').addEventListener('click',async()=>{const r=window._rows||S.tx,csv='date,type,category,note,amount\n'+r.map(t=>[t.txn_date,t.kind,t.category,t.note,t.amount].map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n');try{await navigator.clipboard.writeText(csv);toast('Statement copied — paste into Sheets or Excel')}catch{toast('Copy was blocked by the browser')}});

function renderInsights(){
 const mk=monthKey(today()),m=S.tx.filter(t=>monthKey(t.txn_date)===mk),g=groupMonth(),tot=g.reduce((a,x)=>a+x[1],0);
 $('#finding').textContent=g.length?`You spend most on ${g[0][0]} — ${Math.round(g[0][1]/tot*100)}% of this month's spending.`:'No spending logged this month yet. Chat with your bot to start.';
 $('#inTot').innerHTML=[['Balance',balance(),''],['Spent this month',sum(m,'expense'),'k-expense'],['Earned this month',sum(m,'income'),'k-income'],['Saved all-time',savedTotal(),'k-saving']].map(([l,v,c])=>`<div><span class="muted">${l}</span><b class="${c}">${inr(v)}</b></div>`).join('');
 $('#catBars').innerHTML=g.length?g.map(([n,v])=>`<div class="bar"><span>${esc(n)}</span><div class="track"><div class="fill" style="width:${v/g[0][1]*100}%"></div></div><span>${inr(v)}</span></div>`).join(''):'<p class="muted">Nothing yet.</p>';
 const ms=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);ms.push(today(d).slice(0,7))}
 const data=ms.map(k=>{const r=S.tx.filter(t=>monthKey(t.txn_date)===k);return [k,sum(r,'income'),sum(r,'expense'),sum(r,'saving')]}),max=Math.max(1,...data.flatMap(d=>d.slice(1)));
 $('#months').innerHTML=data.map(([k,i,e,s])=>`<div class="mo"><div class="pair"><i style="height:${i/max*100}%;background:var(--good)" title="Income ${inr(i)}"></i><i style="height:${e/max*100}%;background:var(--bad)" title="Spent ${inr(e)}"></i><i style="height:${s/max*100}%;background:#7df0ff" title="Saved ${inr(s)}"></i></div><span>${new Date(k+'-01T00:00').toLocaleString('en-IN',{month:'short'})}</span></div>`).join('');
}
function renderCats(){
 const k={expense:'spend',income:'income',saving:'savings account',person:'person'};
 $('#catList').innerHTML=S.cats.length?S.cats.map(c=>{const used=c.kind==='person'?personNet(c.name):c.kind==='saving'?accBal(c.name):S.tx.filter(t=>t.category===c.name&&t.kind===c.kind).reduce((a,t)=>a+Number(t.amount),0);return `<span class="cat">${esc(c.name)} <small>${k[c.kind]} · ${inr(used)}</small><button class="x" data-cat="${esc(c.id)}" aria-label="Remove ${esc(c.name)}">✕</button></span>`}).join(''):'<p class="muted">No categories yet.</p>';
}
$('#catList').addEventListener('click',async e=>{const id=e.target.dataset?.cat;if(!id)return;await Store.delCat(id);S.cats=S.cats.filter(c=>c.id!==id);renderCats();toast('Category removed (old entries keep their name)')});
$('#catForm').addEventListener('submit',async e=>{e.preventDefault();const n=$('#catName').value.trim();if(!n)return;if(S.cats.some(c=>c.name.toLowerCase()===n.toLowerCase()))return toast('You already have that one');S.cats.push(await Store.addCat({name:n[0].toUpperCase()+n.slice(1),kind:$('#catKind').value}));$('#catName').value='';renderCats();bot('hop','grin');botSay(`Added ${n}!`)});
function renderRewards(){
 const pr=prof(),saved=savedTotal(),goal=Number(pr.reward_goal)||0,into=goal?saved%goal:0,pct=goal?Math.min(100,Math.round(into/goal*100)):0;
 $('#ringFill').style.strokeDashoffset=314-314*pct/100;$('#ringTxt').textContent=pct+'%';
 $('#goalTitle').textContent=goal?`Next reward at ${inr((Math.floor(saved/goal)+1)*goal)}`:'Set a savings goal';
 $('#goalTxt').textContent=goal?`You've saved ${inr(saved)} in total. ${inr(goal-into)} more to your next badge.`:'Pick an amount below and I will celebrate every time you hit it.';
 const b=balance(),al=[];
 if(pr.min_balance&&b<pr.min_balance)al.push(['bad',`Balance ${inr(b)} is below your minimum of ${inr(pr.min_balance)}.`]);
 else if(pr.min_balance&&b<pr.min_balance*1.25)al.push(['warn',`Balance ${inr(b)} is getting close to your minimum of ${inr(pr.min_balance)}.`]);
 if(S.up.length&&pr.min_balance&&projected()<pr.min_balance)al.push(['warn',`After your upcoming bills and income, balance would be ${inr(projected())}, below your minimum of ${inr(pr.min_balance)}.`]);
 const g=groupMonth(),tot=g.reduce((a,x)=>a+x[1],0);if(g[0]&&tot&&g[0][1]/tot>.45)al.push(['warn',`${g[0][0]} takes ${Math.round(g[0][1]/tot*100)}% of this month's spending.`]);
 if(!al.length)al.push(['ok','All good — no alerts right now.']);
 $('#alerts').innerHTML=al.map(([c,t])=>`<div class="alert ${c}">${esc(t)}</div>`).join('');
 const list=[{t:'First entry',on:S.tx.length>0,m:'1'},{t:'10 entries logged',on:S.tx.length>=10,m:'10'},{t:'50 entries logged',on:S.tx.length>=50,m:'50'}];
 for(let i=1;i<=Math.max(3,S.rewards.length+1);i++){const ms=goal*i;if(goal)list.push({t:`Saved ${inr(ms)}`,on:saved>=ms,m:'★'.repeat(Math.min(i,3))})}
 $('#badges').innerHTML=list.map(x=>`<div class="badge ${x.on?'on':''}"><span class="medal">${esc(x.m)}</span>${esc(x.t)}<br><small class="muted">${x.on?'Unlocked':'Locked'}</small></div>`).join('');
 if(document.activeElement?.id!=='rMin')$('#rMin').value=pr.min_balance??'';if(document.activeElement?.id!=='rGoal')$('#rGoal').value=pr.reward_goal??'';
}
$('#ruleForm').addEventListener('submit',async e=>{e.preventDefault();S.profile=await Store.saveProfile({...prof(),min_balance:+$('#rMin').value||0,reward_goal:+$('#rGoal').value||0});renderAll();toast('Rules saved');bot('hop','grin')});
function renderMe(){const pr=prof();$('#pNick').value=pr.user_nickname||'';$('#pBot').value=pr.bot_name||'';$('#pOpen').value=pr.opening_balance??0}
$('#meForm').addEventListener('submit',async e=>{e.preventDefault();S.profile=await Store.saveProfile({...prof(),user_nickname:$('#pNick').value.trim()||prof().user_nickname,bot_name:$('#pBot').value.trim()||prof().bot_name,opening_balance:+$('#pOpen').value||0});renderAll();toast('Profile saved');botSay(`Call me ${prof().bot_name}!`)});
$('#redoSetup').addEventListener('click',()=>{show('chat');startOnboarding()});
$('#logout').addEventListener('click',async()=>{await Store.signOut();S={user:null,profile:null,cats:[],tx:[],rewards:[],up:[]};$('#app').hidden=true;$('#auth').hidden=false;show('chat');signup=false;setAuthMode()});

/* ---------- boot ---------- */
(async()=>{
 Store=await pickStore();
 if(!Store){$('#auth').hidden=false;setAuthMode();$('#authBtn').disabled=true;const m=$('#authMsg');m.style.color='var(--bad)';m.textContent='Could not reach the server. Check your internet connection and reload the page.';return}
 $('#modeTag').textContent=Store.mode==='cloud'?'Secure cloud accounts':'Offline mode: accounts and data stay in this browser';
 let u=null;try{u=await Store.restore()}catch{}
 if(RECOVERY&&Store===Cloud){showReset();return}
 if(u){try{await enter(u);return}catch(e){toast(e.message)}}
 $('#auth').hidden=false;setAuthMode();
})();
}
