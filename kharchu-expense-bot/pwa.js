{
/* Make the hidden attribute always win over layout rules such as #auth{display:grid} */
const st=document.createElement('style');st.textContent='[hidden]{display:none!important}';document.head.appendChild(st);
const SITE='https://kharchu-expense-bot.vercel.app';
const ua=navigator.userAgent;
const ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const android=/android/i.test(ua);
const inApp=/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Snapchat|LinkedInApp|; wv\)/i.test(ua);
const iosChrome=/CriOS/i.test(ua);
const samsung=/SamsungBrowser/i.test(ua);
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
const msg=`Meet Kharchu: a cute robot that keeps your expenses, income and savings just by chatting. Open it in Chrome or Safari and tap Install app: ${SITE}`;
for(const a of document.querySelectorAll('.waBtn'))a.href='https://wa.me/?text='+encodeURIComponent(msg);
let deferred=null;
const btns=()=>document.querySelectorAll('.installBtn');
const showBtns=on=>{for(const b of btns())b.hidden=!on};
showBtns(!installed());
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;showBtns(true)});
addEventListener('appinstalled',()=>{deferred=null;showBtns(false)});
function steps(){
 if(inApp)return ['Open Kharchu in your browser first',['This page is open inside another app (like WhatsApp or Instagram), which cannot install apps.','Tap the ⋮ or ⋯ menu at the top of the screen.',ios?'Choose “Open in Safari” (or “Open in browser”).':'Choose “Open in Chrome” (or “Open in browser”).','Then tap Install app again.']];
 if(ios)return ['Add Kharchu to your iPhone',[iosChrome?'Tap the Share button in the address bar (iOS 16.4 or newer).':'Make sure this page is open in Safari, then tap the Share button (square with an arrow) at the bottom.','Scroll down and choose “Add to Home Screen”.','Tap “Add”. Kharchu appears on your home screen.']];
 if(samsung)return ['Install Kharchu',['Tap the ☰ menu at the bottom right.','Choose “Add page to” and then “Home screen”.','Tap “Add”.']];
 if(android)return ['Install Kharchu',['If you opened this from WhatsApp, first tap ⋮ and choose “Open in Chrome”.','In Chrome, tap the ⋮ menu at the top right.','Choose “Install app” or “Add to Home screen”, then tap Install.']];
 return ['Install Kharchu',['In Chrome or Edge, click the install icon at the right end of the address bar.','Or open the ⋮ menu and choose “Install Kharchu” (Chrome: Cast, save and share → Install page as app).']];
}
const dlg=document.getElementById('iosHelp');
window.kharchuCanInstall=()=>!installed();
window.kharchuInstall=async()=>{
 if(deferred){deferred.prompt();const r=await deferred.userChoice.catch(()=>({}));deferred=null;if(r.outcome==='accepted')showBtns(false);return}
 const [title,list]=steps();
 document.getElementById('ihT').textContent=title;
 document.getElementById('ihL').innerHTML='';
 for(const s of list){const li=document.createElement('li');li.textContent=s;document.getElementById('ihL').appendChild(li)}
 if(dlg)dlg.hidden=false;
};
for(const b of btns())b.addEventListener('click',()=>window.kharchuInstall());
document.getElementById('iosClose')?.addEventListener('click',()=>dlg.hidden=true);
dlg?.addEventListener('click',e=>{if(e.target===dlg)dlg.hidden=true});
}
