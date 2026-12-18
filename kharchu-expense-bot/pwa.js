{
/* Make the hidden attribute always win over layout rules such as #auth{display:grid} */
const st=document.createElement('style');st.textContent='[hidden]{display:none!important}';document.head.appendChild(st);
const SITE='https://kharchu-expense-bot-abhi-jain.vercel.app';
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
const msg=`Meet Kharchu: a cute robot that keeps your expenses, income and savings just by chatting. Open it and add it to your home screen: ${SITE}`;
for(const a of document.querySelectorAll('.waBtn'))a.href='https://wa.me/?text='+encodeURIComponent(msg);
let deferred=null;
const btns=()=>document.querySelectorAll('.installBtn');
const showBtns=on=>{for(const b of btns())b.hidden=!on};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;showBtns(true)});
addEventListener('appinstalled',()=>{deferred=null;showBtns(false)});
if(ios&&!installed)showBtns(true);
const dlg=document.getElementById('iosHelp');
for(const b of btns())b.addEventListener('click',async()=>{
 if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;showBtns(false);return}
 if(dlg){dlg.hidden=false}
});
document.getElementById('iosClose')?.addEventListener('click',()=>dlg.hidden=true);
}
