// Put your WhatsApp number here: country code + number, digits only, e.g. 91XXXXXXXXXX
const WHATSAPP='';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
// menu
const nav=$('nav'),menu=$('#menu');
$$('nav a').forEach((a,i)=>a.style.setProperty('--i',i));
function setMenu(o){nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
// page switch: panels cover this page, the next page starts covered and uncovers
const NAMES={index:'Home',faq:'FAQs'};
addEventListener('click',e=>{const a=e.target.closest('a[href]');
if(still||!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
const u=new URL(a.href);if(u.protocol!==location.protocol||u.host!==location.host||!u.pathname.endsWith('.html')||u.pathname===location.pathname)return;
e.preventDefault();if(root.classList.contains('leaving'))return;setMenu(false);
const key=u.pathname.split('/').pop().replace('.html',''),name=NAMES[key]||key.replace('trainer-','');
$('.curtain b').textContent=name;try{sessionStorage.setItem('ih',name)}catch{}
root.classList.add('leaving');setTimeout(()=>location.href=a.href,760)});
addEventListener('pageshow',e=>{if(e.persisted){root.classList.remove('leaving');setMenu(false)}});
// moving tape under the first block
const first=$('.hero,.top');
if(first){const t=document.createElement('div');t.className='tape';t.setAttribute('aria-hidden','true');
const w='<span>'+'Squat ✶ Bench ✶ Deadlift ✶ Sled ✶ Rope ✶ Boxing ✶ First visit free ✶ '.repeat(2)+'</span>';
t.innerHTML=`<div>${w}${w}</div>`;first.after(t)}
// words rise out of masks
if(!still)$$('h2,.top h1').forEach(h=>{h.setAttribute('aria-label',h.textContent);h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w" aria-hidden="true"><span style="--i:${i}">${w.replace(/&/g,'&amp;')}</span></span>`).join(' ')});
// scroll progress
const prog=()=>$('header').style.setProperty('--p',scrollY/Math.max(1,root.scrollHeight-innerHeight));
addEventListener('scroll',prog,{passive:true});prog();
// reveal and count up
if(!still){
const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{const el=e.target;io.unobserve(el);
if(el.matches('.stats b')){const m=el.textContent.match(/^(\d+)(.*)$/);if(!m)return;let t0;requestAnimationFrame(function step(t){t0??=t;const k=Math.min(1,(t-t0)/1200);el.textContent=Math.round(m[1]*(1-(1-k)**3))+m[2];if(k<1)requestAnimationFrame(step)})}
else setTimeout(()=>el.classList.add('in'),i*90)}),{threshold:.15});
$$('h2,.top h1,figure,.coach,.text>div,.time li,details').forEach(el=>{el.classList.add('rv');io.observe(el)});
$$('.stats b').forEach(el=>io.observe(el));
// cards tilt towards the mouse
if(fine)$$('figure,.coach').forEach(c=>{c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateX(${-y*9}deg) rotateY(${x*9}deg)`};c.onpointerleave=()=>c.style.transform=''});
}
// headline gets heavier near the pointer
const h=$('.lift');
if(h&&!still){h.setAttribute('aria-label',h.textContent.replace(/strength/,' strength ').trim());let i=0;
[...h.childNodes].forEach(n=>{if(n.nodeType!==3)return;const f=document.createDocumentFragment();for(const ch of n.textContent){const s=document.createElement('span');s.textContent=ch;s.ariaHidden=true;s.style.setProperty('--i',i++);f.append(s)}n.replaceWith(f)});
const L=$$('.lift span');
const weigh=e=>L.forEach(s=>{const r=s.getBoundingClientRect(),d=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2);s.style.fontWeight=900-Math.min(d/400,1)*650});
$('.hero').addEventListener('pointermove',weigh);$('.hero').addEventListener('pointerleave',()=>L.forEach(s=>s.style.fontWeight=900));
h.onclick=()=>L.forEach(s=>s.getAnimations().forEach(a=>{a.cancel();a.play()}))}
// video
const v=$('video'),p=$('#pause');
if(v){p.onclick=()=>v.paused?v.play():v.pause();v.onpause=()=>p.textContent='Play video';v.onplay=()=>p.textContent='Pause video';if(still){v.removeAttribute('autoplay');v.pause();p.textContent='Play video'}}
// WhatsApp form
const f=$('#form');
if(f){f.coach.value=new URLSearchParams(location.search).get('coach')||'';
f.onsubmit=e=>{e.preventDefault();const u=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi Iron House, I am ${f.elements.name.value}. Goal: ${f.goal.value}. Coach: ${f.coach.value||'any'}. ${f.msg.value}`)}`;
window.open(u,'_blank','noopener');$('#note').innerHTML='If WhatsApp did not open, <a target="_blank" rel="noopener" href="'+u.replace(/"/g,'%22')+'">open it here</a>.'}}
