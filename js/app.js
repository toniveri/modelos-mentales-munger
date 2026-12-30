{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const root=document.documentElement;
let lang='en',active=0;

/* The page is written in English; each element's Spanish text sits in its data-es attribute. */
const texts=$$('[data-es]').map(e=>({e,en:e.innerHTML,es:e.dataset.es}));
const attrs=$$('[data-es-label],[data-es-placeholder]').flatMap(e=>[['aria-label',e.dataset.esLabel],['placeholder',e.dataset.esPlaceholder]].filter(a=>a[1]).map(([n,es])=>({e,n,es,en:e.getAttribute(n)})));
const TITLE={es:'Modelos mentales de Munger',en:"Munger's mental models"};

/* Latticework wheel */
const D=[
 {es:'Matemáticas',en:'Mathematics',mes:'probabilidad, estadística, interés compuesto, permutaciones',men:'probability, statistics, compound interest, permutations',ic:'M-13-9H13M-6-9V12M6-9V8Q6 12 11 11'},
 {es:'Física',en:'Physics',mes:'masa crítica, impulso, palanca, equilibrio',men:'critical mass, momentum, leverage, equilibrium',ic:'M-15-2L15-8M0-5L-8 12H8ZM-13-9V-3'},
 {es:'Química',en:'Chemistry',mes:'catalizadores, autocatálisis, cambios de fase',men:'catalysts, autocatalysis, phase transitions',ic:'M-5-14H5M-3-14V-4L-12 12H12L3-4V-14M-7 4H7'},
 {es:'Biología',en:'Biology',mes:'evolución, ecosistemas, simbiosis, supervivencia',men:'evolution, ecosystems, symbiosis, survival',ic:'M-12 13C-14-6-2-14 13-13C14 4 4 12-8 8M-12 13L4-4'},
 {es:'Psicología',en:'Psychology',mes:'sesgos cognitivos, prueba social, autoridad, reciprocidad',men:'cognitive biases, social proof, authority, reciprocity',ic:'M0-14V14M-12-11V-4Q-12 5 0 5Q12 5 12-4V-11M-5 14H5'},
 {es:'Economía',en:'Economics',mes:'oferta y demanda, ventaja competitiva, coste de oportunidad',men:'supply and demand, competitive advantage, opportunity cost',ic:'M-13-13V13H13M-8-9Q-2 6 11 8M-8 8Q4 5 10-10'}];
const R=200,C=300,N=48,at=(a,r)=>[C+r*Math.cos(a),C+r*Math.sin(a)],ang=i=>i/N*2*Math.PI-Math.PI/2;
const sector=i=>Math.round(i/8)%6;
let g=`<circle class="ring" cx="${C}" cy="${C}" r="${R}" stroke-width="2"/><circle class="ring" cx="${C}" cy="${C}" r="${R+8}" stroke-width=".8"/>`;
for(const k of [13,17,21])for(let i=0;i<N;i++){const j=(i+k)%N,[a,b]=at(ang(i),R),[c,d]=at(ang(j),R);g+=`<line class="str" data-s="${sector(i)} ${sector(j)}" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}"/>`}
D.forEach((d,i)=>{const [x,y]=at(i/6*2*Math.PI-Math.PI/2,R),up=i===0||i===1||i===5;g+=`<g role="button" tabindex="0" data-d="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="disc" r="35"/><path class="ic" d="${d.ic}"/><text x="${[0,34,34,0,-34,-34][i]}" y="${up?-46:62}"></text></g>`});
$('#wheel').innerHTML=g;
const nodes=$$('#wheel g'),strs=$$('#wheel .str');
function pick(i){active=i;const d=D[i];
 nodes.forEach((n,k)=>{n.setAttribute('aria-pressed',k===i);n.setAttribute('aria-label',D[k][lang]);n.querySelector('text').textContent=D[k][lang]});
 strs.forEach(s=>s.classList.toggle('on',s.dataset.s.split(' ').includes(String(i))));
 $('#cap').innerHTML=`<b>${d[lang]}</b>: ${d['m'+lang]}`}
nodes.forEach((n,i)=>{n.addEventListener('click',()=>pick(i));n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}})});

/* Language */
function setLang(l){lang=l;root.lang=l;
 for(const t of texts)t.e.innerHTML=t[l];
 for(const a of attrs)a.e.setAttribute(a.n,a[l]);
 for(const x of ['es','en'])$('#lang-'+x).setAttribute('aria-pressed',x===l);
 document.title=TITLE[l];setMode();pick(active);search()}
for(const x of ['es','en'])$('#lang-'+x).addEventListener('click',()=>{setLang(x);store.set('mm-lang',x)});

/* Light and dark mode: the reader's own choice wins, then the host page's theme, then the system's */
const system=matchMedia('(prefers-color-scheme:dark)');
let choice=store.get('mm-theme');
function setMode(){const host=root.dataset.theme,m=choice||(host==='dark'||host==='light'?host:system.matches?'dark':'light');
 root.dataset.mode=m;
 const d=m==='dark',b=$('#theme'),t=lang==='es'?(d?'Modo claro':'Modo oscuro'):(d?'Light mode':'Dark mode');b.title=t;b.setAttribute('aria-label',t)}
$('#theme').addEventListener('click',()=>{choice=root.dataset.mode==='dark'?'light':'dark';store.set('mm-theme',choice);setMode()});
system.addEventListener('change',setMode);
const themeWatch=new MutationObserver(setMode);themeWatch.observe(root,{attributeFilter:['data-theme']});

/* Search: whole text of the current language, accents ignored */
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pool=texts.filter(t=>t.e.closest('main .section:not(#blog),.read')&&!t.e.matches('.back,button,.bar *'));
let found=[];
function heading(e){const row=e.closest('tr');if(row&&row.cells[0]!==e&&!e.matches('th'))return row.cells[0].textContent;
 if(/^H\d|TH/.test(e.tagName))return e.textContent;
 for(let n=e;n&&n!==document.body;n=n.parentElement)for(let s=n.previousElementSibling;s;s=s.previousElementSibling){const h=s.matches('h1,h2,h3,h4,h5')?s:s.querySelector('h1');if(h)return h.textContent}
 return ''}
function search(){const q=fold($('#q').value.trim()),box=$('#hits');
 if(q.length<2){box.hidden=true;return}
 const rank=e=>/^H\d/.test(e.tagName)||e.matches('td:first-child')?0:e.querySelector('strong')?1:2;
 found=pool.filter(t=>fold(t.e.textContent).includes(q)).map(t=>t.e).sort((a,b)=>rank(a)-rank(b)).slice(0,12);
 box.hidden=false;
 box.innerHTML=found.length?found.map((e,i)=>{const s=e.textContent.normalize('NFC'),p=fold(s).indexOf(q),a=Math.max(0,p-40),z=p+q.length;
  const body=(a?'…':'')+esc(s.slice(a,p))+'<mark>'+esc(s.slice(p,z))+'</mark>'+esc(s.slice(z,z+70))+(z+70<s.length?'…':'');
  return `<a href="#" data-i="${i}"><b>${esc(heading(e))}</b>${body}</a>`}).join(''):`<p>${lang==='es'?'Sin resultados. Prueba con otra palabra.':'No results. Try another word.'}</p>`}
$('#q').addEventListener('input',search);$('#q').addEventListener('focus',search);
$('#hits').addEventListener('click',ev=>{const a=ev.target.closest('a');if(!a)return;ev.preventDefault();const e=found[a.dataset.i],post=e.closest('.read');
 $('#hits').hidden=true;if(post){history.replaceState(null,'','#'+post.id);route()}
 e.scrollIntoView({block:'center'});e.animate?.([{background:'#e0b86288'},{background:'transparent'}],1800)});
document.addEventListener('click',e=>{if(!e.target.closest('.find'))$('#hits').hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#hits').hidden=true});

/* Copy the formula */
$('#copyf').addEventListener('click',async ev=>{const b=ev.currentTarget,t=texts.find(x=>x.e===b);let ok=true;
 try{await navigator.clipboard.writeText($('.formula').textContent.trim())}catch{ok=false}
 b.textContent=ok?(lang==='es'?'Copiada':'Copied'):(lang==='es'?'No se pudo copiar':'Could not copy');setTimeout(()=>b.innerHTML=t[lang],1600)});

/* Articles open in place: #post-… shows one, any other hash shows the main page */
function route(){const id=location.hash.slice(1),art=id.startsWith('post-')?document.getElementById(id):null;
 $('#home').hidden=!!art;$('#posts').hidden=!art;
 $$('.read').forEach(a=>a.hidden=a!==art);
 if(art)scrollTo({top:0,behavior:'instant'});else if(id)document.getElementById(id)?.scrollIntoView()}
addEventListener('hashchange',route);

/* Mark the section being read */
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('nav a').forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-30% 0px -65%'});
$$('main .section').forEach(s=>spy.observe(s));

setLang(store.get('mm-lang')==='es'?'es':'en');
route();

/* Install button: shown only when the browser offers installation */
let offer=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;$('#install').hidden=false});
addEventListener('appinstalled',()=>{offer=null;$('#install').hidden=true});
$('#install').addEventListener('click',async()=>{if(!offer)return;const o=offer;offer=null;$('#install').hidden=true;await o.prompt()});

/* Installed app: keeps working offline when hosted on its own site */
navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
