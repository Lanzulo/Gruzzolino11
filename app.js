
{
const K='budget-familiare-v1';
const APPV='2.3.0';
const pad=n=>String(n).padStart(2,'0');
const now=new Date(),TY=now.getFullYear(),TM=now.getMonth(),TD=now.getDate();
const ymd=(y,m,d)=>`${y}-${pad(m+1)}-${pad(d)}`;
const TODAY=ymd(TY,TM,TD);
const MESI=['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
const MC=MESI.map(m=>m.slice(0,3));
const EUR=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
const EUR0=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const f=v=>EUR.format(v),f0=v=>EUR0.format(v),pc=v=>Math.round(v*100)+'%';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const $=s=>document.querySelector(s);

const CATS=[['casa','Casa e affitto/mutuo','S',0],['spesa','Spesa/Alimentari','S',0],['fuori','Uscite fuori','S',0],['gpl','GPL/Benzina','S',0],['auto','Auto','S',0],['salute','Salute','S',0],['assic','Assicurazioni','S',0],['abbon','Abbonamenti','S',0],['shop','Shopping','S',0],['viaggi','Viaggi','S',0],['regali','Regali','S',0],['impr','Spese impreviste','S',0],['altroS','Altro','S',0],['stip','Stipendio','E',0],['bonus','Bonus','E',0],['rimb','Rimborso','E',0],['vend','Vendite','E',0],['altroE','Altro','E',0]].map(([id,name,t,budget])=>({id,name,t,budget}));
const THEMES=[['menta','Menta','#b8f5d0','#123726','#17915a'],['cielo','Cielo','#bfe0ff','#0f2b45','#2a74c9'],['pesca','Pesca','#ffd2b5','#44220d','#d9622a'],['lavanda','Lavanda','#ddd3ff','#251b4b','#6a52d4'],['limone','Limone','#f4e98a','#373210','#a88a00']];
const METHODS=['Carta di debito','Bonifico','Contanti','PayPal/Wallet','Altro'];

const blank=()=>({saldo:0,goal:0,cats:CATS.map(c=>({...c})),methods:[...METHODS],tx:[],goals:[],tex:'curve'});
/* ---------- Gruzzolo Pro: profilo partita IVA collegato a un profilo personale ----------
   Le funzioni usano S, META, render… definiti più sotto. */
const CARD='<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".55" stop-color="#121212"/><stop offset="1" stop-color="#050505"/></linearGradient><linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient></defs><g transform="rotate(-10 30 32)"><rect x="5" y="15" width="48" height="32" rx="6" fill="url(#pc)" stroke="#3a3a3a"/><rect x="5" y="22" width="48" height="5" fill="#000" opacity=".5"/><rect x="11" y="31" width="9" height="7" rx="1.8" fill="url(#pk)"/><path d="M11 42h14M28 42h8" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/></g><circle cx="49" cy="45" r="11" fill="url(#pk)" stroke="#000" stroke-opacity=".4"/><circle cx="49" cy="45" r="7" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="1.4"/></svg>';
const isPro=()=>S.type==='pro';
const r2=n=>Math.round(n*100)/100;
/* valori di riferimento: si cambiano nelle impostazioni */
const PSET={regime:'forf',coef:78,aliq:15,inps:'gs',gs:26.07,minimale:18555,fixArt:4460.64,fixCom:4549.70,rateArt:24,rateCom:24.48,rid35:false,acc1:50,ordPct:30,saldoTasse:0,prevImp:'',prevAccImp:0,prevInps:'',prevAccInps:0};
const proBlank=link=>({type:'pro',link,since:TODAY,tx:[],cats:[],methods:[],goals:[],set:{...PSET},ptheme:'carbonio',clients:[],invoices:[],expenses:[],payments:[],dueOv:{},pinAsked:true});
function proFix(s){for(const k of['clients','invoices','expenses','payments','goals'])if(!Array.isArray(s[k]))s[k]=[];s.set={...PSET,...(s.set||{})};if(!s.dueOv)s.dueOv={};if(!s.ptheme)s.ptheme='carbonio';if(!s.since)s.since=TODAY;return s}
const PTH={carbonio:{n:'Damasco',nl:'Diamante',acc:['#a99bff','#a99bff'],bg:['#f1f3f6','#050505'],ink:['#1a1f27','#eef0f2'],mute:['#5d6573','#a3a7ad'],line:['#dde2e9','#1f1f1f'],panel:['#ffffff','#0e0e0e'],track:['#e3e7ed','#1c1c1c']},
  oro:{n:'Oro',nl:'Oro chiaro',acc:['#e2bd62','#e2bd62'],bg:['#f6f2e9','#0b0906'],ink:['#2a2418','#f3ede0'],mute:['#6e6a62','#b3a993'],line:['#e4e0d6','#2a2418'],panel:['#fffdf8','#14100a'],track:['#ebe7de','#2a2216']},
  titanio:{n:'Titanio',nl:'Titanio chiaro',acc:['#c9d1d9','#c9d1d9'],bg:['#eef0f2','#101214'],ink:['#1d2126','#eef1f4'],mute:['#5f666e','#a2a9b1'],line:['#dde1e5','#262a2f'],panel:['#ffffff','#171a1d'],track:['#e2e6ea','#262a2f']}};
/* colori del tema a scelta: 6 pronti più quello personalizzato */
const PACC=[['Viola','#a99bff'],['Azzurro','#7cc4ff'],['Petrolio','#4fc1b0'],['Oro','#e2bd62'],['Rame','#e08a5a'],['Argento','#c9d1d9']];
const accName=c=>(PACC.find(x=>x[1]===c)||['Personalizzato'])[0];
const isDark=()=>document.documentElement.classList.contains('dk');
const ptName=k=>{const t=PTH[k]||PTH.carbonio;return isDark()?t.n:t.nl};
const pAcc=()=>S.pacc||(PTH[S.ptheme]||PTH.carbonio).acc[1];
function applyPro(st){const T=PTH[S.ptheme]||PTH.carbonio,L=(a)=>`light-dark(${a[0]},${a[1]})`,c=pAcc(),cl=`color-mix(in srgb,${c} 58%,#000)`;
  document.documentElement.dataset.pt=S.ptheme;
  st.setProperty('--tex','none');st.setProperty('--texl','none');
  for(const k of['bg','ink','mute','line','panel','track'])st.setProperty('--'+k,L(T[k]));
  st.setProperty('--mint',`light-dark(color-mix(in srgb,${c} 14%,#fff),color-mix(in srgb,${c} 16%,#000))`);
  st.setProperty('--mink',`light-dark(${T.ink[0]},${c})`);st.setProperty('--bar',`light-dark(${cl},${c})`);st.setProperty('--inc',`light-dark(${cl},${c})`);
  st.setProperty('--soft',`light-dark(color-mix(in srgb,${c} 45%,#fff),color-mix(in srgb,${c} 55%,#000))`);
  st.setProperty('--diam',diamond());st.setProperty('--dms',damasco())}
/* Damasco: venature dell'acciaio damasco, righe chiare sottili e ondulate */
let DMS='';
function damasco(){if(DMS)return DMS;const t=Array.from({length:32},(_,i)=>i%3===2?1:0).join(' ');
  return DMS=`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='420' height='380' preserveAspectRatio='xMidYMid slice'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.008 .02' numOctaves='2' seed='7'/><feComponentTransfer><feFuncR type='table' tableValues='${t}'/></feComponentTransfer><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(#f)' opacity='.085'/></svg>`)}")`}
/* Diamante: taglio a brillante, sfaccettature argento con qualche riflesso iridescente */
let DIAM='';
function diamond(){if(DIAM)return DIAM;let sd=21;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,W=360,H=340;let b='';
  for(const[cx,cy,R0]of[[90,70,230],[300,260,240]]){const n=16;for(let k=0;k<n;k++){const a1=2*Math.PI*k/n,a2=2*Math.PI*(k+1)/n,P=(r,a)=>`${(cx+r*Math.cos(a)).toFixed(1)} ${(cy+r*Math.sin(a)).toFixed(1)}`;
    for(const[r1,r2]of[[0,60],[60,140],[140,R0]]){const d=r1?`M${P(r1,a1)} L${P(r2,a1)} L${P(r2,a2)} L${P(r1,a2)} Z`:`M${cx} ${cy} L${P(r2,a1)} L${P(r2,a2)} Z`,v=R();
      const col=v<.07?['%23ffd9f0','%23d9f4ff','%23fff3c9','%23dcffe9'][Math.floor(R()*4)]:v<.55?'%23ffffff':'%2390a0b4',op=col==='%2390a0b4'?.03+R()*.06:.05+R()*.17;
      b+=`<path d='${d}' fill='${col}' fill-opacity='${op.toFixed(3)}' stroke='%23ffffff' stroke-opacity='.35' stroke-width='.5'/>`}}}
  for(let i=0;i<14;i++)b+=`<circle cx='${(R()*W).toFixed(0)}' cy='${(R()*H).toFixed(0)}' r='${(.6+R()*.8).toFixed(1)}' fill='white' fill-opacity='.9'/>`;
  return DIAM=`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}' preserveAspectRatio='xMidYMid slice'>${b}</svg>")`}

/* ---------- profilo personale collegato ---------- */
const plink=(s=S)=>META.list.find(p=>p.id===s.link&&p.type!=='pro');
function withLinked(fn){const p=plink();if(!p)return false;const s=loadS(p.id);fn(s);try{localStorage.setItem(pkey(p.id),JSON.stringify(s));return true}catch(e){toast('Memoria del telefono piena',null);return false}}
function ensureCat(s,id,name,t){if(!s.cats.some(c=>c.id===id))s.cats.push({id,name,t,budget:0})}

/* ---------- calcoli ---------- */
const dsh=d=>new Date(d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short'});
const dlg=d=>new Date(d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
const addD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return ymd(x.getFullYear(),x.getMonth(),x.getDate())};
const PCF=s=>s.inps==='art'?{fix:+s.fixArt,rate:+s.rateArt}:{fix:+s.fixCom,rate:+s.rateCom};
/* divide un incasso in imposta, contributi e netto */
function pSplit(amt,d,excl){const s=S.set;
  if(s.regime==='ord'){const imp=r2(amt*s.ordPct/100);return{imp,inps:0,inpsV:0,net:r2(amt-imp)}}
  const red=amt*s.coef/100;let v=0,fx=0;
  if(s.inps==='gs')v=red*s.gs/100;
  else{const y=d.slice(0,4),prev=S.invoices.filter(i=>i.paidOn&&i.paidOn.slice(0,4)===y&&i.id!==excl&&i.paidOn<=d).reduce((t,i)=>t+i.amount*s.coef/100,0),m=+s.minimale||1,k=s.rid35?.65:1,{fix,rate}=PCF(s);
    fx=fix*k*(Math.min(prev+red,m)-Math.min(prev,m))/m;v=(Math.max(0,prev+red-m)-Math.max(0,prev-m))*rate/100*k}
  const imp=Math.max(0,red-v-fx)*s.aliq/100;
  return{imp:r2(imp),inps:r2(v+fx),inpsV:r2(v),net:r2(amt-imp-v-fx)}}
const pTaxIn=()=>S.invoices.reduce((t,i)=>t+(i.paidOn&&i.split?i.split.imp+i.split.inps:0),0);
const pBox=()=>r2((+S.set.saldoTasse||0)+pTaxIn()-S.payments.reduce((t,p)=>t+p.amt,0));
function pYear(y){const l=S.invoices.filter(i=>i.paidOn&&i.paidOn.startsWith(String(y))&&i.split);return{imp:l.reduce((t,i)=>t+i.split.imp,0),inps:l.reduce((t,i)=>t+(S.set.inps==='gs'?i.split.inps:(i.split.inpsV||0)),0)}}
/* scadenze F24 dell'anno Y: saldo dell'anno prima e acconti (metodo storico) */
function dues(Y,deep){const s=S.set,out=[],yp=Y-1;if(s.regime==='ord')return out;
  const add=(key,d,label,kind,est)=>{est=r2(Math.max(0,est));const p=S.payments.find(x=>x.key===key),ov=S.dueOv[key];if(!p&&!(est>0)&&ov==null)return;out.push({key,d,label,kind,est,amt:p?p.amt:ov!=null?ov:est,paid:p,y:Y})};
  const prevImp=yp===TY-1&&s.prevImp!==''?+s.prevImp:pYear(yp).imp,prevInps=yp===TY-1&&s.prevInps!==''?+s.prevInps:pYear(yp).inps;
  const accOf=kind=>{if(yp<TY){const l=S.payments.filter(p=>p.key&&p.key.startsWith(kind+'-acc')&&p.key.endsWith('-'+yp));return l.length?l.reduce((t,p)=>t+p.amt,0):yp===TY-1?+(kind==='imp'?s.prevAccImp:s.prevAccInps)||0:0}
    return deep?0:dues(yp,1).filter(i=>i.key.startsWith(kind+'-acc')).reduce((t,i)=>t+i.amt,0)};
  add(`imp-saldo-${yp}`,`${Y}-06-30`,`Imposta: saldo ${yp}`,'imp',prevImp-accOf('imp'));
  if(prevImp>257.52){add(`imp-acc1-${Y}`,`${Y}-06-30`,`Imposta: 1° acconto ${Y}`,'imp',prevImp*s.acc1/100);add(`imp-acc2-${Y}`,`${Y}-11-30`,`Imposta: 2° acconto ${Y}`,'imp',prevImp*(100-s.acc1)/100)}
  else if(prevImp>51.65)add(`imp-acc2-${Y}`,`${Y}-11-30`,`Imposta: acconto unico ${Y}`,'imp',prevImp);
  const nm='INPS',pct=s.inps==='gs'?'':' (a percentuale)';
  if(s.inps!=='gs'){const q=PCF(s).fix*(s.rid35?.65:1)/4;[[`${Y}-05-16`,1],[`${Y}-08-20`,2],[`${Y}-11-16`,3],[`${Y+1}-02-16`,4]].forEach(([d,n])=>add(`inps-fix${n}-${Y}`,d,`${nm}: ${n}ª rata fissa ${Y}`,'inps',q))}
  add(`inps-saldo-${yp}`,`${Y}-06-30`,`${nm}: saldo ${yp}${pct}`,'inps',prevInps-accOf('inps'));
  add(`inps-acc1-${Y}`,`${Y}-06-30`,`${nm}: 1° acconto ${Y}${pct}`,'inps',prevInps*.4);
  add(`inps-acc2-${Y}`,`${Y}-11-30`,`${nm}: 2° acconto ${Y}${pct}`,'inps',prevInps*.4);
  return out}
function pDueList(){const m=new Map();for(const i of[...dues(TY-1),...dues(TY),...dues(TY+1)])if(i.paid||i.d>=S.since)m.set(i.key,i);return[...m.values()].sort((a,b)=>a.d.localeCompare(b.d)||a.key.localeCompare(b.key))}
function nextNum(){const y=String(TY);let n=0;for(const i of S.invoices){const m=String(i.num).match(/^(\d+)\s*\/\s*(\d{4})$/);if(m&&m[2]===y)n=Math.max(n,+m[1])}return`${n+1}/${y}`}
const FREQ=[[0,'No'],[1,'Ogni mese'],[2,'Ogni 2 mesi'],[3,'Ogni 3 mesi'],[6,'Ogni 6 mesi'],[12,'Ogni anno']];
function pToIssue(){const ym=TODAY.slice(0,7);return S.clients.filter(c=>c.freq>0&&c.amount>0).map(c=>{let nx=ym;if(c.last){const y=+c.last.slice(0,4),m=+c.last.slice(5,7)-1+c.freq;nx=`${y+Math.floor(m/12)}-${pad(m%12+1)}`}return{c,ym:nx,d:`${nx}-${pad(Math.min(+c.day||1,28))}`}}).filter(o=>o.d<=TODAY)}

/* ---------- incasso: entrata nel personale + giroconto al conto tasse ---------- */
function pPay(inv,d){const sp=pSplit(inv.amount,d,inv.id),tid='u'+Date.now(),gid='r'+Date.now();inv.paidOn=d;inv.split=sp;
  const ok=withLinked(s=>{ensureCat(s,'lavoro','Lavoro (fatture)','E');s.tx.push({id:tid,d,t:'E',c:'lavoro',desc:`Fattura ${inv.num}${inv.client?' · '+inv.client:''}`,amt:inv.amount,m:'Bonifico',rec:false,nec:'N',note:'',pro:META.active});
    if(sp.imp+sp.inps>0)(s.gir=s.gir||[]).push({id:gid,d,a:r2(sp.imp+sp.inps),desc:`Tasse fattura ${inv.num}`,pro:META.active})});
  if(ok){inv.txId=tid;inv.girId=gid}save();return ok}
function pUnpay(inv){withLinked(s=>{s.tx=s.tx.filter(x=>x.id!==inv.txId);s.gir=(s.gir||[]).filter(x=>x.id!==inv.girId)});for(const k of['paidOn','split','txId','girId'])delete inv[k];save()}

/* ---------- pagine ---------- */
let pft='todo';
const PTP={panoramica:'Home',fatture:'Fatture',scadenze:'Scadenze',impostazioni:'Impostazioni'};
function vPano(){const box=pBox(),D=pDueList(),open=D.filter(i=>!i.paid),lim=addD(TODAY,366),soon=open.filter(i=>i.d<=lim),need=soon.reduce((t,i)=>t+i.amt,0),cov=need?Math.max(0,box)/need:1;
  const nx=open[0],nxl=nx?open.filter(i=>i.d===nx.d):[],y=String(TY),paid=S.invoices.filter(i=>i.paidOn&&i.paidOn.startsWith(y)),inc=paid.reduce((t,i)=>t+i.amount,0),tax=paid.reduce((t,i)=>t+(i.split?i.split.imp+i.split.inps:0),0);
  const todo=S.invoices.filter(i=>!i.paidOn),todoA=todo.reduce((t,i)=>t+i.amount,0),late=todo.filter(i=>i.due&&i.due<TODAY).length,forf=S.set.regime==='forf',iss=pToIssue();
  const welcome=S.invoices.length?'':`<section class="card welcome"><h2>Benvenuto nel profilo Pro</h2><p class="sub">Controlla il regime fiscale e i contributi, poi registra la prima fattura con il tasto +. Quando una fattura viene incassata, l'importo entra nel profilo ${esc((plink()||{}).name||'personale')} e la parte per le tasse va nel salvadanaio.</p><div class="acts" style="justify-content:flex-start"><button type="button" class="btn p" data-pnew="inv">Nuova fattura</button><button type="button" class="btn" data-pgo="regime">Regime fiscale</button></div></section>`;
  return `${welcome}<div class="grid">
  <section class="hero"><div><div class="lbl">Salvadanaio tasse</div><div class="big num" data-v="${box}">${f(box)}</div></div>
    <div><div class="meter ${cov<1?'low':''}"><i style="width:${Math.min(cov,1)*100}%"></i></div>
    <p style="margin:8px 0 0;font-size:15px">${need?`Copre il ${pc(Math.min(cov,9.99))} delle scadenze dei prossimi 12 mesi (${f0(need)})`:'Nessuna scadenza nei prossimi 12 mesi'}</p></div>
    ${nx?`<button type="button" class="pnext" data-pgo2="scadenze"><span>Prossima scadenza</span><b>${dlg(nx.d)}</b><small>${nxl.length===1?esc(nx.label):nxl.length+' versamenti'} · ${f(nxl.reduce((t,i)=>t+i.amt,0))}${nx.d<TODAY?' · scaduta':''}</small></button>`:''}
    <div class="figs"><div><span>Incassato ${y}</span><b data-v="${inc}">${f(inc)}</b></div><div><span>Da incassare</span><b data-v="${todoA}">${f(todoA)}</b></div>
    <div><span>Accantonato ${y}</span><b data-v="${tax}">${f(tax)}</b></div><div><span>Netto ${y}</span><b data-v="${inc-tax}">${f(inc-tax)}</b></div></div>
    ${late?`<p style="margin:0;font-size:15px"><b>${late} ${late===1?'fattura scaduta':'fatture scadute'}</b> da incassare</p>`:''}
  </section>
  <div class="pcol">
  ${forf?`<section class="card"><h2>Soglia del forfettario</h2><div class="meter" style="margin-top:10px"><i style="width:${Math.min(inc/85000,1)*100}%"></i></div><p class="sub" style="margin:8px 0 0"><b class="hl">${f0(inc)}</b> di 85.000 € incassati nel ${y}${inc<85000?` · mancano ${f0(85000-inc)}`:''}. Oltre 85.000 € si esce dal forfettario dall'anno dopo, oltre 100.000 € subito.</p></section>`:''}
  ${iss.length?`<section class="card"><h2>Fatture da emettere</h2>${iss.map((o,i)=>`<div class="rrow"><span class="cico"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg></span><div class="rtx"><b>${esc(o.c.name)}</b><span>${MESI[+o.ym.slice(5,7)-1].toLowerCase()} ${o.ym.slice(0,4)} · ${esc(FREQ.find(x=>x[0]===+o.c.freq)[1].toLowerCase())}</span></div><b class="ramt">${f(o.c.amount)}</b><div class="rbt"><button type="button" class="btn sm" data-isk="${i}">Salta</button><button type="button" class="btn p sm" data-iss="${i}">Emetti</button></div></div>`).join('')}</section>`:''}
  <section class="card pgoals"><div class="acts" style="margin:0 0 4px;align-items:center"><h2 style="margin:0">Obiettivi</h2><button type="button" class="btn sm" data-gnew="1">+ Nuovo</button></div>
  ${S.goals.length?S.goals.map(g=>`<button type="button" class="pgr" data-gid="${esc(g.id)}">${ring(gP(g),'ring sm')}<span><b>${esc(g.name)}</b><small>${f0(Math.max(0,gSaved(g)))} di ${f0(g.target)}${g.due?' · '+esc(gFoot(g)):''}</small></span></button>`).join(''):`<p class="sub" style="margin:4px 0 0">Attrezzatura nuova, un corso, un fondo per i mesi più magri: tienili qui.</p>`}</section>
  </div></div>`}
function invRow(i){const late=!i.paidOn&&i.due&&i.due<TODAY;
  return `<button type="button" class="tx inv${late?' late':''}" data-inv="${esc(i.id)}"><span class="dot ${i.paidOn?'e':''}"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg></span><span><span class="d" style="display:block">${esc(i.client||'Senza cliente')}</span><span class="m" style="display:block">n. ${esc(i.num)} · ${dsh(i.date)}${i.paidOn?' · incassata il '+dsh(i.paidOn):i.due?(late?' · scaduta':' · scade il '+dsh(i.due)):''}</span></span><span class="amt">${f(i.amount)}</span></button>`}
function vInv(){const l=pft==='exp'?[...S.expenses].sort((a,b)=>b.d.localeCompare(a.d)):S.invoices.filter(i=>pft==='paid'?i.paidOn:!i.paidOn).sort((a,b)=>pft==='paid'?b.paidOn.localeCompare(a.paidOn):(a.due||a.date).localeCompare(b.due||b.date));
  const tot=l.reduce((t,i)=>t+(i.amount||i.amt),0);
  return `<section class="card"><div class="tools"><div class="seg" id="pft">${[['todo','Da incassare'],['paid','Incassate'],['exp','Spese']].map(([k,n])=>`<button type="button" data-pft="${k}" class="${pft===k?'on':''}">${n}</button>`).join('')}</div>
  <div class="acts" style="margin:0">${pft==='exp'?'<button type="button" class="btn sm p" data-pnew="exp">+ Spesa</button>':'<button type="button" class="btn sm" id="pclients">Clienti</button><button type="button" class="btn sm p" data-pnew="inv">+ Fattura</button>'}</div></div>
  <p class="sub">${l.length} ${pft==='exp'?(l.length===1?'spesa':'spese'):(l.length===1?'fattura':'fatture')} · ${f(tot)}</p>
  ${l.length?`<div class="list">${pft==='exp'?l.map(e=>`<button type="button" class="tx" data-pexp="${esc(e.id)}"><span class="dot"><svg class="ic" aria-hidden="true"><use href="#i-brief"/></svg></span><span><span class="d" style="display:block">${esc(e.desc||'Spesa di lavoro')}</span><span class="m" style="display:block">${dsh(e.d)} · nel profilo ${esc((plink()||{}).name||'personale')}, categoria Lavoro</span></span><span class="amt">−${f(e.amt)}</span></button>`).join(''):l.map(invRow).join('')}</div>`
  :`<div class="empty" style="margin-top:16px">${pft==='exp'?'Nessuna spesa di lavoro. Le spese entrano anche nel profilo personale, nella categoria Lavoro.':pft==='paid'?'Nessuna fattura incassata.':'Nessuna fattura da incassare.'}</div>`}</section>`}
function dueRow(i){const d=new Date(i.d+'T12:00'),late=!i.paid&&i.d<TODAY;
  return `<button type="button" class="drow${i.paid?' paid':''}${late?' late':''}" data-due="${esc(i.key)}"><span class="dd"><b>${d.getDate()}</b><small>${MC[d.getMonth()].toLowerCase()} ${String(d.getFullYear()).slice(2)}</small></span><span class="dtx"><b>${esc(i.label)}</b><small>${i.paid?'Pagato il '+dsh(i.paid.d):late?'Scaduta':S.dueOv[i.key]!=null?'Importo inserito da te':i.y>TY?`Stima sulle fatture ${TY}`:'Stima'}</small></span><b class="damt">${f(i.amt)}</b></button>`}
function vDue(){const D=pDueList(),open=D.filter(i=>!i.paid),done=D.filter(i=>i.paid).reverse(),man=S.payments.filter(p=>!p.key).sort((a,b)=>b.d.localeCompare(a.d)),box=pBox(),need=open.reduce((t,i)=>t+i.amt,0);
  const ord=S.set.regime==='ord';
  return `<section class="card psum"><div class="row2"><span>Salvadanaio tasse</span><b class="num" data-v="${box}">${f(box)}</b></div>
  <p>${ord?'Con il regime ordinario registra qui i versamenti F24 con il tasto +.':need?`Da pagare ${f0(need)} · ${box>=need?'il salvadanaio basta':`mancano ${f0(need-box)}`}`:'Nessuna scadenza da pagare'}</p></section>
  ${ord?'':`<section class="card"><h2>Da pagare</h2>${open.length?`<div class="dlist">${open.map(dueRow).join('')}</div>`:'<p class="sub">Nessuna scadenza in arrivo.</p>'}
  <p class="sub" style="margin:12px 0 0">Importi stimati con il metodo storico. Valori di riferimento, da verificare con il commercialista: tocca una scadenza per cambiare l'importo.</p></section>
  ${done.length?`<section class="card"><h2>Pagate</h2><div class="dlist">${done.map(dueRow).join('')}</div></section>`:''}`}
  <section class="card"><div class="acts" style="margin:0 0 6px;align-items:center"><h2 style="margin:0">Altri versamenti F24</h2><button type="button" class="btn sm" data-pnew="f24">+ F24</button></div>
  ${man.length?`<div class="dlist">${man.map(p=>`<button type="button" class="drow paid" data-pay="${esc(p.id)}"><span class="dd"><b>${+p.d.slice(8)}</b><small>${MC[+p.d.slice(5,7)-1].toLowerCase()} ${p.d.slice(2,4)}</small></span><span class="dtx"><b>${esc(p.desc||'Versamento F24')}</b><small>${{imp:'Imposta',inps:'Contributi',altro:'Altro'}[p.kind]||'Altro'}</small></span><b class="damt">${f(p.amt)}</b></button>`).join('')}</div>`:'<p class="sub" style="margin:4px 0 0">Versamenti non in elenco, come ravvedimenti o bolli: escono dal salvadanaio.</p>'}</section>`}

/* ---------- impostazioni Pro ---------- */
function vSetPro(){const s=S.set,T=PTH[S.ptheme]||PTH.carbonio,md=S.mode||'auto',pers=META.list.filter(p=>p.type!=='pro'),lk=plink();
  const sx=(k,t,sm,body)=>`<details class="card sx" id="sec-${k}" data-sx="${k}" ${sxOpen.has(k)?'open':''}><summary><h2>${t}</h2><small>${sm}</small></summary><div class="sxb">${body}</div></details>`;
  const num=(k,l,st='0.01',hint='')=>`<div class="f"><label for="ps-${k}">${l}</label><input id="ps-${k}" data-ps="${k}" type="number" step="${st}" inputmode="decimal" value="${esc(s[k])}"${hint?` placeholder="${esc(hint)}"`:''}></div>`;
  const seg=(k,opts)=>`<div class="seg sm">${opts.map(([v,n])=>`<button type="button" data-psb="${k}" data-v="${v}" class="${String(s[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
  const py=pYear(TY-1);
  return `<div class="set">
  ${sx('aspetto','Aspetto',`${ptName(S.ptheme)} · ${accName(pAcc())} · ${{auto:'Auto',light:'Chiaro',dark:'Scuro'}[md]}`,`
    <div class="srow"><span>Stile</span><div class="seg sm">${Object.keys(PTH).map(k=>`<button type="button" data-pt="${k}" class="${S.ptheme===k?'on':''}">${ptName(k)}</button>`).join('')}</div></div>
    <div class="srow"><span>Colore</span><div class="sw mini">${PACC.map(([n,c])=>`<button type="button" data-pacc="${c}" class="${pAcc()===c?'on':''}" aria-label="${n}"><i style="background:${c}"></i></button>`).join('')}<label class="cpk${PACC.some(x=>x[1]===pAcc())?'':' on'}" aria-label="Colore personalizzato"><i${PACC.some(x=>x[1]===pAcc())?'':` style="background:${esc(pAcc())}"`}></i><input type="color" id="pcol" value="${esc(pAcc())}"></label></div></div>
    <div class="srow"><span>Tema</span><div class="seg sm">${[['auto','Auto'],['light','Chiaro'],['dark','Scuro']].map(([k,n])=>`<button type="button" data-md="${k}" class="${md===k?'on':''}">${n}</button>`).join('')}</div></div>
    <p class="sub" style="margin:4px 0 0">${isDark()?`Nel tema chiaro diventano ${Object.values(PTH).map(t=>t.nl).join(', ')}.`:`Nel tema scuro diventano ${Object.values(PTH).map(t=>t.n).join(', ')}.`} Il colore cambia le cifre principali, le barre e i tasti attivi.</p>`)}
  ${sx('regime','Regime fiscale',s.regime==='forf'?`Forfettario ${s.aliq}% · ${s.inps==='gs'?'gestione separata':s.inps==='art'?'artigiani':'commercianti'}`:`Ordinario · ${s.ordPct}%`,`
    <p class="sub">Valori di riferimento, da verificare con il commercialista.</p>
    <div class="srow"><span>Regime</span>${seg('regime',[['forf','Forfettario'],['ord','Ordinario']])}</div>
    ${s.regime==='ord'?`${num('ordPct','Percentuale da mettere da parte su ogni incasso (%)','1')}<p class="sub">Con l'ordinario l'app non calcola le scadenze: accantona questa percentuale e registra i versamenti F24.</p>`:`
    <div class="two">${num('coef','Coefficiente di redditività (%)','1')}<div class="f"><label>Aliquota imposta</label>${seg('aliq',[[5,'5%'],[15,'15%']])}</div></div>
    <div class="f"><label>Contributi INPS</label>${seg('inps',[['gs','Gestione separata'],['art','Artigiani'],['com','Commercianti']])}</div>
    ${s.inps==='gs'?num('gs','Aliquota gestione separata (%)'):`<div class="two">${num('minimale','Reddito minimale (€)','1')}${num(s.inps==='art'?'fixArt':'fixCom','Contributi fissi annui (€)')}</div>
    ${num(s.inps==='art'?'rateArt':'rateCom','Aliquota oltre il minimale (%)')}
    <button type="button" class="tog" data-psb="rid35" data-v="${!s.rid35}" role="switch" aria-checked="${s.rid35}"><span><b>Riduzione del 35%</b><small>Agevolazione per i forfettari che l'hanno chiesta all'INPS</small></span><i></i></button>`}
    ${num('acc1','Primo acconto dell\'imposta (%)','1')}
    <h3>Anno ${TY-1}</h3><p class="sub">Servono per il saldo e gli acconti di giugno e novembre. Vuoti = calcolati dalle fatture del ${TY-1} registrate qui.</p>
    <div class="two">${num('prevImp','Imposta dovuta (€)','0.01',f(py.imp))}${num('prevAccImp','Acconti imposta versati (€)')}</div>
    <div class="two">${num('prevInps',s.inps==='gs'?'Contributi dovuti (€)':'Contributi a percentuale (€)','0.01',f(py.inps))}${num('prevAccInps','Acconti contributi versati (€)')}</div>`}`)}
  ${sx('tasse','Conto tasse',f0(pBox()),`<p class="sub">Il salvadanaio è il conto dove metti da parte le tasse. A ogni incasso ci va la parte di imposta e contributi; ogni F24 pagato ne esce.</p>
    ${num('saldoTasse','Saldo iniziale del conto tasse (€)')}`)}
  ${sx('collegato','Profilo collegato',esc(lk?lk.name||'Personale':'Nessuno'),`<p class="sub">Le fatture incassate entrano in questo profilo come entrata (categoria Lavoro). La parte per le tasse esce dal saldo come giroconto, senza contare come spesa. Le spese di lavoro entrano nella categoria Lavoro e contano nel budget.</p>
    <div class="f"><label for="plink">Collegato a</label><select id="plink">${lk?'':'<option value="">Nessuno</option>'}${pers.map(p=>`<option value="${esc(p.id)}" ${lk&&lk.id===p.id?'selected':''}>${esc(p.name||'Personale')}</option>`).join('')}</select></div>`)}
  ${secSec()}${secBak(`<h3>Cancella</h3><p class="sub">Vale solo per il profilo ${esc(prof().name||'Pro')}. Toglie anche le entrate e i giroconti delle fatture dal profilo collegato.</p><div class="acts" style="justify-content:flex-start;margin:0"><button type="button" class="btn r" id="pwipe">Cancella fatture e versamenti</button><button type="button" class="btn r" id="preset">Azzera il profilo</button></div>`)}
  </div><p class="ver">Gruzzolo Pro · versione ${APPV}</p>`}

/* ---------- schede ---------- */
function openProAdd(){const sh=openSh(`${sheetHead('Aggiungi')}<div class="padd">
  <button type="button" data-pnew="inv"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg><span><b>Fattura</b><small>Numero, cliente, importo e scadenza</small></span></button>
  <button type="button" data-pnew="exp"><svg class="ic" aria-hidden="true"><use href="#i-brief"/></svg><span><b>Spesa di lavoro</b><small>Entra nel profilo ${esc((plink()||{}).name||'personale')}, categoria Lavoro</small></span></button>
  <button type="button" data-pnew="f24"><svg class="ic" aria-hidden="true"><use href="#i-cal"/></svg><span><b>Versamento F24</b><small>Esce dal salvadanaio delle tasse</small></span></button></div>`);
  sh.onsubmit=e=>e.preventDefault();sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();if(b.dataset.pnew)pNew(b.dataset.pnew)}}
function pNew(k){if(k==='inv')openInv();if(k==='exp')openExp();if(k==='f24')openF24()}
function splitHtml(sp){return `<div class="psplit"><div><span>Imposta</span><b>${f(sp.imp)}</b></div><div><span>Contributi</span><b>${f(sp.inps)}</b></div><div class="n"><span>Netto</span><b>${f(sp.net)}</b></div></div>`}
function openInv(inv){const ed=!!inv;inv=inv||{num:nextNum(),client:'',date:TODAY,amount:'',due:addD(TODAY,30),note:''};const pd=!!inv.paidOn;
  const sh=openSh(`${sheetHead(ed?`Fattura ${esc(inv.num)}`:'Nuova fattura')}
  ${pd?`<div class="pstat ok"><b>Incassata il ${dlg(inv.paidOn)}</b>${splitHtml(inv.split)}<small>${inv.txId&&plink()?`Entrata nel profilo ${esc(plink().name||'personale')}; ${f(inv.split.imp+inv.split.inps)} sul conto tasse.`:'Nessun profilo personale collegato.'}</small></div>`:''}
  <div class="f"><label for="ia">Importo (€)</label><input class="amtin" id="ia" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${inv.amount}" placeholder="0,00" ${pd?'disabled':''}></div>
  ${pd?'':'<div id="isp"></div>'}
  <div class="two"><div class="f"><label for="in">Numero</label><input id="in" value="${esc(inv.num)}" required></div><div class="f"><label for="ic">Cliente</label><input id="ic" list="pcl" value="${esc(inv.client)}" placeholder="Es. Studio Bianchi" autocapitalize="words"><datalist id="pcl">${S.clients.map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist></div></div>
  <div class="two"><div class="f"><label for="idt">Data</label><input id="idt" type="date" required value="${esc(inv.date)}"></div><div class="f"><label for="idu">Scadenza pagamento</label><input id="idu" type="date" value="${esc(inv.due||'')}"></div></div>
  <div class="f"><label for="ino">Note</label><textarea id="ino" rows="2">${esc(inv.note||'')}</textarea></div>
  ${ed&&!pd?`<div class="pstat"><div class="f" style="margin:0"><label for="ipd">Incassata il</label><input id="ipd" type="date" value="${TODAY}"></div><button type="button" class="btn p" id="ipay">Segna incassata</button></div>`:''}
  <div class="acts">${ed?`<button type="button" class="btn r" id="idel">Elimina</button>`:'<span></span>'}${pd?'<button type="button" class="btn" id="iunpay">Togli incasso</button>':''}<button class="btn p" type="submit">Salva</button></div>`);
  const prev=()=>{const a=parseFloat($('#ia').value),el=$('#isp');if(!el)return;el.innerHTML=a>0?`<p class="sub" style="margin:-6px 0 6px">All'incasso, stima:</p>${splitHtml(pSplit(a,($('#ipd')||$('#idt')).value||TODAY,inv.id))}`:''};prev();
  sh.oninput=prev;
  const read=()=>{const amount=pd?inv.amount:r2(parseFloat($('#ia').value));if(!(amount>0)){$('#ia').focus();return null}const num=$('#in').value.trim();if(!num){$('#in').focus();return null}
    return{num,client:$('#ic').value.trim(),date:$('#idt').value||TODAY,amount,due:$('#idu').value||'',note:$('#ino').value.trim()}};
  const touch=o=>{const c=S.clients.find(c=>c.name.toLowerCase()===o.client.toLowerCase());if(c&&c.freq>0&&(!c.last||o.date.slice(0,7)>c.last))c.last=o.date.slice(0,7)};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='ipay'){const o=read();if(!o)return;Object.assign(inv,o);const d=$('#ipd').value||TODAY,ok=pPay(inv,d);closeSheet();render();toast(ok?`Incassata: ${f(inv.split.net)} netti, ${f(inv.split.imp+inv.split.inps)} per le tasse`:'Incassata (nessun profilo personale collegato)',()=>{pUnpay(inv);render()})}
    if(b.id==='iunpay'){const d=inv.paidOn;pUnpay(inv);closeSheet();render();toast('Incasso tolto',()=>{pPay(inv,d);render()})}
    if(b.id==='idel'){const i=S.invoices.indexOf(inv),d=inv.paidOn;if(d)pUnpay(inv);S.invoices.splice(i,1);save();closeSheet();render();toast(`Fattura ${inv.num} eliminata`,()=>{S.invoices.splice(i,0,inv);if(d)pPay(inv,d);save();render()})}};
  sh.onsubmit=e=>{e.preventDefault();const o=read();if(!o)return;touch(o);if(ed)Object.assign(inv,o);else S.invoices.push({id:'i'+Date.now(),...o});save();closeSheet();if(!ed){pft='todo';if(location.hash!=='#fatture'){location.hash='#fatture';toast('Fattura salvata',null);return}}render();toast(ed?'Fattura aggiornata':'Fattura salvata',null)};
  setTimeout(()=>{if(!ed)$('#ia').focus()},60)}
function openExp(x){const ed=!!x;x=x||{d:TODAY,desc:'',amt:''};
  const sh=openSh(`${sheetHead(ed?'Spesa di lavoro':'Nuova spesa di lavoro')}
  <div class="f"><label for="ea">Importo (€)</label><input class="amtin" id="ea" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${x.amt}" placeholder="0,00"></div>
  <div class="f"><label for="ed">Descrizione</label><input id="ed" value="${esc(x.desc)}" placeholder="Es. Software, carburante, formazione"></div>
  <div class="f"><label for="edt">Data</label><input id="edt" type="date" required value="${esc(x.d)}"></div>
  <p class="sub">${plink()?`Entra anche nel profilo ${esc(plink().name||'personale')}, categoria Lavoro, e conta nel budget del mese.`:'Nessun profilo personale collegato: resta solo in questo elenco.'} Con il forfettario le spese non riducono le tasse.</p>
  <div class="acts">${ed?'<button type="button" class="btn r" id="edel">Elimina</button>':'<span></span>'}<button class="btn p" type="submit">Salva</button></div>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='edel'){const i=S.expenses.indexOf(x);let old=null;withLinked(s=>{old=s.tx.find(t=>t.id===x.txId);s.tx=s.tx.filter(t=>t.id!==x.txId)});S.expenses.splice(i,1);save();closeSheet();render();
      toast('Spesa eliminata',()=>{S.expenses.splice(i,0,x);if(old)withLinked(s=>s.tx.push(old));save();render()})}};
  sh.onsubmit=e=>{e.preventDefault();const amt=r2(parseFloat($('#ea').value));if(!(amt>0)){$('#ea').focus();return}const d=$('#edt').value||TODAY,desc=$('#ed').value.trim();
    const tx={id:ed&&x.txId?x.txId:'u'+Date.now(),d,t:'S',c:'lavoroS',desc:desc||'Spesa di lavoro',amt,m:'Carta di debito',rec:false,nec:'N',note:'',pro:META.active};
    const ok=withLinked(s=>{ensureCat(s,'lavoroS','Lavoro','S');const i=s.tx.findIndex(t=>t.id===tx.id);if(i>=0)s.tx[i]={...s.tx[i],...tx};else s.tx.push(tx)});
    Object.assign(x,{d,desc,amt,txId:ok?tx.id:x.txId});if(!ed){x.id='e'+Date.now();S.expenses.push(x)}save();closeSheet();pft='exp';if(location.hash!=='#fatture')location.hash='#fatture';else render();toast(ed?'Spesa aggiornata':'Spesa salvata',null)};
  setTimeout(()=>{if(!ed)$('#ea').focus()},60)}
function openF24(){let kind='imp';
  const sh=openSh(`${sheetHead('Versamento F24')}
  <div class="f"><label for="fa2">Importo (€)</label><input class="amtin" id="fa2" type="number" inputmode="decimal" step="0.01" min="0.01" required placeholder="0,00"></div>
  <div class="f"><label>Tipo</label><div class="seg" id="fk"><button type="button" data-k="imp" class="on">Imposta</button><button type="button" data-k="inps">Contributi</button><button type="button" data-k="altro">Altro</button></div></div>
  <div class="two"><div class="f"><label for="fd2">Descrizione</label><input id="fd2" placeholder="Es. Ravvedimento"></div><div class="f"><label for="fdt2">Data</label><input id="fdt2" type="date" value="${TODAY}"></div></div>
  <p class="sub">Per le scadenze in elenco usa “Segna pagata” nella pagina Scadenze: qui vanno gli altri versamenti.</p>
  <div class="acts"><span></span><button class="btn p" type="submit">Salva</button></div>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();if(b.dataset.k){kind=b.dataset.k;sh.querySelectorAll('#fk button').forEach(z=>z.classList.toggle('on',z===b))}};
  sh.onsubmit=e=>{e.preventDefault();const amt=r2(parseFloat($('#fa2').value));if(!(amt>0)){$('#fa2').focus();return}const p={id:'f'+Date.now(),key:null,d:$('#fdt2').value||TODAY,amt,kind,desc:$('#fd2').value.trim()};
    S.payments.push(p);save();closeSheet();if(location.hash!=='#scadenze')location.hash='#scadenze';else render();toast('Versamento salvato',()=>{S.payments=S.payments.filter(z=>z!==p);save();render()})};
  setTimeout(()=>$('#fa2').focus(),60)}
function openPay(p){const sh=openSh(`${sheetHead(esc(p.desc||'Versamento F24'))}<p class="sub">${dlg(p.d)} · ${{imp:'Imposta',inps:'Contributi',altro:'Altro'}[p.kind]||'Altro'}</p><p class="num" style="font-size:32px;font-weight:700;margin:6px 0 12px">${f(p.amt)}</p>
  <div class="acts"><button type="button" class="btn r" id="pydel">Elimina</button><button type="button" class="btn" id="close2">Chiudi</button></div>`);
  sh.onsubmit=e=>e.preventDefault();sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close'||b.id==='close2')return closeSheet();
    if(b.id==='pydel'){const i=S.payments.indexOf(p);S.payments.splice(i,1);save();closeSheet();render();toast('Versamento eliminato',()=>{S.payments.splice(i,0,p);save();render()})}}}
function openDue(key){const it=pDueList().find(i=>i.key===key);if(!it)return;
  const sh=openSh(`${sheetHead('Scadenza')}<p style="margin:0 0 2px;font-weight:600">${esc(it.label)}</p><p class="sub" style="margin:0 0 12px">${dlg(it.d)}${it.paid?` · pagata il ${dlg(it.paid.d)}`:''}</p>
  ${it.paid?`<p class="num" style="font-size:32px;font-weight:700;margin:0 0 12px">${f(it.amt)}</p><div class="acts"><span></span><button type="button" class="btn" id="dunpay">Togli il pagamento</button></div>`:`
  <div class="f"><label for="dam">Importo (€)</label><input class="amtin" id="dam" type="number" inputmode="decimal" step="0.01" min="0" value="${it.amt}"></div>
  <p class="sub" style="margin:-4px 0 10px">Stima dell'app: ${f(it.est)}. Se il commercialista ti ha dato un importo diverso, scrivilo qui.</p>
  <div class="two"><div class="f"><label for="dpd">Pagata il</label><input id="dpd" type="date" value="${TODAY}"></div><div class="f" style="align-self:end"><button type="button" class="btn p" id="dpay" style="width:100%">Segna pagata</button></div></div>
  <div class="acts">${S.dueOv[key]!=null?'<button type="button" class="btn" id="drst">Usa la stima</button>':'<span></span>'}<button class="btn" type="submit">Salva importo</button></div>`}`);
  const amt=()=>{const v=parseFloat($('#dam').value);return v>=0?r2(v):null};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='dpay'){const a=amt();if(a==null){$('#dam').focus();return}if(Math.abs(a-it.est)>.005)S.dueOv[key]=a;const p={id:'f'+Date.now(),key,d:$('#dpd').value||TODAY,amt:a,kind:it.kind,desc:it.label};S.payments.push(p);save();closeSheet();render();toast(`Pagata: ${f(a)} dal salvadanaio`,()=>{S.payments=S.payments.filter(z=>z!==p);save();render()})}
    if(b.id==='dunpay'){const p=it.paid;S.payments=S.payments.filter(z=>z!==p);save();closeSheet();render();toast('Pagamento tolto',()=>{S.payments.push(p);save();render()})}
    if(b.id==='drst'){delete S.dueOv[key];save();closeSheet();render()}};
  sh.onsubmit=e=>{e.preventDefault();const a=amt();if(a==null){$('#dam').focus();return}if(Math.abs(a-it.est)>.005)S.dueOv[key]=a;else delete S.dueOv[key];save();closeSheet();render();toast('Importo salvato',null)}}
function openClients(){const sh=openSh(`${sheetHead('Clienti')}<p class="sub" style="margin:-6px 0 12px">Per un cliente ricorrente l'app ti ricorda quando emettere la fattura.</p>
  <div class="plist">${S.clients.map(c=>`<button type="button" class="pcli" data-cli="${esc(c.id)}"><span><b>${esc(c.name)}</b><small>${c.freq>0&&c.amount>0?`${esc(FREQ.find(x=>x[0]===+c.freq)[1])} · ${f(c.amount)} · giorno ${c.day||1}`:'Non ricorrente'}</small></span><svg class="ic" aria-hidden="true"><use href="#i-pen"/></svg></button>`).join('')}
  <button type="button" class="pnew" id="cnew"><svg class="ic" aria-hidden="true"><use href="#i-plus"/></svg>Nuovo cliente</button></div>`);
  sh.onsubmit=e=>e.preventDefault();sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();if(b.id==='cnew')openClient();if(b.dataset.cli)openClient(S.clients.find(c=>c.id===b.dataset.cli))}}
function openClient(c){const ed=!!c;c=c||{name:'',freq:0,amount:'',day:1};let fq=+c.freq||0;
  const sh=openSh(`${sheetHead(ed?'Modifica cliente':'Nuovo cliente')}
  <div class="f"><label for="cn">Nome</label><input id="cn" value="${esc(c.name)}" required autocapitalize="words" placeholder="Es. Studio Bianchi"></div>
  <div class="f"><label>Fattura ricorrente</label><div class="chips" id="cf">${FREQ.map(([v,n])=>`<button type="button" data-fq="${v}" class="${fq===v?'on':''}">${n}</button>`).join('')}</div></div>
  <div class="two" id="cfx"${fq?'':' hidden'}><div class="f"><label for="cam">Importo (€)</label><input id="cam" type="number" inputmode="decimal" step="0.01" min="0" value="${c.amount}"></div><div class="f"><label for="cdy">Giorno del mese</label><input id="cdy" type="number" inputmode="numeric" min="1" max="28" value="${c.day||1}"></div></div>
  <div class="acts">${ed?'<button type="button" class="btn r" id="cdel">Elimina</button>':'<span></span>'}<button class="btn p" type="submit">Salva</button></div>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return openClients();
    if(b.dataset.fq!=null){fq=+b.dataset.fq;sh.querySelectorAll('#cf button').forEach(z=>z.classList.toggle('on',z===b));$('#cfx').hidden=!fq}
    if(b.id==='cdel'){S.clients.splice(S.clients.indexOf(c),1);save();render();openClients()}};
  sh.onsubmit=e=>{e.preventDefault();const name=$('#cn').value.trim();if(!name){$('#cn').focus();return}
    Object.assign(c,{name,freq:fq,amount:fq?r2(parseFloat($('#cam').value)||0):0,day:Math.max(1,Math.min(28,parseInt($('#cdy').value)||1))});
    if(!ed){c.id='c'+Date.now();c.last=null;S.clients.push(c)}save();render();openClients()};
  setTimeout(()=>{if(!ed)$('#cn').focus()},60)}
function openNewProf(){const pers=META.list.filter(p=>p.type!=='pro'),def=pers.find(p=>p.id===META.active)||pers[0];let t='personal';
  const sh=openSh(`${sheetHead('Nuovo profilo')}<div class="padd">
  <button type="button" data-nt="personal" class="on">${logo()}<span><b>Personale</b><small>Entrate, spese, budget e obiettivi</small></span></button>
  <button type="button" data-nt="pro">${CARD}<span><b>Pro · partita IVA</b><small>Fatture, tasse e scadenze F24, collegato a un profilo personale</small></span></button></div>
  <div class="f" id="nlw" hidden style="margin-top:14px"><label for="nlink">Collegato al profilo</label><select id="nlink">${pers.map(p=>`<option value="${esc(p.id)}" ${p===def?'selected':''}>${esc(p.name||'Personale')}</option>`).join('')}</select>
  <p class="sub" style="margin:6px 0 0">Le fatture incassate entrano lì come entrata; la parte per le tasse va sul conto tasse.</p></div>
  <div class="acts"><span></span><button class="btn p" type="submit">Continua</button></div>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return openProfiles();if(b.dataset.nt){t=b.dataset.nt;sh.querySelectorAll('[data-nt]').forEach(z=>z.classList.toggle('on',z===b));$('#nlw').hidden=t!=='pro'}};
  sh.onsubmit=e=>{e.preventDefault();const id='p'+Date.now().toString(36);let n,m={id,name:'',photo:'',title:''};
    if(t==='pro'){const link=$('#nlink').value;n=proBlank(link);n.mode=S.mode;Object.assign(m,{type:'pro',link})}else{n=blank();n.theme=isPro()?undefined:S.theme;n.mode=S.mode;n.pinAsked=true}
    try{localStorage.setItem(pkey(id),JSON.stringify(n))}catch(e){toast('Memoria del telefono piena',null);return}
    META.list.push(m);saveMeta();openProfEdit(id,true)}}
function proWipe(full){const lk=plink(),raw=lk?localStorage.getItem(pkey(lk.id)):null,old=JSON.stringify(S),me=META.active;
  withLinked(s=>{s.tx=s.tx.filter(x=>x.pro!==me);s.gir=(s.gir||[]).filter(x=>x.pro!==me)});
  if(full){const b=proBlank(S.link);b.ptheme=S.ptheme;b.mode=S.mode;S=b}else{S.invoices=[];S.expenses=[];S.payments=[];S.dueOv={}}
  save();render();toast(full?'Profilo azzerato':'Fatture e versamenti cancellati',()=>{S=JSON.parse(old);try{if(raw!=null)localStorage.setItem(pkey(lk.id),raw)}catch(_){}save();render()})}
/* clic nelle pagine Pro; true = gestito */
function proClick(e){const b=e.target.closest('button');if(!b)return false;const d=b.dataset;
  if(d.inv){openInv(S.invoices.find(i=>i.id===d.inv));return true}
  if(d.pexp){openExp(S.expenses.find(i=>i.id===d.pexp));return true}
  if(d.due){openDue(d.due);return true}
  if(d.pay){openPay(S.payments.find(p=>p.id===d.pay));return true}
  if(d.pnew){pNew(d.pnew);return true}
  if(d.pft){pft=d.pft;render();return true}
  if(b.id==='pclients'){openClients();return true}
  if(d.pgo2){location.hash='#'+d.pgo2;return true}
  if(d.pgo){goSec=d.pgo;location.hash='#impostazioni';return true}
  if(d.iss||d.isk){const o=pToIssue()[+(d.iss||d.isk)];if(!o)return true;const pl=o.c.last;o.c.last=o.ym;
    if(d.isk){save();render();toast('Saltata',()=>{o.c.last=pl;save();render()});return true}
    const inv={id:'i'+Date.now(),num:nextNum(),client:o.c.name,date:TODAY,amount:o.c.amount,due:addD(TODAY,30),note:''};S.invoices.push(inv);save();render();toast(`Fattura ${inv.num} emessa`,()=>{S.invoices=S.invoices.filter(z=>z!==inv);o.c.last=pl;save();render()});return true}
  if(d.pt){S.ptheme=d.pt;S.pacc=null;applyTheme();save();render();return true}
  if(d.pacc){S.pacc=d.pacc;applyTheme();save();render();return true}
  if(d.psb){const k=d.psb;let v=d.v;if(k==='aliq')v=+v;if(k==='rid35')v=v==='true';S.set[k]=v;save();render();return true}
  if(b.id==='pwipe'){proWipe(false);return true}
  if(b.id==='preset'){proWipe(true);return true}
  return false}
function proChange(el){if(el.id==='pcol'){S.pacc=el.value;applyTheme();save();render();return true}
  if(el.dataset.ps){const k=el.dataset.ps,v=el.value.trim();S.set[k]=(k==='prevImp'||k==='prevInps')&&v===''?'':Math.max(0,parseFloat(v)||0);save();render();return true}
  if(el.id==='plink'){S.link=el.value;const m=prof();m.link=el.value;saveMeta();save();render();toast(`Collegato a ${(plink()||{}).name||'Personale'}`,null);return true}
  return false}
/* profili: elenco in PM, dati di ogni profilo nella sua chiave (il primo resta in K) */
const PM='gruzzolo-profili';
let META;try{META=JSON.parse(localStorage.getItem(PM))}catch(e){}
if(!META||!Array.isArray(META.list)||!META.list.length)META={active:'p1',list:[{id:'p1',name:'',photo:'',title:''}]};
if(!META.list.some(p=>p.id===META.active))META.active=META.list[0].id;
const pkey=id=>id==='p1'?K:'gruzzolo-p-'+id;
const prof=()=>META.list.find(p=>p.id===META.active);
const saveMeta=()=>{try{localStorage.setItem(PM,JSON.stringify(META));return true}catch(e){toast('Memoria del telefono piena: usa foto più piccole o meno foto',null);return false}};
function loadS(id){let s;try{s=JSON.parse(localStorage.getItem(pkey(id)))}catch(e){}if(!s||!Array.isArray(s.tx)||s.sample)s=blank();if(!Array.isArray(s.goals))s.goals=[];if(!s.tex)s.tex='curve';if(s.type==='pro')proFix(s);return s}
let S=loadS(META.active);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const mixHex=(a,b,w)=>{const A=hx(a),B=hx(b);return toHex(A.map((v,i)=>v*w+B[i]*(1-w)))};
/* tema personale: uno dei 5 colori o un colore scelto con la ruota */
function themeT(){if(S.theme==='custom'&&/^#[0-9a-f]{6}$/i.test(S.tcol||''))return['custom','Personalizzato',mixHex(S.tcol,'#ffffff',.38),mixHex(S.tcol,'#000000',.24),mixHex(S.tcol,'#000000',.62)];return THEMES.find(x=>x[0]===S.theme)||THEMES[0]}
function applyTheme(){const t=themeT(),r=document.documentElement,st=r.style;r.classList.toggle('pro',isPro());if(isPro())return applyPro(st);delete r.dataset.pt;for(const k of['--bg','--ink','--mute','--line','--panel','--track','--diam','--dms'])st.removeProperty(k);st.setProperty('--tex',S.tex==='none'?'none':texture(S.tex,t[2],1));st.setProperty('--texl',S.tex==='none'?'none':texture(S.tex,t[4],0));st.setProperty('--mint',`light-dark(${t[2]},${t[3]})`);st.setProperty('--mink',`light-dark(#0b0c0b,${t[2]})`);st.setProperty('--bar',`light-dark(${t[4]},${t[2]})`);st.setProperty('--soft',`light-dark(color-mix(in srgb,${t[4]} 40%,${t[2]}),${t[4]})`);st.setProperty('--inc',`light-dark(${t[2]},${t[4]})`)}
const DQ=matchMedia('(prefers-color-scheme: dark)');
function applyMode(){const m=S.mode||'auto',r=document.documentElement,dk=m==='dark'||(m==='auto'&&DQ.matches);r.dataset.mode=m;r.classList.toggle('dk',dk);r.classList.toggle('lt',!dk)}
DQ.addEventListener&&DQ.addEventListener('change',()=>{applyMode();if(view==='impostazioni')render()});

/* texture del tema personale: curve di livello o mosaico, generate qui (niente immagini esterne) */
const TXC={};
function texture(kind,col,ink){const k=kind+col+ink,G=ink?'1':'0',GA=ink?'.55 -.12':'.75 -.16',GB=ink?'.6 -.14':'.8 -.18',OP=ink?'.36':'.6',SO=ink?'.035':'.07';if(TXC[k])return TXC[k];const W=360,H=340;let body='';
  let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  if(kind==='mosaico'){const c=34;for(let j=0;j<H;j+=c)for(let i=0;i<W;i+=c){const cx=i+c/2,cy=j+c/2,fade=Math.max(0,1-i/W*1.15);
      for(const[a,b]of[[[i,j],[i+c,j]],[[i+c,j],[i+c,j+c]],[[i+c,j+c],[i,j+c]],[[i,j+c],[i,j]]]){const o=(.02+rand()*.12)*fade;if(o>.004)body+=`<path d='M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${cx} ${cy}Z' fill-opacity='${o.toFixed(3)}'/>`}}
    body=`<defs><filter id='g' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${G}  0 0 0 0 ${G}  0 0 0 0 ${G}  0 0 0 ${GA}'/></filter><mask id='m'><g fill='white'>${body.replace(/fill-opacity='([\d.]+)'/g,(m,o)=>`fill-opacity='${Math.min(1,o*7).toFixed(2)}'`)}</g></mask></defs><rect width='100%' height='100%' filter='url(#g)' mask='url(#m)' opacity='.55'/><g fill='${col}' opacity='.45'>${body}</g>`}
  else{const WV=[[.9,.021,-.012,1.3],[.7,-.018,.026,4.1],[.5,.03,.017,2.2],[.6,-.009,-.028,5.4],[.45,.025,-.03,.7],[.8,.012,.02,3.3],[.4,-.027,.008,1.9]];
    const s=4,nx=W/s+1,ny=Math.ceil(H/s)+1,F=[];let lo=1e9,hi=-1e9;
    for(let j=0;j<ny;j++){F[j]=[];for(let i=0;i<nx;i++){const X=i*s,Y=j*s;let v=0;for(const[a,fx,fy,ph]of WV)v+=a*Math.sin(fx*X+fy*Y+ph);F[j][i]=v;lo=Math.min(lo,v);hi=Math.max(hi,v)}}
    for(let li=1;li<12;li++){const lv=lo+(hi-lo)*li/12,segs=[];
      for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[F[j][i],F[j][i+1],F[j+1][i+1],F[j+1][i]],p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],pts=[];
        for(let e=0;e<4;e++){const a=v[e],b=v[(e+1)%4];if((a<lv)!==(b<lv)){const t=(lv-a)/(b-a),A=p[e],B=p[(e+1)%4];pts.push([(A[0]+t*(B[0]-A[0]))*s,(A[1]+t*(B[1]-A[1]))*s])}}
        if(pts.length===2)segs.push(pts);else if(pts.length===4)segs.push(pts.slice(0,2),pts.slice(2))}
      const key=q=>q[0].toFixed(1)+','+q[1].toFixed(1),adj=new Map();segs.forEach((sg,n)=>{for(const q of sg){const kk=key(q);if(!adj.has(kk))adj.set(kk,[]);adj.get(kk).push(n)}});
      const used=new Set(),dash=li%3===2?` stroke-dasharray='2 2.5'`:'';
      for(let n=0;n<segs.length;n++){if(used.has(n))continue;used.add(n);const line=[...segs[n]];
        for(const end of[1,0])for(;;){const q=key(end?line[line.length-1]:line[0]),nx2=(adj.get(q)||[]).find(m=>!used.has(m));if(nx2==null)break;used.add(nx2);const[a,b]=segs[nx2],o=key(a)===q?b:a;end?line.push(o):line.unshift(o)}
        if(line.length>3)body+=`<polyline points='${line.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}'/>`}}
    body=`<defs><filter id='b' x='-10%' y='-10%' width='120%' height='120%'><feGaussianBlur stdDeviation='5'/></filter><filter id='g' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${G}  0 0 0 0 ${G}  0 0 0 0 ${G}  0 0 0 ${GB}'/></filter><mask id='m'><g fill='none' stroke='white' stroke-width='9' filter='url(#b)'>${body}</g></mask></defs><rect width='100%' height='100%' filter='url(#g)' mask='url(#m)' opacity='${OP}'/><g fill='none' stroke='${col}' stroke-opacity='${SO}' stroke-width='14' filter='url(#b)'>${body}</g>`}
  return TXC[k]=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}' preserveAspectRatio='xMidYMid slice'>${body}</svg>`)}")`}
applyTheme();applyMode();

/* logo: sacchetto di monete, colori dal tema */
let lgN=0;
function logo(){const u='lg'+(lgN++);const D='var(--bar)';
  const C=[[19,29],[45,29],[25,24],[39,24],[32,21.5],[32,27],[26,30.5],[38,30.5]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.6" fill="url(#${u}c)" stroke="#b9800c" stroke-width="1"/><circle cx="${x}" cy="${y}" r="3.3" fill="none" stroke="#b9800c" stroke-opacity=".7" stroke-width="1.1"/>`).join('');
  return `<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--soft)"/><stop offset="1" style="stop-color:var(--bar)"/></linearGradient><linearGradient id="${u}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e5a417"/></linearGradient></defs>
  <path d="M14 29 C18 22 26 17 28.5 13.5 H35.5 C38 17 46 22 50 29 Z" style="fill:${D}" fill-opacity=".85"/>
  <path d="M25 2.5 C28.5 6 35.5 6 39 2.5 C40.5 7 38.5 10.5 36 12.5 H28 C25.5 10.5 23.5 7 25 2.5 Z" fill="url(#${u}s)"/>
  <rect x="26.5" y="11" width="11" height="4.2" rx="2.1" style="fill:${D}"/>${C}
  <path d="M10 30 Q32 40 54 30 C61 40 61.5 53 55 58.5 C48 63.5 16 63.5 9 58.5 C2.5 53 3 40 10 30 Z" fill="url(#${u}s)"/>
  <path d="M10 30 Q32 40 54 30" fill="none" style="stroke:${D}" stroke-opacity=".3" stroke-width="1.4"/>
  <path d="M15 42 C14 48 15.5 53 18.5 57" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M34 42 C36 48 35 54 32 59" fill="none" style="stroke:${D}" stroke-opacity=".18" stroke-width="1.6" stroke-linecap="round"/></svg>`}
document.querySelectorAll('[data-logo]').forEach(e=>e.innerHTML=logo());
const save=()=>{try{localStorage.setItem(pkey(META.active),JSON.stringify(S))}catch(e){toast('Memoria del telefono piena: togli qualche foto dagli obiettivi',null)}};

const PK='budget-familiare-pin';let locked=false;const accOpen={S:true,E:false};
const sxOpen=new Set(['aspetto']);let cy=TY,cm=TM,view='home',hm='mese',q='',ft='all',undoFn=null,tTimer,goSec=null,gAnim=null;
const cat=id=>S.cats.find(c=>c.id===id)||{name:'Senza categoria',t:'S',budget:0};
const ofMonth=(y,m)=>S.tx.filter(x=>x.d.startsWith(`${y}-${pad(m+1)}`));
const sum=(a,t)=>a.reduce((s,x)=>s+(x.t===t?x.amt:0),0);
const budS=()=>S.cats.filter(c=>c.t==='S').reduce((s,c)=>s+(+c.budget||0),0);
const budE=()=>S.cats.filter(c=>c.t==='E').reduce((s,c)=>s+(+c.budget||0),0);
/* obiettivi: "conto" = giroconto su un conto a parte (abbassa il saldo), "riserva" = soldi accantonati (abbassano solo "puoi ancora spendere") */
const gMoves=mode=>S.goals.filter(g=>g.mode===mode).flatMap(g=>g.moves.filter(x=>!x.init));
const gSaved=g=>g.moves.reduce((s,x)=>s+x.a,0);
const gP=g=>g.target>0?Math.max(0,gSaved(g))/g.target:0;
/* escono dal saldo senza essere spese: versamenti sui conti degli obiettivi e giroconti al conto tasse del profilo Pro */
const outMoves=()=>[...gMoves('conto'),...(S.gir||[])];
const startBal=(y,m)=>{const k=`${y}-${pad(m+1)}-01`;return S.saldo+S.tx.reduce((s,x)=>x.d<k?s+(x.t==='E'?x.amt:-x.amt):s,0)-outMoves().reduce((s,x)=>x.d<k?s+x.a:s,0)};
function month(y,m){const l=ofMonth(y,m),inc=sum(l,'E'),exp=sum(l,'S'),st=startBal(y,m),pre=`${y}-${pad(m+1)}`,gl=outMoves().filter(x=>x.d.startsWith(pre)),gir=gl.reduce((s,x)=>s+x.a,0),res=gMoves('riserva').reduce((s,x)=>x.d.startsWith(pre)?s+x.a:s,0);return{l,inc,exp,st,gl,gir,res,end:st+inc-exp-gir,sav:inc-exp,bud:budS()}}
const ICO={casa:'home',spesa:'cart',fuori:'cup',gpl:'fuel',auto:'car',salute:'heart',assic:'shield',abbon:'repeat',shop:'bag',viaggi:'plane',regali:'gift',impr:'bolt',altroS:'dots',stip:'brief',lavoro:'brief',lavoroS:'brief',bonus:'star',rimb:'undo',vend:'tag',altroE:'dots'};
const GUESS=[[/casa|affitt|mutuo|condomin/,'home'],[/spesa|aliment|supermerc|esselunga|coop|conad|carrefour|lidl|eurospin|penny|aldi|despar|iper|famila|crai|tigre|todis|bennet|naturasi|pam\b|^md$/,'cart'],[/ristor|^bar|pizz|uscit|caff|mcdonald|burger|kfc|sushi|trattor|osteria|pub\b|gelat|deliveroo|glovo|justeat/,'cup'],[/benzin|gpl|carbur|diesel|^eni|enilive|q8|tamoil|esso|agip|^ip$|shell|api\b|metano/,'fuel'],[/auto|moto|bollo|parchegg|telepass|autostrad|officin|gommist/,'car'],[/salut|medic|farmac|dentist|ottic/,'heart'],[/assicur/,'shield'],[/abbonam|netflix|spotify|palestr|disney|prime|apple\.com|icloud|dazn|now\s?tv/,'repeat'],[/shop|vestit|scarpe|amazon|zara|h&m|decathlon|ikea|zalando|mediaworld|unieuro|primark|ovs/,'bag'],[/viagg|vacanz|hotel|volo|ryanair|easyjet|ita\s?airways|trenitalia|italo|booking|airbnb/,'plane'],[/regal/,'gift'],[/bollett|luce|gas|energia|impreviste/,'bolt'],[/stipend|lavoro|pension/,'brief'],[/bonus|premio|tredicesim/,'star'],[/rimbors/,'undo'],[/vendit/,'tag']];
const icoName=c=>ICO[c.id]||(GUESS.find(([re])=>re.test((c.name||'').toLowerCase()))||[0,'tag'])[1];
const ico=(c,cls='')=>`<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${icoName(c)}"/></svg>`;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg,fn){$('#tmsg').textContent=msg;undoFn=fn;$('#undo').style.display=fn?'':'none';$('#toast').classList.add('show');clearTimeout(tTimer);tTimer=setTimeout(()=>$('#toast').classList.remove('show'),5000)}

let chart=null;
function drawChart(){
  const s=$('#bal');if(!s||!chart)return;
  const W=s.clientWidth,H=s.clientHeight,L=W<520?8:12,R=W<520?76:92,T=26,B=28;
  const pts=chart.pts,n=chart.n,pr=chart.proj,vals=[...pts,chart.st].concat(pr?[pr.v]:[]),lo=Math.min(...vals),hi=Math.max(...vals),span=(hi-lo)||1;
  const X=d=>L+(d-1)/(n-1)*(W-L-R),Y=v=>T+(1-(v-lo)/span)*(H-T-B);
  chart.X=X;chart.L=L;chart.R=R;chart.W=W;
  const line=pts.map((v,i)=>`${i?'L':'M'}${X(i+1).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const area=line+`L${X(pts.length).toFixed(1)},${H-B}L${X(1)},${H-B}Z`;
  const ticks=(W<520?[1,15,n]:[1,8,15,22,n]).map(d=>`<text x="${X(d)}" y="${H-8}" text-anchor="middle">${d}</text>`).join('');
  const lv=pts[pts.length-1],ld=pts.length;
  const fc=pr?`<path class="pj" d="M${X(ld).toFixed(1)},${Y(lv).toFixed(1)}L${X(pr.d).toFixed(1)},${Y(pr.v).toFixed(1)}" fill="none" stroke="var(--bar)" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/><circle cx="${X(pr.d)}" cy="${Y(pr.v)}" r="5" fill="var(--bg)" stroke="var(--bar)" stroke-width="2.5"/><text x="${X(pr.d)+9}" y="${Y(pr.v)+4}" style="fill:var(--ink);font-weight:600">≈ ${f0(pr.v)}</text>`:'';
  const h=chart.hover;let hv='';
  if(h){const hx=X(h),hy=Y(pts[h-1]);hv=`<line x1="${hx}" x2="${hx}" y1="${T-8}" y2="${H-B}" stroke="var(--ink)" stroke-opacity=".35"/><circle cx="${hx}" cy="${hy}" r="7" fill="var(--bar)" stroke="var(--bg)" stroke-width="3"/>`}
  s.innerHTML=`<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="var(--line)"/>
  <line x1="${L}" x2="${W-R}" y1="${Y(chart.st)}" y2="${Y(chart.st)}" stroke="var(--mute)" stroke-dasharray="3 4"/>
  <text x="${L+2}" y="${Y(chart.st)-7}">inizio mese</text>
  <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--soft);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--mint);stop-opacity:.08"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--soft)"/><stop offset="1" style="stop-color:var(--bar)"/></linearGradient></defs><path class="ar" d="${area}" fill="url(#ga)"/><path class="ln" pathLength="1" d="${line}" fill="none" stroke="url(#gl)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${fc}<circle cx="${X(ld)}" cy="${Y(lv)}" r="6" fill="var(--bar)" stroke="var(--bg)" stroke-width="2"/>${ticks}${hv}`;
  const tip=$('#tip');
  if(tip){if(h){const dd=new Date(cy,cm,h).toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'});tip.innerHTML=`<span>${esc(dd)}</span><b>${esc(f(pts[h-1]))}</b>`;tip.hidden=false;const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(W-tw,X(h)-tw/2))+'px'}else tip.hidden=true}
}
const ro=new ResizeObserver(drawChart);
function chartPointer(e){const s=$('#bal');if(!s||!chart||!chart.X)return;const x=e.clientX-s.getBoundingClientRect().left;const d=Math.round((x-chart.L)/(chart.W-chart.L-chart.R)*(chart.n-1))+1;const nd=Math.max(1,Math.min(chart.pts.length,d));if(nd!==chart.hover){chart.hover=nd;drawChart()}}

function vMese(){
  const M=month(cy,cm),left=M.bud-M.exp-M.res,used=M.bud?(M.exp+M.res)/M.bud:0,goal=+S.goal||0;
  const isNow=cy===TY&&cm===TM,n=dim(cy,cm),upto=isNow?TD:(cy>TY||(cy===TY&&cm>TM)?0:n);
  const pts=[];let run=M.st;for(let d=1;d<=upto;d++){const k=ymd(cy,cm,d);for(const x of M.l)if(x.d===k)run+=x.t==='E'?x.amt:-x.amt;for(const x of M.gl)if(x.d===k)run-=x.a;pts.push(run)}
  let proj=null,fcText='';
  if(isNow&&pts.length>=2&&M.exp>0&&TD<n){const rec=M.l.reduce((s,x)=>s+(x.t==='S'&&x.rec?x.amt:0),0),pe=rec+(M.exp-rec)/TD*n,pv=M.st+M.inc-pe-M.gir;proj={d:n,v:pv};fcText=`A questo ritmo spenderai circa <b>${f0(pe)}</b>${M.bud?` (budget ${f0(M.bud)})`:''} e chiuderai il mese con un saldo di circa <b>${f0(pv)}</b>.`}
  chart=pts.length?{pts,n,st:M.st,proj,hover:null}:null;
  const bycat=S.cats.filter(c=>c.t==='S').map(c=>{const sp=M.l.reduce((s,x)=>s+(x.t==='S'&&x.c===c.id?x.amt:0),0);return{c,sp,r:c.budget?sp/c.budget:(sp?2:0)}}).sort((a,b)=>b.sp-a.sp||b.c.budget-a.c.budget);
  const nec=M.l.reduce((s,x)=>s+(x.t==='S'&&x.nec==='N'?x.amt:0),0),dis=M.exp-nec;
  return `<div class="grid">
  <section class="hero">
    <div><div class="lbl">${left>=0?'Puoi ancora spendere':'Hai superato il budget di'}</div>
    <div class="big num" data-v="${Math.abs(left)}">${f(Math.abs(left))}</div></div>
    <div><div class="meter ${used>1?'over':''}"><i style="width:${Math.min(used,1)*100}%"></i></div>
    <p style="margin:8px 0 0;font-size:15px">Usato ${pc(used)} di ${f0(M.bud)} di budget${M.res?` · ${f0(M.res)} accantonati per gli obiettivi`:''}</p></div>
    <div class="figs">
      <div><span>Saldo ${isNow?'attuale':'a fine mese'}</span><b data-v="${M.end}">${f(M.end)}</b></div>
      <div><span>Risparmio del mese</span><b data-v="${M.sav}">${f(M.sav)}</b></div>
      <div><span>Entrate</span><b data-v="${M.inc}">${f(M.inc)}</b></div>
      <div><span>Spese</span><b data-v="${M.exp}">${f(M.exp)}</b></div>
    </div>
    ${goal>0?`<div><div class="meter"><i style="width:${Math.max(0,Math.min(M.sav/goal,1))*100}%"></i></div>
    <p style="margin:8px 0 0;font-size:15px">Obiettivo di risparmio ${f0(goal)}: raggiunto ${pc(Math.max(0,M.sav/goal))}</p></div>`:`<p style="margin:0;font-size:15px">Nessun obiettivo di risparmio. <a href="#impostazioni" style="color:inherit;font-weight:600">Impostalo</a></p>`}
  </section>
  <section class="card"><h2>Saldo giorno per giorno</h2><p class="sub">Partito da ${f(M.st)} il 1° ${MESI[cm].toLowerCase()}</p>
    ${chart?'<div class="fig"><svg id="bal" role="img" aria-label="Andamento del saldo nel mese. Tocca per vedere il saldo di un giorno"></svg><div class="tip" id="tip" hidden></div></div>':'<div class="empty" style="margin-top:16px">Questo mese non è ancora iniziato.</div>'}
    ${fcText?`<p class="fc">${fcText}</p>`:''}
  </section></div>
  <section class="card" style="margin-top:20px"><div class="cathead"><h2>Budget per categoria</h2>
    <div class="nd"><div class="split"><i style="width:${M.exp?nec/M.exp*100:0}%"></i></div>
    <div class="legend"><span><b style="color:var(--ink)">${f(nec)}</b> necessarie</span><span><b style="color:var(--ink)">${f(dis)}</b> discrezionali (${M.exp?pc(dis/M.exp):'0%'})</span></div></div></div>
    <div class="rows cols">${bycat.map(({c,sp,r})=>`<div class="row ${sp>c.budget?'over':''}"><span class="cn">${ico(c)}${esc(c.name)}</span><div class="t"><i style="width:${Math.min(r,1)*100}%"></i></div><span class="v">${f(sp)}<small>${sp>c.budget?'oltre di '+f(sp-c.budget):'restano '+f(c.budget-sp)}</small></span></div>`).join('')}</div>
  </section>`;
}
function txRow(x){const c=cat(x.c),t=x.desc||c.name,meta=[t!==c.name?c.name:'',x.m,x.rec?'ricorrente':''].filter(Boolean).join(' · ');return `<div class="txw"><div class="txdel" aria-hidden="true">Elimina</div><button type="button" class="tx" data-id="${esc(x.id)}"><span class="dot ${x.t==='E'?'e':''}">${ico(c)}</span><span><span class="d" style="display:block">${esc(t)}</span><span class="m" style="display:block">${esc(meta)}</span></span><span class="amt">${x.t==='E'?'+':'−'}${f(x.amt)}</span></button></div>`}

function girRow(x){return `<div class="tx gir"><span class="dot g"><svg class="ic" aria-hidden="true"><use href="#i-shield"/></svg></span><span><span class="d" style="display:block">${esc(x.desc||'Giroconto')}</span><span class="m" style="display:block">Giroconto al conto tasse</span></span><span class="amt">−${f(x.a)}</span></div>`}
function vMov(){
  const M=month(cy,cm),qq=q.trim().toLowerCase();
  const l=M.l.filter(x=>(ft==='all'||x.t===ft)&&(!qq||(x.desc+' '+cat(x.c).name+' '+x.note).toLowerCase().includes(qq))).sort((a,b)=>b.d.localeCompare(a.d));
  const gi=ft!=='E'&&(!qq||'tasse giroconto'.includes(qq)||qq.startsWith('tass'))?(S.gir||[]).filter(x=>x.d.startsWith(`${cy}-${pad(cm+1)}`)):[];
  const g={};for(const x of[...l,...gi.map(x=>({...x,gir:1}))].sort((a,b)=>b.d.localeCompare(a.d)))(g[x.d]=g[x.d]||[]).push(x);
  const dl=d=>new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8)).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});
  return `<section class="card"><div class="tools"><input id="q" type="search" placeholder="Cerca descrizione, categoria, note" value="${esc(q)}" aria-label="Cerca">
  <div class="seg" id="ft">${[['all','Tutti'],['E','Entrate'],['S','Spese']].map(([k,n])=>`<button type="button" data-f="${k}" class="${ft===k?'on':''}">${n}</button>`).join('')}</div></div>
  <p class="sub">${l.length} movimenti${qq||ft!=='all'?` · entrate ${f(sum(l,'E'))} · spese ${f(sum(l,'S'))}`:''}</p>
  ${l.length?`<div class="list">${Object.keys(g).map(d=>`<div class="day">${dl(d)}</div>${g[d].map(x=>x.gir?girRow(x):txRow(x)).join('')}`).join('')}</div>`:'<div class="empty" style="margin-top:16px">Nessun movimento trovato. Usa il tasto + per aggiungerne uno.</div>'}${l.length?'<p class="sub" style="margin-top:12px">Scorri un movimento verso sinistra per eliminarlo.</p>':''}</section>`;
}

function vAnno(){
  const ms=MESI.map((_,m)=>month(cy,m)),inc=ms.reduce((s,x)=>s+x.inc,0),exp=ms.reduce((s,x)=>s+x.exp,0),sav=inc-exp;
  const act=ms.filter(x=>x.l.length),mx=Math.max(1,...ms.map(x=>Math.max(x.inc,x.exp)));
  const hiE=act.length?ms.indexOf(act.reduce((a,b)=>b.exp>a.exp?b:a)):-1,hiS=act.length?ms.indexOf(act.reduce((a,b)=>b.sav>a.sav?b:a)):-1;
  const yl=S.tx.filter(x=>x.d.startsWith(cy+'-')&&x.t==='S');
  const cs=S.cats.filter(c=>c.t==='S').map(c=>({c,sp:yl.reduce((s,x)=>s+(x.c===c.id?x.amt:0),0)})).sort((a,b)=>b.sp-a.sp);
  const nm=act.length||1;
  return `<div class="kpis">
  <div class="kpi"><span>Entrate ${cy}</span><b data-v="${inc}" data-fmt="f0">${f0(inc)}</b></div><div class="kpi"><span>Spese ${cy}</span><b data-v="${exp}" data-fmt="f0">${f0(exp)}</b></div>
  <div class="kpi m"><span>Risparmio</span><b data-v="${sav}" data-fmt="f0">${f0(sav)}</b><span>${inc?pc(sav/inc):'0%'} delle entrate</span></div>
  <div class="kpi"><span>Media spese al mese</span><b data-v="${exp/nm}" data-fmt="f0">${f0(exp/nm)}</b></div><div class="kpi"><span>Saldo a fine periodo</span><b>${f0(ms[act.length?ms.indexOf(act[act.length-1]):0].end)}</b></div></div>
  <div class="grid"><section class="card"><h2>Entrate e spese per mese</h2><div class="legend" style="margin-bottom:8px"><span><i class="key in"></i>entrate</span><span><i class="key out"></i>spese</span><span style="margin-left:auto">risparmio</span></div>
  ${ms.map((x,m)=>`<div class="mrow"><span>${m===hiE||m===hiS?`<b>${MC[m]}</b><small class="tag">${m===hiE?'più spese':'più risparmio'}</small>`:MC[m]}</span><div class="bb"><i class="in" style="width:${x.inc/mx*100}%"></i><i class="out" style="width:${x.exp/mx*100}%"></i></div><span class="v">${x.l.length?f0(x.sav):'–'}</span></div>`).join('')}</section>
  <section class="card"><h2>Spesa annuale per categoria</h2>${donut(cs,exp)}<div class="scroll"><table><thead><tr><th>Categoria</th><th>Speso</th><th>Budget ${nm} mesi</th><th>Diff.</th></tr></thead><tbody>
  ${cs.map(({c,sp})=>{const b=c.budget*nm;return `<tr><td><span class="cn">${ico(c)}${esc(c.name)}</span></td><td>${f0(sp)}</td><td>${f0(b)}</td><td style="color:${sp>b?'var(--red)':'inherit'}">${sp>b?'+':''}${f0(sp-b)}</td></tr>`}).join('')}
  </tbody></table></div></section></div>`;
}

function donut(cs,tot){
  if(!tot)return '';
  const top=cs.filter(x=>x.sp>0).slice(0,5),rest=tot-top.reduce((s,x)=>s+x.sp,0);
  const items=top.map((x,i)=>({n:x.c.name,c:x.c,v:x.sp,col:['var(--bar)','color-mix(in srgb,var(--bar) 72%,var(--mint))','color-mix(in srgb,var(--bar) 48%,var(--mint))','color-mix(in srgb,var(--bar) 26%,var(--mint))','var(--mint)'][i]}));
  if(rest>0.005)items.push({n:'Altre categorie',v:rest,col:'var(--track)'});
  let acc=0;const arcs=items.map(x=>{const p=x.v/tot*100,g=items.length>1?0.8:0,o=`<circle cx="100" cy="100" r="78" pathLength="100" fill="none" stroke="${x.col}" stroke-width="30" stroke-dasharray="${Math.max(p-g,0.01)} ${100-Math.max(p-g,0.01)}" stroke-dashoffset="${-acc}" transform="rotate(-90 100 100)"/>`;acc+=p;return o}).join('');
  return `<div class="donut"><svg viewBox="0 0 200 200" role="img" aria-label="Divisione delle spese per categoria">${arcs}<text class="dc1" x="100" y="96" text-anchor="middle">Totale</text><text class="dc2" x="100" y="122" text-anchor="middle">${esc(f0(tot))}</text></svg>
  <ul>${items.map(x=>`<li><i style="background:${x.col}"></i><span>${esc(x.n)}</span><b>${Math.round(x.v/tot*100)}%</b></li>`).join('')}</ul></div>`;
}
function secSec(){const pin=!!pinRec();return `  <details class="card sx" id="sec-sicurezza" data-sx="sicurezza" ${sxOpen.has("sicurezza")?"open":""}><summary><h2>Sicurezza</h2><small>${pin?(bioRec()?"PIN e Face ID":"PIN attivo"):"Nessun PIN"}</small></summary><div class="sxb"><p class="sub">Il PIN e Face ID valgono per tutti i profili.</p>
    <button type="button" class="tog" id="pintog" role="switch" aria-checked="${pin}"><span><b>Richiedi PIN all'apertura</b><small>${pin?'Chiesto a ogni apertura e dopo 30 secondi fuori dall\'app':'Chiunque apra l\'app sul telefono sbloccato vede i tuoi dati'}</small></span><i></i></button>
    <button type="button" class="tog" id="biotog" role="switch" aria-checked="${pin&&!!bioRec()}" ${pin&&bioAvail?'':'disabled'} style="margin-top:10px"><span><b>Sblocca con Face ID</b><small>${!pin?'Attiva prima il PIN: resta come riserva se Face ID non ti riconosce':!bioAvail?bioWhy:bioRec()?'All\'apertura tocchi "Sblocca con Face ID"; il PIN resta come riserva':'Più veloce del PIN, che resta come riserva'}</small></span><i></i></button>
    ${pin?'<p style="margin:8px 0 0"><button type="button" class="btn" id="pinchg">Cambia PIN</button></p>':''}
  </div></details>`}
function secBak(extra){return `  <details class="card sx" id="sec-backup" data-sx="backup" ${sxOpen.has("backup")?"open":""}><summary><h2>Backup</h2><small>Tutti i profili</small></summary><div class="sxb">
    <p class="sub">I dati restano solo su questo dispositivo. Fai un backup ogni tanto e salvalo su File o iCloud: con una password il file è cifrato. Il backup contiene tutti i profili.</p>
    <div class="f" style="margin-top:12px"><label for="pw">Password del backup (consigliata)</label><input id="pw" type="password" autocomplete="new-password" placeholder="Almeno 8 caratteri"></div>
    <div class="acts" style="justify-content:flex-start"><button type="button" class="btn p" id="exp">Esporta backup</button><button type="button" class="btn" id="imp">Importa backup</button><input id="impf" type="file" accept=".json,application/json" hidden></div>
    ${extra}
  </div></details>`}
function vSet(){
  const tb=t=>`<div class="scroll"><table><thead><tr><th>Categoria</th><th>Budget mensile</th><th></th></tr></thead><tbody>${S.cats.filter(c=>c.t===t).map(c=>`<tr><td><span class="cn">${ico(c)}${esc(c.name)}</span></td><td><input type="number" min="0" step="1" inputmode="decimal" data-b="${esc(c.id)}" value="${c.budget}" aria-label="Budget ${esc(c.name)}"></td><td><button type="button" class="btn r" data-del="${esc(c.id)}" aria-label="Elimina ${esc(c.name)}">✕</button></td></tr>`).join('')}</tbody></table></div>`;
  const pin=!!pinRec(),th=S.theme||'menta',md=S.mode||'auto';
  const acc=(t,label,tot)=>`<details class="acc" data-acc="${t}" ${accOpen[t]?'open':''}><summary><span>${label}</span><small>${S.cats.filter(c=>c.t===t).length} categorie · ${f0(tot)} al mese</small></summary>${tb(t)}</details>`;
  return `<div class="set">
  <details class="card sx" id="sec-aspetto" data-sx="aspetto" ${sxOpen.has("aspetto")?"open":""}><summary><h2>Aspetto</h2><small>${themeT()[1]} · ${{auto:"Auto",light:"Chiaro",dark:"Scuro"}[md]}</small></summary><div class="sxb">
    <div class="srow"><span>Colore</span><div class="sw mini" id="sw">${THEMES.map(([k,n,l])=>`<button type="button" data-th="${k}" class="${th===k?'on':''}" aria-pressed="${th===k}" aria-label="${n}"><i style="background:${l}"></i></button>`).join('')}<label class="cpk${th==='custom'?' on':''}" aria-label="Colore personalizzato"><i${th==='custom'&&S.tcol?` style="background:${esc(S.tcol)}"`:''}></i><input type="color" id="tcol" value="${esc(S.tcol||'#7cc4ff')}"></label></div></div>
    <div class="srow"><span>Tema</span><div class="seg sm" id="md">${[['auto','Auto'],['light','Chiaro'],['dark','Scuro']].map(([k,n])=>`<button type="button" data-md="${k}" class="${md===k?'on':''}" aria-pressed="${md===k}">${n}</button>`).join('')}</div></div>
    <div class="srow"><span>Texture</span><div class="seg sm" id="tx">${[['curve','Curve'],['mosaico','Mosaico'],['none','Nessuna']].map(([k,n])=>`<button type="button" data-tex="${k}" class="${(S.tex||'curve')===k?'on':''}" aria-pressed="${(S.tex||'curve')===k}">${n}</button>`).join('')}</div></div>
  </div></details>
  <details class="card sx" id="sec-saldo" data-sx="saldo" ${sxOpen.has("saldo")?"open":""}><summary><h2>Saldo e obiettivo</h2><small>${f0(S.saldo)}${S.goal?` · obiettivo ${f0(S.goal)}`:""}</small></summary><div class="sxb">
    <div class="f"><label for="saldo">Saldo iniziale disponibile</label><input id="saldo" type="number" step="0.01" inputmode="decimal" value="${S.saldo}"></div>
    <div class="f"><label for="goal">Obiettivo di risparmio del mese</label><input id="goal" type="number" step="1" min="0" inputmode="decimal" placeholder="Es. 200" value="${S.goal||''}"></div>
    <div class="kpis"><div class="kpi"><span>Entrate previste</span><b>${f0(budE())}</b></div><div class="kpi"><span>Budget spese</span><b>${f0(budS())}</b></div><div class="kpi m"><span>Margine</span><b>${f0(budE()-budS())}</b></div></div>
    ${S.goal>0&&budE()-budS()<S.goal?`<p class="sub" style="color:var(--red)">Con questi budget l'obiettivo non è raggiungibile: il margine tra entrate previste e spese è di ${f0(budE()-budS())}, ${f0(S.goal-(budE()-budS()))} in meno dell'obiettivo.</p>`:`<p class="sub">Il margine è quanto resta tra entrate previste e budget spese.</p>`}
  </div></details>
  <details class="card sx g-budget" id="sec-categorie" data-sx="categorie" ${sxOpen.has("categorie")?"open":""}><summary><h2>Categorie e budget</h2><small>${S.cats.length} categorie</small></summary><div class="sxb"><p class="sub">Aggiungi le tue categorie e indica quanto prevedi di spendere e incassare ogni mese.</p>
    <div class="f" style="margin-top:14px"><label for="nc">Nuova categoria</label><div class="addc"><input id="nc" placeholder="Nome categoria"><select id="nt" aria-label="Tipo"><option value="S">Spesa</option><option value="E">Entrata</option></select><button type="button" class="btn p" id="addc">Aggiungi</button></div></div>
    ${acc('S','Spese',budS())}${acc('E','Entrate',budE())}
    <h3>Metodi di pagamento</h3><p style="margin:0">${S.methods.map(esc).join(' · ')}</p>
  </div></details>
  <details class="card sx" id="sec-applepay" data-sx="applepay" ${sxOpen.has("applepay")?"open":""}><summary><h2>Pagamenti Apple Pay</h2><small>Importa da file</small></summary><div class="sxb">
    <p class="sub">Con un'automazione di Comandi ogni pagamento fatto con Apple Pay viene scritto in un file sul telefono. Da qui lo importi: i pagamenti già importati vengono saltati.</p>
    <div class="acts" style="justify-content:flex-start"><button type="button" class="btn p" id="ipay2">Importa pagamenti</button></div>
    <details class="acc"><summary>Come preparare l'automazione</summary><ol class="howto">
      <li>Apri l'app <b>Comandi</b> → <b>Automazione</b> → <b>+</b> → <b>Transazione</b>.</li>
      <li>Scegli le tue carte del Wallet, lascia tutti gli esercenti e seleziona <b>Esegui immediatamente</b>.</li>
      <li>Aggiungi l'azione <b>Testo</b> e scrivi, separando con il punto e virgola:<br><code>Data corrente;Importo;Esercente;Carta o pass</code><br>(Data corrente, Importo, Esercente e Carta sono variabili: toccale dal menu, non scriverle a mano).</li>
      <li>Tocca la variabile Data corrente e imposta il formato <b>ISO 8601</b>, includendo l'ora.</li>
      <li>Aggiungi l'azione <b>Aggiungi al file di testo</b>: testo = quello sopra, file = <code>pagamenti.txt</code>. Il file finisce nella cartella <b>Comandi</b> di iCloud Drive.</li>
      <li>Paga qualcosa, poi qui tocca <b>Importa pagamenti</b> e scegli <b>pagamenti.txt</b>.</li>
    </ol><p class="sub">Il file non va mai svuotato: l'app ricorda quali righe ha già importato. Se preferisci, puoi scrivere le righe anche a mano: <code>2026-12-05;35,00;Esselunga;Visa</code>.</p></details>
  </div></details>
  ${secSec()}${secBak(`<h3>Cancella</h3><p class="sub">Vale solo per il profilo ${esc(prof().name||'Personale')}.</p><div class="acts" style="justify-content:flex-start;margin:0"><button type="button" class="btn r" id="wipe">Cancella i movimenti</button><button type="button" class="btn r" id="reset">Azzera il profilo</button></div>`)}</div><p class="ver">Gruzzolo · versione ${APPV}</p>`;
}

const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
const ub64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function keyFrom(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function exportBackup(){
  const pw=$('#pw').value;
  if(pw&&pw.length<8){toast('La password deve avere almeno 8 caratteri',null);$('#pw').focus();return}
  try{
    save();const all={meta:META,profiles:Object.fromEntries(META.list.map(p=>[p.id,p.id===META.active?S:loadS(p.id)]))};
    let out={app:'budget-familiare',v:2,enc:false,data:all};
    if(pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
      const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFrom(pw,salt),new TextEncoder().encode(JSON.stringify(all)));
      out={app:'budget-familiare',v:2,enc:true,salt:b64(salt),iv:b64(iv),data:b64(ct)}}
    const name=`gruzzolo-backup-${TODAY}.json`,file=new File([JSON.stringify(out)],name,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});toast('Backup pronto',null);return}catch(e){if(e.name==='AbortError')return}}
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    toast(pw?'Backup cifrato scaricato':'Backup scaricato (non cifrato)',null);
  }catch(e){toast('Esportazione non riuscita su questo browser',null)}
}
async function importBackup(file){
  try{
    const o=JSON.parse(await file.text());if(o.app!=='budget-familiare')throw 0;
    let d=o.data;
    if(o.enc){const pw=$('#pw').value;if(!pw){toast('Scrivi la password del backup, poi riprova',null);$('#pw').focus();return}
      try{d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(o.iv)},await keyFrom(pw,ub64(o.salt)),ub64(o.data))))}catch(e){toast('Password sbagliata',null);return}}
    if(d&&d.meta&&d.profiles){/* backup con tutti i profili */
      if(!Array.isArray(d.meta.list)||!d.meta.list.length||d.meta.list.some(p=>!d.profiles[p.id]||!Array.isArray(d.profiles[p.id].tx)))throw 0;
      save();const snap=snapAll();
      for(const p of META.list)try{localStorage.removeItem(pkey(p.id))}catch(_){}
      for(const p of d.meta.list)localStorage.setItem(pkey(p.id),JSON.stringify(d.profiles[p.id]));
      META=d.meta;if(!META.list.some(p=>p.id===META.active))META.active=META.list[0].id;saveMeta();S=loadS(META.active);applyTheme();applyMode();render();
      toast(`Backup importato: ${d.meta.list.length} ${d.meta.list.length===1?'profilo':'profili'}`,()=>{restoreAll(snap);render()});return}
    if(!d||!Array.isArray(d.tx)||!Array.isArray(d.cats))throw 0;
    if(isPro()){toast('Questo backup è di un solo profilo personale: aprilo da un profilo personale',null);return}
    if(!Array.isArray(d.goals))d.goals=[];
    const old=S;S=d;applyTheme();applyMode();save();render();toast(`Backup importato nel profilo ${prof().name||'Personale'}: ${d.tx.length} movimenti`,()=>{S=old;applyTheme();applyMode();save();render()});
  }catch(e){toast('File di backup non valido',null)}
}
function snapAll(){return{meta:JSON.stringify(META),keys:Object.fromEntries(META.list.map(p=>[pkey(p.id),localStorage.getItem(pkey(p.id))]))}}
function restoreAll(sn){for(const p of META.list)try{localStorage.removeItem(pkey(p.id))}catch(_){}for(const[k,v]of Object.entries(sn.keys))if(v!=null)localStorage.setItem(k,v);META=JSON.parse(sn.meta);saveMeta();S=loadS(META.active);applyTheme();applyMode()}
function welcome(){return S.tx.length||budS()?'':`<section class="card welcome"><h2>Benvenuto</h2><p class="sub">Per iniziare imposta il saldo di partenza e i budget mensili, poi aggiungi i movimenti con il tasto +.</p><p><a class="btn p" href="#impostazioni">Vai alle impostazioni</a></p><p class="sub" style="margin:10px 0 0">Le impostazioni sono anche nel tasto del profilo, in basso a destra.</p></section>`}
let animT;
function countUp(){if(RM)return;document.querySelectorAll('#view [data-v]').forEach(el=>{const v=+el.dataset.v,F=el.dataset.fmt==='f0'?f0:f,t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/750),e=1-(1-k)**3;el.textContent=F(v*e);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}
const homeTitle=(p=prof())=>p.title||(p.name?`Ciao, ${p.name}`:'Ciao!');
const PT={movimenti:'Movimenti',obiettivi:'Obiettivi',impostazioni:'Impostazioni',fatture:'Fatture',scadenze:'Scadenze'};
const isHome=()=>view==='home'||view==='panoramica';
function avatar(p,cls='av'){const n=(p.name||'P').trim().charAt(0).toUpperCase();return p.photo?`<span class="${cls}" style="background-image:url('${esc(p.photo)}')"></span>`:`<span class="${cls}">${esc(n)}</span>`}
function header(){const p=prof(),pro=isPro();$('#ttl').textContent=isHome()?homeTitle(p):PT[view];$('#tav').outerHTML=avatar(p,'av" id="tav');
  const bl=$('#brand .bl');if(bl.dataset.k!==(pro?'pro':'p')){bl.dataset.k=pro?'pro':'p';bl.innerHTML=pro?CARD:logo()}$('#pbadge').hidden=!pro;
  $('#hm').hidden=pro||view!=='home';$('#hm').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.hm===hm));
  $('#nav').style.display=!pro&&(view==='home'||view==='movimenti')?'':'none';
  $('#per').textContent=view==='home'&&hm==='anno'?String(cy):`${MESI[cm]} ${cy}`;
  for(const a of document.querySelectorAll('#tabs a'))a.classList.toggle('on',a.getAttribute('href')==='#'+view);
  $('#tprof').classList.toggle('on',view==='impostazioni');document.title=isHome()?(pro?'Gruzzolo Pro':'Gruzzolo'):PT[view]+' · Gruzzolo'}
function render(anim,dir){
  if(locked)return;
  let h=location.hash.slice(1);if(h==='mese'||h==='anno'){hm=h;h='home'}
  if(isPro())view=['panoramica','fatture','scadenze','impostazioni'].includes(h)?h:'panoramica';
  else view=['home','movimenti','obiettivi','impostazioni'].includes(h)?h:'home';
  header();
  const v=$('#view');
  v.innerHTML=isPro()?(view==='panoramica'?vPano():view==='fatture'?vInv():view==='scadenze'?vDue():vSetPro()):(view==='home'?(hm==='mese'?welcome()+recCard()+vMese():vAnno()):view==='movimenti'?vMov():view==='obiettivi'?vGoals():vSet());
  if(view==='obiettivi')goalLayout();
  if(goSec){sxOpen.add(goSec);const e0=$('#sec-'+goSec);if(e0)e0.open=true;const e=e0;goSec=null;if(e)setTimeout(()=>e.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'}),60)}
  if(gAnim){const a=gAnim;gAnim=null;setTimeout(()=>goalAnim(a.id,a.k),anim?450:60)}
  v.classList.remove('anim','slide-l','slide-r');
  if(anim&&!RM){void v.offsetWidth;v.classList.add('anim');if(dir)v.classList.add('slide-'+dir);clearTimeout(animT);animT=setTimeout(()=>v.classList.remove('anim','slide-l','slide-r'),1100);countUp()}
  ro.disconnect();const s=$('#bal');if(s){ro.observe(s);drawChart();s.addEventListener('pointerdown',chartPointer);s.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)chartPointer(e)});s.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&chart){chart.hover=null;drawChart()}})}
}


/* ---------- obiettivi ---------- */
const GICO=['plane','car','home','gift','shield','heart','star','bag','brief','cup','cart','tag'];
const mLeft=due=>{const y=+due.slice(0,4),m=+due.slice(5,7)-1;return(y*12+m)-(TY*12+TM)+1};
function gFoot(g){const sv=gSaved(g);if(g.target>0&&sv>=g.target)return 'Obiettivo raggiunto';
  if(!g.due)return 'Senza scadenza';const n=mLeft(g.due),y=+g.due.slice(0,4),m=+g.due.slice(5,7)-1,lbl=`${MESI[m].toLowerCase()} ${y}`;
  return n<=0?`Scadenza passata (${lbl})`:`Entro ${lbl} · ${f0(Math.ceil((g.target-sv)/n))}/mese`}
function ring(p,cls='ring'){return `<span class="${cls}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" class="rt"/><circle cx="24" cy="24" r="20" class="rv" pathLength="100" stroke-dasharray="${Math.min(p,1)*100} 100"${p>0?'':' stroke-opacity="0"'} transform="rotate(-90 24 24)"/></svg><b>${Math.floor(Math.min(p,1)*100)}%</b></span>`}
function gCard(g){const sv=gSaved(g),p=gP(g);
  return `<button type="button" class="gcard${p>=1?' done':''}" data-gid="${esc(g.id)}"><span class="cov${g.photo?'':' nf'}"${g.photo?` style="background-image:url('${esc(g.photo)}')"`:''}>${g.photo?'':`<svg class="ic gico" aria-hidden="true"><use href="#i-${esc(g.icon||'star')}"/></svg>`}${ring(p)}<span class="gtx"><b>${esc(g.name)}</b><small>${f0(Math.max(0,sv))} di ${f0(g.target)}</small></span></span><span class="gfoot">${esc(gFoot(g))}</span></button>`}
function vGoals(){
  if(!S.goals.length)return `<section class="card gempty"><svg class="ic" aria-hidden="true"><use href="#i-target"/></svg><h2>Nessun obiettivo</h2><p class="sub">Una vacanza, un'auto nuova, un fondo per le emergenze: crea un obiettivo e metti da parte un po' alla volta.</p><p><button type="button" class="btn p" data-gnew="1">Crea il primo obiettivo</button></p></section>`;
  const tot=S.goals.reduce((s,g)=>s+Math.max(0,gSaved(g)),0),open=S.goals.filter(g=>gP(g)<1).sort((a,b)=>gP(b)-gP(a)),nx=open[0];
  return `<section class="card gsum"><div class="row2"><span>Messo da parte</span><b class="num" data-v="${tot}" data-fmt="f0">${f0(tot)}</b></div>
  <p>In ${S.goals.length} ${S.goals.length===1?'obiettivo':'obiettivi'}${nx?` · prossimo traguardo: <b class="hl">${esc(nx.name)}</b> (${Math.floor(gP(nx)*100)}%)`:' · tutti raggiunti'}</p></section>
  <div class="gl" id="gl">${S.goals.map(gCard).join('')}<button type="button" class="gadd" data-gnew="1"><svg class="ic" aria-hidden="true"><use href="#i-plus"/></svg>Nuovo obiettivo</button></div>`}
/* grandi finché entrano nello schermo, poi due per riga */
function goalLayout(){const gl=$('#gl');if(!gl||innerWidth>=900)return;gl.classList.remove('two');const r=gl.getBoundingClientRect();if(r.bottom+scrollY>innerHeight-86)gl.classList.add('two')}
function goalAnim(id,k){const c=document.querySelector(`.gcard[data-gid="${CSS.escape(id)}"]`);if(!c||RM)return;
  c.scrollIntoView({block:'nearest'});c.classList.remove('a1','a2');void c.offsetWidth;c.classList.add(k===2?'a2':'a1');
  const fx=document.createElement('span');fx.className='gfx';
  fx.innerHTML=k===2?`<span class="gwin"><span class="gsack">${logo()}</span>${'<i class="gc"></i>'.repeat(7)}<b>Obiettivo raggiunto!</b></span>`:'<i class="gc"></i><i class="gc"></i><i class="gc"></i>';
  c.appendChild(fx);setTimeout(()=>{fx.remove();c.classList.remove('a1','a2')},k===2?1600:900)}
function pickImage(max,cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const fl=i.files[0];if(!fl)return;const u=URL.createObjectURL(fl),im=new Image();
  im.onload=()=>{const sc=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cb(cv.toDataURL('image/jpeg',.72))};
  im.onerror=()=>{URL.revokeObjectURL(u);toast('Immagine non leggibile',null)};im.src=u};i.click()}
function sheetHead(t){return `<div class="acts" style="margin:0 0 14px;align-items:center"><h2 style="margin:0">${t}</h2><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></div>`}
function openSh(html){const sh=$('#sheet');$('#toast').classList.remove('show');sh.onchange=null;sh.oninput=null;sh.innerHTML=html;$('#ov').classList.add('show');return sh}
function openGoal(id){const g=S.goals.find(z=>z.id===id);if(!g)return;const sv=gSaved(g),p=gP(g);
  const mv=[...g.moves].sort((a,b)=>b.d.localeCompare(a.d)).slice(0,12);
  const sh=openSh(`${sheetHead(esc(g.name))}
  <div class="gdet">${ring(p,'ring big')}<div><b class="num">${f(Math.max(0,sv))}</b><span>di ${f0(g.target)}${g.target>sv?` · mancano ${f0(g.target-sv)}`:''}</span><small>${esc(gFoot(g))}</small>${isPro()?'':`<small>${g.mode==='conto'?'Conto separato: i versamenti escono dal saldo':'Accantonati: restano sul conto e riducono quanto puoi spendere nel mese'}</small>`}</div></div>
  <div class="f" style="margin-top:16px"><label for="ga">Importo (€)</label><input class="amtin" id="ga" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="0,00"></div>
  <div class="acts" style="margin-top:4px"><button type="button" class="btn" id="gout">Preleva</button><button type="button" class="btn p" id="gin">Versa</button></div>
  ${mv.length?`<h3>Movimenti</h3><div class="gmv">${mv.map(x=>`<div class="gmr"><span>${esc(new Date(x.d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}))}${x.init?' · già messi da parte':''}</span><b>${x.a>0?'+':'−'}${f(Math.abs(x.a))}</b><button type="button" class="ib sm" data-gmdel="${esc(x.id)}" aria-label="Elimina">✕</button></div>`).join('')}</div>`:''}
  <div class="acts"><button type="button" class="btn r" id="gdel">Elimina obiettivo</button><button type="button" class="btn" id="gedit">Modifica</button></div>`);
  sh.onsubmit=e=>{e.preventDefault();$('#gin').click()};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='gin'||b.id==='gout'){const a=Math.round(parseFloat($('#ga').value)*100)/100;if(!(a>0)){$('#ga').focus();return}
      if(b.id==='gout'&&a>sv+0.001){toast(`Puoi prelevare al massimo ${f(Math.max(0,sv))}`,null);return}
      const p0=gP(g),mid='m'+Date.now();g.moves.push({id:mid,d:TODAY,a:b.id==='gin'?a:-a});const p1=gP(g);
      if(p0<1&&p1>=1&&!g.m100){g.m100=g.m50=true;gAnim={id:g.id,k:2}}else if(p0<.5&&p1>=.5&&!g.m50){g.m50=true;gAnim={id:g.id,k:1}}
      save();closeSheet();render();toast(b.id==='gin'?`Versati ${f(a)} in ${g.name}`:`Prelevati ${f(a)} da ${g.name}`,()=>{g.moves=g.moves.filter(z=>z.id!==mid);save();render()});return}
    if(b.dataset.gmdel){const i=g.moves.findIndex(z=>z.id===b.dataset.gmdel),old=g.moves[i];g.moves.splice(i,1);save();render();openGoal(g.id);toast('Movimento eliminato',()=>{g.moves.splice(i,0,old);save();render();openGoal(g.id)});return}
    if(b.id==='gedit')return openGoalEdit(g);
    if(b.id==='gdel'){const i=S.goals.indexOf(g);S.goals.splice(i,1);save();closeSheet();render();toast(`Obiettivo “${g.name}” eliminato`,()=>{S.goals.splice(i,0,g);save();render()})}};
  setTimeout(()=>$('#ga').focus(),60)}
function openGoalEdit(g){const ed=!!g;g=g||{name:'',target:'',due:'',mode:'conto',icon:'star',photo:'',moves:[]};let mode=g.mode,icon=g.icon||'star',photo=g.photo||'';
  const ph=()=>photo?`<span class="gph" style="background-image:url('${esc(photo)}')"></span><button type="button" class="btn sm" id="gphoto">Cambia foto</button><button type="button" class="btn sm r" id="gnophoto">Togli</button>`:`<button type="button" class="btn sm" id="gphoto">Scegli una foto</button>`;
  const sh=openSh(`${sheetHead(ed?'Modifica obiettivo':'Nuovo obiettivo')}
  <div class="f"><label for="gn">Nome</label><input id="gn" required value="${esc(g.name)}" placeholder="Es. Vacanza in Giappone"></div>
  <div class="two"><div class="f"><label for="gt">Quanto ti serve (€)</label><input id="gt" type="number" inputmode="decimal" step="1" min="1" required value="${g.target}" placeholder="3000"></div>
  <div class="f"><label for="gd">Entro (facoltativo)</label><input id="gd" type="month" value="${esc(g.due)}" min="${TODAY.slice(0,7)}"></div></div>
  ${ed?'':`<div class="f"><label for="g0">Già messo da parte (€)</label><input id="g0" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0"></div>`}
  <div class="f"${isPro()?' hidden':''}><label>Dove sono i soldi</label><div class="seg" id="gm"><button type="button" data-gm="conto" class="${mode==='conto'?'on':''}">Conto separato</button><button type="button" data-gm="riserva" class="${mode==='riserva'?'on':''}">Accantonati</button></div>
  <p class="sub" id="gmx" style="margin:6px 0 0"></p></div>
  <div class="f"><label>Foto di copertina</label><div class="gphr" id="gphr">${ph()}</div></div>
  <div class="f"><label>Icona (se non c'è la foto)</label><div class="chips gicons" id="gi">${GICO.map(k=>`<button type="button" data-gi="${k}" class="${k===icon?'on':''}" aria-label="${k}"><svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg></button>`).join('')}</div></div>
  <div class="acts"><span></span><button class="btn p" type="submit">${ed?'Salva':'Crea obiettivo'}</button></div>`);
  const mx=()=>{$('#gmx').textContent=mode==='conto'?'Li sposti su un conto a parte: ogni versamento esce dal saldo, ma non è una spesa.':'Restano sul conto principale: ogni versamento riduce quanto puoi ancora spendere nel mese.'};mx();
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.dataset.gm){mode=b.dataset.gm;sh.querySelectorAll('#gm button').forEach(z=>z.classList.toggle('on',z===b));mx()}
    if(b.dataset.gi){icon=b.dataset.gi;sh.querySelectorAll('#gi button').forEach(z=>z.classList.toggle('on',z===b))}
    if(b.id==='gphoto')pickImage(900,u=>{photo=u;$('#gphr').innerHTML=ph()});
    if(b.id==='gnophoto'){photo='';$('#gphr').innerHTML=ph()}};
  sh.onsubmit=e=>{e.preventDefault();const name=$('#gn').value.trim(),target=Math.round(parseFloat($('#gt').value)*100)/100;
    if(!name){$('#gn').focus();return}if(!(target>0)){$('#gt').focus();return}
    Object.assign(g,{name,target,due:$('#gd').value||'',mode,icon,photo});
    if(!ed){g.id='g'+Date.now();const a0=parseFloat(($('#g0')||{}).value);if(a0>0)g.moves.push({id:'m'+Date.now(),d:TODAY,a:Math.round(a0*100)/100,init:true});g.m50=gP(g)>=.5;g.m100=gP(g)>=1;S.goals.push(g)}
    save();closeSheet();if(view!=='obiettivi'&&!isPro())location.hash='#obiettivi';else render();toast(ed?'Obiettivo aggiornato':'Obiettivo creato',null)};
  setTimeout(()=>{if(!ed)$('#gn').focus()},60)}

/* ---------- profili ---------- */
function openProfiles(){
  const sh=openSh(`${sheetHead('Profili')}
  <div class="plist">${META.list.map(p=>`<div class="pcard${p.id===META.active?' on':''}${p.type==='pro'?' pro':''}"><button type="button" class="pmain" data-pid="${esc(p.id)}">${avatar(p,'av big')}<span><b>${esc(p.name||'Personale')}</b><small>${p.type==='pro'?`Pro · collegato a ${esc((META.list.find(z=>z.id===p.link)||{}).name||'nessuno')}`:'Profilo personale'}${p.id===META.active?' · in uso':''}</small></span></button><button type="button" class="ib" data-pedit="${esc(p.id)}" aria-label="Modifica ${esc(p.name||'profilo')}"><svg class="ic" aria-hidden="true"><use href="#i-pen"/></svg></button></div>`).join('')}
  <button type="button" class="pnew" id="pnew"><svg class="ic" aria-hidden="true"><use href="#i-plus"/></svg>Nuovo profilo</button></div>
  <div class="plinks"><button type="button" data-goto="top"><svg class="ic" aria-hidden="true"><use href="#i-gear"/></svg>Impostazioni</button><button type="button" data-goto="sicurezza"><svg class="ic" aria-hidden="true"><use href="#i-face"/></svg>Sicurezza (PIN e Face ID)</button><button type="button" data-goto="backup"><svg class="ic" aria-hidden="true"><use href="#i-shield"/></svg>Backup</button></div>
  <p class="ver">Gruzzolo · versione ${APPV}</p>`);
  sh.onsubmit=e=>e.preventDefault();
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.dataset.pid){closeSheet();if(b.dataset.pid!==META.active)switchProfile(b.dataset.pid)}
    if(b.dataset.pedit)openProfEdit(b.dataset.pedit);
    if(b.id==='pnew')openNewProf();
    if(b.dataset.goto){closeSheet();goSec=b.dataset.goto==='top'?null:b.dataset.goto;if(view==='impostazioni')render();else location.hash='#impostazioni';if(!goSec)scrollTo(0,0)}}}
function switchProfile(id,noSave){if(!noSave)save();META.active=id;saveMeta();S=loadS(id);applyTheme();applyMode();cy=TY;cm=TM;q='';ft='all';
  if(location.hash&&location.hash!=='#home')location.hash='#home';else render(true);scrollTo(0,0);toast(`Profilo: ${prof().name||'Personale'}`,null)}
function openProfEdit(id,isNew){const p=META.list.find(z=>z.id===id);if(!p)return;let photo=p.photo;
  const ph=()=>`${avatar({...p,photo},'av big')}<button type="button" class="btn sm" id="pphoto">${photo?'Cambia foto':'Scegli una foto'}</button>${photo?'<button type="button" class="btn sm r" id="pnophoto">Togli</button>':''}`;
  const sh=openSh(`${sheetHead(isNew?'Nuovo profilo':'Modifica profilo')}
  <div class="f"><label for="pn">Nome</label><input id="pn" value="${esc(p.name)}" placeholder="${p.type==='pro'?'Es. Studio Rossi':'Es. Marco'}" autocapitalize="words"></div>
  <div class="f"><label>Foto</label><div class="gphr" id="pphr">${ph()}</div></div>
  <div class="f"><label for="pt">Titolo della Home</label><input id="pt" value="${esc(p.title)}" placeholder="${esc(homeTitle({...p,title:''}))}"><p class="sub" style="margin:6px 0 0">Vuoto = “${esc(homeTitle({...p,title:''}))}”. Puoi cambiarlo anche tenendo premuto il titolo nella Home.</p></div>
  <div class="acts">${META.list.length>1?'<button type="button" class="btn r" id="pdel">Elimina profilo</button>':'<span></span>'}<button class="btn p" type="submit">Salva</button></div>`);
  sh.oninput=e=>{if(e.target.id==='pn'){const d=homeTitle({...p,name:e.target.value.trim(),title:''});$('#pt').placeholder=d}};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close'){closeSheet();if(isNew)switchProfile(id);return}
    if(b.id==='pphoto')pickImage(320,u=>{photo=u;$('#pphr').innerHTML=ph()});
    if(b.id==='pnophoto'){photo='';$('#pphr').innerHTML=ph()}
    if(b.id==='pdel'){const i=META.list.indexOf(p),raw=localStorage.getItem(pkey(id)),wasAct=META.active===id;META.list.splice(i,1);try{localStorage.removeItem(pkey(id))}catch(_){}
      closeSheet();if(wasAct)switchProfile(META.list[0].id,true);else{saveMeta();render()}
      toast(`Profilo “${p.name||'Personale'}” eliminato`,()=>{META.list.splice(i,0,p);try{raw&&localStorage.setItem(pkey(id),raw)}catch(_){}saveMeta();if(wasAct)switchProfile(id);else render()})}};
  sh.onsubmit=e=>{e.preventDefault();const old={...p};p.name=$('#pn').value.trim();p.title=$('#pt').value.trim();p.photo=photo;if(!saveMeta()){Object.assign(p,old);return}
    closeSheet();if(isNew)switchProfile(id);else{render();toast('Profilo aggiornato',null)}};
  setTimeout(()=>$('#pn').focus(),60)}
function openTitle(){const p=prof(),def=homeTitle({...p,title:''});
  const sh=openSh(`${sheetHead('Titolo della Home')}<p class="sub" style="margin:-6px 0 12px">Profilo ${esc(p.name||'Personale')} · lo vedi solo tu</p>
  <div class="f"><input id="ht" value="${esc(homeTitle(p))}" maxlength="40" enterkeyhint="done"></div><p class="sub" style="margin:6px 2px 0">Predefinito: “${esc(def)}”</p>
  <div class="acts"><button type="button" class="btn" id="hrst">Ripristina</button><button class="btn p" type="submit">Salva</button></div>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();if(b.id==='hrst'){p.title='';saveMeta();closeSheet();render()}};
  sh.onsubmit=e=>{e.preventDefault();const v=$('#ht').value.trim();p.title=v===def?'':v;saveMeta();closeSheet();render()};
  setTimeout(()=>{const i=$('#ht');i.focus();i.select()},60)}

/* ricorrenti da confermare */
const rkey=x=>[x.t,x.c,(x.desc||'').trim().toLowerCase()].join('|');
const MK=`${TY}-${pad(TM+1)}`;
function pendingRec(){const last=new Map();for(const x of S.tx){const k=rkey(x),o=last.get(k);if(!o||x.d>=o.d)last.set(k,x)}
  const sk=S.skip||[];return[...last.values()].filter(x=>x.rec&&x.d<MK+'-01'&&!sk.includes(rkey(x)+'@'+MK)).map(x=>({x,day:Math.min(+x.d.slice(8,10),dim(TY,TM))})).filter(o=>o.day<=TD).sort((a,b)=>a.day-b.day)}
function recCard(){if(cy!==TY||cm!==TM)return'';const P=pendingRec();if(!P.length)return'';
  return `<section class="card recc"><div class="acts" style="margin:0;align-items:center"><h2 style="margin:0">Ricorrenti da confermare</h2>${P.length>1?'<button type="button" class="btn p sm" data-rall="1">Conferma tutti</button>':''}</div>
  ${P.map((o,i)=>{const c=cat(o.x.c);return `<div class="rrow"><span class="cico">${ico(c)}</span><div class="rtx"><b>${esc(o.x.desc||c.name)}</b><span>${o.day} ${MESI[TM].toLowerCase()} · ${esc(o.x.m)}</span></div><b class="ramt">${o.x.t==='E'?'+':'−'}${f(o.x.amt)}</b><div class="rbt"><button type="button" class="btn sm" data-rskip="${i}">Salta</button><button type="button" class="btn p sm" data-rok="${i}">Aggiungi</button></div></div>`}).join('')}
  <p class="sub" style="margin:10px 0 0">Per smettere di riceverne una, apri l'ultimo movimento e togli la spunta Ricorrente.</p></section>`}
function recAct(b){const P=pendingRec();let add=[];
  if(b.dataset.rall)add=P;else if(b.dataset.rok)add=[P[+b.dataset.rok]];
  else if(b.dataset.rskip){const o=P[+b.dataset.rskip];(S.skip=S.skip||[]).push(rkey(o.x)+'@'+MK);save();render();toast('Saltato per questo mese',()=>{S.skip=S.skip.filter(z=>z!==rkey(o.x)+'@'+MK);save();render()});return}
  const ids=add.map((o,i)=>{const id='u'+Date.now()+i;S.tx.push({...o.x,id,d:ymd(TY,TM,o.day)});return id});save();render();
  toast(add.length>1?`${add.length} movimenti aggiunti`:'Movimento aggiunto',()=>{S.tx=S.tx.filter(z=>!ids.includes(z.id));save();render()})}

/* preferiti: movimenti che ripeti spesso */
function favs(){const m=new Map();for(const x of S.tx){if(x.rec)continue;const k=rkey(x),o=m.get(k)||{n:0,amts:new Set(),x};o.n++;o.amts.add(x.amt);if(x.d>=o.x.d)o.x=x;m.set(k,o)}
  return[...m.values()].filter(o=>o.n>=2&&S.cats.some(k=>k.id===o.x.c)).sort((a,b)=>b.n-a.n||b.x.d.localeCompare(a.x.d)).slice(0,8).map(o=>({...o.x,fix:o.amts.size===1}))}

/* scrittura veloce: "35 benzina ieri", "+1200 stipendio", "12,50 pizza carta" */
const norm=w=>w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const GG=['domenica','lunedi','martedi','mercoledi','giovedi','venerdi','sabato'];
function parseQuick(str){const r={},rest=[];let txt=' '+str+' ';
  const dt=new Date(TY,TM,TD),setD=d=>{r.d=ymd(d.getFullYear(),d.getMonth(),d.getDate())};
  txt=txt.replace(/\s(l'?altro\s?ieri|altroieri)\s/i,()=>{dt.setDate(dt.getDate()-2);setD(dt);return' '}).replace(/\sieri\s/i,()=>{dt.setDate(dt.getDate()-1);setD(dt);return' '}).replace(/\soggi\s/i,()=>{setD(dt);return' '});
  txt=txt.replace(/\s(?:il\s)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s/i,(m,d,mo,y)=>{y=y?(+y<100?2000+ +y:+y):TY;const D=new Date(y,mo-1,d);if(D.getMonth()===mo-1){setD(D)}return' '});
  txt=txt.replace(/\s([+-]?)(\d+(?:[.,]\d+)?)\s?(?:€|euro|eur)?(?=\s)/i,(m,sg,n)=>{n=/[.,]\d{3}$/.test(n)?n.replace(/[.,]/,''):n.replace(',','.');r.amt=Math.round(parseFloat(n)*100)/100;if(sg==='+')r.t='E';if(sg==='-')r.t='S';return' '});
  for(const w of txt.trim().split(/\s+/).filter(Boolean)){const n=norm(w);
    const gi=GG.findIndex(g=>g===n.replace(/'/g,''));if(gi>=0&&!r.d){const D=new Date(TY,TM,TD);let k=(D.getDay()-gi+7)%7||7;D.setDate(D.getDate()-k);setD(D);continue}
    if(/^(entrata|incasso|ricevuto|ricevuti)$/.test(n)){r.t='E';continue}
    if(/^(spesa|spesi|pagato|uscita)$/.test(n)&&!r.t){rest.push(w);continue}
    const m=S.methods.find(x=>{const a=norm(x).split(/[\s\/]+/);return a.includes(n)||(n==='carta'&&/carta/.test(norm(x)))||(n==='bancomat'&&/debito/.test(norm(x)))});
    if(m&&!r.m&&n.length>2){r.m=m;continue}
    rest.push(w)}
  const words=rest.map(norm).filter(w=>w.length>2&&!/^(per|con|del|della|dal|alla|che)$/.test(w));
  let c=null;
  // 1) quello che hai già scritto in passato
  for(const x of [...S.tx].sort((a,b)=>b.d.localeCompare(a.d))){const dw=norm(x.desc||'').split(/\W+/);if(words.some(w=>dw.includes(w))){c=x.c;r.t=r.t||x.t;if(!r.m)r.m=x.m;break}}
  // 2) nome della categoria
  if(!c)for(const k of S.cats){const cw=norm(k.name).split(/[^a-z]+/).filter(z=>z.length>2);if(words.some(w=>cw.some(z=>z.startsWith(w)||w.startsWith(z)))&&(!r.t||k.t===r.t)){c=k.id;break}}
  // 3) parole tipiche
  if(!c)for(const w of words){const g=GUESS.find(([re])=>re.test(w));if(g){const k=S.cats.find(k=>icoName(k)===g[1]&&(!r.t||k.t===r.t))||S.cats.find(k=>icoName(k)===g[1]);if(k){c=k.id;break}}}
  if(c){r.c=c;r.t=r.t||cat(c).t}
  const d=rest.join(' ').trim();if(d)r.desc=d.charAt(0).toUpperCase()+d.slice(1);
  return r}

/* importazione pagamenti Apple Pay da file (riga: data;importo;esercente;carta) */
const ikey=l=>l.replace(/\s+/g,' ').trim().toLowerCase();
function parseAmt(v){v=String(v).replace(/[^\d.,-]/g,'');if(!v)return NaN;const lc=Math.max(v.lastIndexOf(','),v.lastIndexOf('.'));
  if(lc>=0&&v.length-lc-1!==3)v=v.slice(0,lc).replace(/[.,]/g,'')+'.'+v.slice(lc+1);else v=v.replace(/[.,]/g,'');return Math.abs(parseFloat(v))}
function parseDate(v){let m=String(v).match(/(\d{4})-(\d{2})-(\d{2})/);if(m)return`${m[1]}-${m[2]}-${m[3]}`;
  m=String(v).match(/(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})/);if(m){const y=+m[3]<100?2000+ +m[3]:+m[3];return ymd(y,+m[2]-1,+m[1])}return TODAY}
async function readPayFile(file){const txt=await file.text(),seen=new Set(S.imp||[]),out=[];
  for(const raw of txt.split(/\r?\n/)){const l=raw.trim();if(!l||seen.has(ikey(l)))continue;seen.add(ikey(l));
    const p=l.split(/\s*[;|\t]\s*/);if(p.length<2)continue;const amt=parseAmt(p[1]);if(!(amt>0))continue;
    const merch=(p[2]||'').trim(),card=norm(p[3]||''),q=parseQuick(merch);
    const m=S.methods.find(x=>card&&(card.includes(norm(x))||norm(x).includes(card)))||S.methods.find(x=>/carta|debito/.test(norm(x)))||S.methods[0];
    const c=q.c&&cat(q.c).t==='S'?q.c:(S.cats.find(k=>k.id==='altroS')||S.cats.find(k=>k.t==='S'))?.id;
    out.push({key:ikey(l),on:true,x:{t:'S',c,d:parseDate(p[0]),desc:merch?merch.charAt(0).toUpperCase()+merch.slice(1):'Pagamento',amt:Math.round(amt*100)/100,m,rec:false,nec:'N',note:''}})}
  return out}
function pickPayFile(){const i=document.createElement('input');i.type='file';i.accept='.txt,.csv,text/plain';i.onchange=async()=>{const fl=i.files[0];if(!fl)return;
  try{const L=await readPayFile(fl);if(!L.length){toast('Nessun pagamento nuovo',null);return}openImport(L)}catch(e){toast('File non leggibile',null)}};i.click()}
function openImport(L){const sh=$('#sheet');$('#toast').classList.remove('show');
  const opts=c=>S.cats.filter(k=>k.t==='S').map(k=>`<option value="${esc(k.id)}" ${k.id===c?'selected':''}>${esc(k.name)}</option>`).join('');
  const draw=()=>{const n=L.filter(o=>o.on).length;sh.innerHTML=`<div class="acts" style="margin:0 0 6px;align-items:center"><h2 style="margin:0">Pagamenti da importare</h2><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></div>
    <p class="sub" style="margin:0 0 8px">Controlla la categoria e togli la spunta a quelli che non vuoi. Quelli già importati non compaiono più.</p>
    ${L.map((o,i)=>`<div class="irow ${o.on?'':'off'}"><label class="check"><input type="checkbox" data-ion="${i}" ${o.on?'checked':''}><span><b>${esc(o.x.desc)}</b><small>${esc(new Date(o.x.d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short'}))} · ${esc(o.x.m)}</small></span></label><b class="ramt">−${f(o.x.amt)}</b><select data-icat="${i}" aria-label="Categoria">${opts(o.x.c)}</select></div>`).join('')}
    <div class="acts"><span></span><button type="button" class="btn p" id="idone">${n?`Aggiungi ${n}`:'Segna come visti'}</button></div>`};
  draw();
  sh.onsubmit=e=>e.preventDefault();
  sh.onchange=e=>{const t=e.target;if(t.dataset.ion!=null){L[+t.dataset.ion].on=t.checked;draw()}if(t.dataset.icat!=null)L[+t.dataset.icat].x.c=t.value};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='idone'){const ids=[];L.forEach((o,i)=>{if(o.on){const id='u'+Date.now()+'i'+i;ids.push(id);S.tx.push({...o.x,id})}});
      S.imp=[...(S.imp||[]),...L.map(o=>o.key)].slice(-2000);save();closeSheet();render();toast(ids.length?`${ids.length} pagamenti importati`:'Segnati come visti',ids.length?()=>{S.tx=S.tx.filter(z=>!ids.includes(z.id));save();render()}:null)}};
  $('#ov').classList.add('show')}

function openSheet(x){
  const ed=!!x;const lastM=S.tx.length?[...S.tx].sort((a,b)=>b.d.localeCompare(a.d))[0].m:S.methods[0];x=x||{t:'S',c:S.cats.find(k=>k.t==='S')?.id,d:TODAY,desc:'',amt:'',m:S.methods.includes(lastM)?lastM:S.methods[0],rec:false,nec:'N',note:''};const FV=ed?[]:favs();
  let t=x.t,c=x.c;
  const sh=$('#sheet');sh.onchange=null;$('#toast').classList.remove('show');
  const chips=()=>S.cats.filter(k=>k.t===t).map(k=>`<button type="button" data-c="${esc(k.id)}" class="${k.id===c?'on':''}">${ico(k)}${esc(k.name)}</button>`).join('');
  sh.innerHTML=`<div class="acts" style="margin:0 0 14px;align-items:center"><h2 style="margin:0">${ed?'Modifica movimento':'Nuovo movimento'}</h2><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></div>
  ${!ed&&S.imp&&S.imp.length?'<button type="button" class="btn sm ipay" id="ipay">Importa pagamenti Apple Pay</button>':''}
  ${ed?'':`<div class="f quick"><label for="fq">Scrivi veloce</label><input id="fq" autocomplete="off" autocapitalize="off" enterkeyhint="done" placeholder="Es. 35 benzina ieri"><div class="qprev" id="qp" aria-live="polite"></div></div>`}
  ${FV.length?`<div class="f"><label>Frequenti</label><div class="chips favs" id="fv">${FV.map((v,i)=>`<button type="button" data-fv="${i}">${ico(cat(v.c))}${esc(v.desc||cat(v.c).name)}${v.fix?` <small>${esc(f(v.amt))}</small>`:''}</button>`).join('')}</div></div>`:''}
  <div class="seg" id="st" style="margin-bottom:14px"><button type="button" data-t="S" class="${t==='S'?'on':''}">Spesa</button><button type="button" data-t="E" class="${t==='E'?'on':''}">Entrata</button></div>
  <div class="f"><label for="fa">Importo (€)</label><input class="amtin" id="fa" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${x.amt}" placeholder="0,00"></div>
  <div class="f"><label>Categoria</label><div class="chips" id="fc">${chips()}</div></div>
  <div class="f"><label for="fd">Descrizione</label><input id="fd" value="${esc(x.desc)}" placeholder="Es. Supermercato"></div>
  <div class="two"><div class="f"><label for="fdt">Data</label><input id="fdt" type="date" required value="${esc(x.d)}"></div>
  <div class="f"><label for="fm">Metodo</label><select id="fm">${S.methods.map(m=>`<option ${m===x.m?'selected':''}>${esc(m)}</option>`).join('')}</select></div></div>
  <div class="opts"><label class="check"><input type="checkbox" id="fr" ${x.rec?'checked':''}> Ricorrente</label>
  <div class="seg" id="fn"><button type="button" data-n="N" class="${x.nec==='N'?'on':''}">Necessaria</button><button type="button" data-n="D" class="${x.nec==='D'?'on':''}">Discrezionale</button></div></div>
  <div class="f" style="margin-top:12px"><label for="fno">Note</label><textarea id="fno" rows="2">${esc(x.note)}</textarea></div>
  <div class="acts">${ed?'<button type="button" class="btn r" id="fdel">Elimina</button>':'<span></span>'}<button class="btn p" type="submit">Salva</button></div>`;
  let nec=x.nec;
  const setT=nt=>{t=nt;sh.querySelectorAll('#st button').forEach(z=>z.classList.toggle('on',z.dataset.t===t))};
  const setC=nc=>{c=nc;$('#fc').innerHTML=chips()};
  const fill=o=>{if(o.t&&o.t!==t){setT(o.t);if(!o.c)setC(S.cats.find(k=>k.t===t)?.id)}if(o.c)setC(o.c);if(o.amt!=null)$('#fa').value=o.amt;if(o.desc!=null)$('#fd').value=o.desc;if(o.d)$('#fdt').value=o.d;if(o.m&&S.methods.includes(o.m))$('#fm').value=o.m;if(o.nec){nec=o.nec;sh.querySelectorAll('#fn button').forEach(z=>z.classList.toggle('on',z.dataset.n===nec))}};
  const fq=$('#fq');
  if(fq)fq.oninput=()=>{const v=fq.value.trim();if(!v){$('#qp').textContent='';return}const r=parseQuick(v);fill({...r,t:r.t||'S',desc:r.desc??'',d:r.d||TODAY,m:r.m||x.m});
    const dd=r.d&&r.d!==TODAY?new Date(r.d+'T12:00').toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'}):'oggi';
    $('#qp').innerHTML=`${t==='E'?'Entrata':'Spesa'} · ${esc(cat(c).name)} · <b>${r.amt?esc(f(r.amt)):'importo?'}</b> · ${esc(dd)}`};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='close')return closeSheet();
    if(b.id==='ipay')return pickPayFile();
    if(b.dataset.fv){const v=FV[+b.dataset.fv];fill({t:v.t,c:v.c,desc:v.desc,m:v.m,nec:v.nec,amt:v.fix?v.amt:''});sh.querySelectorAll('#fv button').forEach(z=>z.classList.toggle('on',z===b));if(!v.fix)$('#fa').focus();return}
    if(b.dataset.t){t=b.dataset.t;c=S.cats.find(k=>k.t===t)?.id;sh.querySelectorAll('#st button').forEach(z=>z.classList.toggle('on',z===b));$('#fc').innerHTML=chips()}
    if(b.dataset.c){c=b.dataset.c;sh.querySelectorAll('#fc button').forEach(z=>z.classList.toggle('on',z===b))}
    if(b.dataset.n){nec=b.dataset.n;sh.querySelectorAll('#fn button').forEach(z=>z.classList.toggle('on',z===b))}
    if(b.id==='fdel'){closeSheet();delTx(x.id)}};
  sh.onsubmit=e=>{e.preventDefault();const amt=Math.round(parseFloat($('#fa').value)*100)/100;if(!(amt>0)){$('#fa').focus();return}
    const o={id:ed?x.id:'u'+Date.now(),d:$('#fdt').value||TODAY,t,c,desc:$('#fd').value.trim(),amt,m:$('#fm').value,rec:$('#fr').checked,nec,note:$('#fno').value.trim()};
    if(ed)S.tx[S.tx.findIndex(z=>z.id===x.id)]=o;else S.tx.push(o);
    save();closeSheet();cy=+o.d.slice(0,4);cm=+o.d.slice(5,7)-1;render();toast(ed?'Movimento aggiornato':'Movimento salvato',null)};
  $('#ov').classList.add('show');setTimeout(()=>($('#fq')||$('#fa')).focus(),50);
}
function closeSheet(){const o=$('#ov');if(!o.classList.contains('show')||o.classList.contains('closing'))return;if(RM){o.classList.remove('show');return}o.classList.add('closing');setTimeout(()=>o.classList.remove('show','closing'),230)}
function delTx(id){const i=S.tx.findIndex(z=>z.id===id);if(i<0)return;const old=S.tx[i];S.tx.splice(i,1);save();render();toast('Movimento eliminato',()=>{S.tx.splice(i,0,old);save();render()})}
function go(step){if(isPro()||view==='impostazioni'||view==='obiettivi')return;if(view==='home'&&hm==='anno')cy+=step;else{cm+=step;if(cm<0){cm=11;cy--}if(cm>11){cm=0;cy++}}render(true,step>0?'l':'r')}

$('#add').onclick=()=>isPro()?openProAdd():openSheet();
$('#add2').onclick=()=>isPro()?openProAdd():openSheet();
$('#ov').onclick=e=>{if(e.target.id==='ov')closeSheet()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
$('#undo').onclick=()=>{if(undoFn)undoFn();undoFn=null;$('#toast').classList.remove('show')};
$('#prev').onclick=()=>go(-1);
$('#tprof').onclick=()=>openProfiles();
$('#hm').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.hm===hm)return;hm=b.dataset.hm;if(location.hash!=='#home'&&location.hash!=='')history.replaceState(null,'','#home');render(true)};
/* tieni premuto il titolo della Home per cambiarlo */
{let lp=null;const br=$('#brand');
  br.addEventListener('pointerdown',()=>{if(!isHome())return;clearTimeout(lp);lp=setTimeout(()=>{lp=null;if(navigator.vibrate)navigator.vibrate(10);openTitle()},550)});
  for(const ev of['pointerup','pointercancel','pointerleave'])br.addEventListener(ev,()=>clearTimeout(lp));
  br.addEventListener('contextmenu',e=>e.preventDefault())}
$('#next').onclick=()=>go(1);
addEventListener('hashchange',()=>{if(!goSec)scrollTo(0,0);render(true);document.body.classList.remove('navhide')});
addEventListener('resize',()=>{if(view==='obiettivi')goalLayout()});
let lastY=0;
addEventListener('scroll',()=>{const y=scrollY,b=document.body;b.classList.toggle('compact',y>24);b.classList.toggle('notitle',y>160);if(y>lastY+8&&y>120)b.classList.add('navhide');else if(y<lastY-8||y<60)b.classList.remove('navhide');if(Math.abs(y-lastY)>8)lastY=y},{passive:true});
document.addEventListener('click',e=>{if(chart&&chart.hover&&!e.target.closest('.fig')){chart.hover=null;drawChart()}});
/* swipe a sinistra su un movimento = elimina */
let sw=null,noClick=false;
$('#view').addEventListener('pointerdown',e=>{const t=e.target.closest('.txw .tx');if(!t||(e.pointerType==='mouse'&&e.button!==0))return;sw={el:t,x:e.clientX,y:e.clientY,dx:0,on:false,id:e.pointerId}});
$('#view').addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){if(dx<-10&&Math.abs(dx)>Math.abs(dy)*1.4){sw.on=true;try{sw.el.setPointerCapture(e.pointerId)}catch(_){}sw.el.classList.add('drag')}else if(Math.abs(dy)>10||dx>10){sw=null;return}}
  if(sw.on){sw.dx=Math.min(0,dx);sw.el.style.transform=`translateX(${sw.dx}px)`;sw.el.parentNode.classList.toggle('arm',sw.dx<-90)}});
const swEnd=()=>{if(!sw)return;const o=sw;sw=null;if(!o.on)return;noClick=true;setTimeout(()=>noClick=false,80);o.el.classList.remove('drag');
  if(o.dx<-90){o.el.style.transform='translateX(-105%)';setTimeout(()=>delTx(o.el.dataset.id),180)}else{o.el.style.transform='';o.el.parentNode.classList.remove('arm')}};
$('#view').addEventListener('pointerup',swEnd);$('#view').addEventListener('pointercancel',swEnd);
/* scorri la pagina a destra o sinistra = cambia mese */
let ts=null;
$('#view').addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('.txw,.fig,.scroll,input,textarea,select,.sw,.seg,.chips'))return ts=null;ts={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}},{passive:true});
$('#view').addEventListener('touchend',e=>{if(!ts)return;const dx=e.changedTouches[0].clientX-ts.x,dy=e.changedTouches[0].clientY-ts.y,dt=Date.now()-ts.t;ts=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2&&dt<700)go(dx<0?1:-1)},{passive:true});
$('#view').addEventListener('click',e=>{
  const rb=e.target.closest('[data-rok],[data-rskip],[data-rall]');if(rb)return recAct(rb);
  if(noClick)return;
  if(isPro()&&proClick(e))return;
  const tx=e.target.closest('.tx[data-id]');if(tx){openSheet(S.tx.find(x=>x.id===tx.dataset.id));return}
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.gid)return openGoal(b.dataset.gid);
  if(b.dataset.gnew)return openGoalEdit();
  if(b.dataset.tex){S.tex=b.dataset.tex;applyTheme();save();render()}
  if(b.dataset.f){ft=b.dataset.f;render()}
  if(b.dataset.md){S.mode=b.dataset.md;applyMode();save();render()}
  if(b.dataset.th){S.theme=b.dataset.th;applyTheme();save();render()}
  if(b.dataset.del){const i=S.cats.findIndex(c=>c.id===b.dataset.del),old=S.cats[i];S.cats.splice(i,1);save();render();toast(`Categoria “${old.name}” eliminata`,()=>{S.cats.splice(i,0,old);save();render()})}
  if(b.id==='addc'){const n=$('#nc').value.trim();if(!n){$('#nc').focus();return}S.cats.push({id:'c'+Date.now(),name:n,t:$('#nt').value,budget:0});save();render();toast('Categoria aggiunta',null)}
  if(b.id==='reset'){const old=S;S=blank();S.theme=old.theme;S.mode=old.mode;S.tex=old.tex;S.pinAsked=old.pinAsked;save();render();toast('Profilo azzerato',()=>{S=old;save();render()})}
  if(b.id==='biotog'){if(bioRec()){try{localStorage.removeItem(FK)}catch(e){}render();toast('Face ID disattivato',null)}else bioEnable()}
  if(b.id==='pintog'){if(pinRec())showLock('verify',()=>{try{localStorage.removeItem(PK);localStorage.removeItem(FK)}catch(e){}hideLock();toast('PIN disattivato',null)},hideLock);else showLock('create',null,hideLock)}
  if(b.id==='pinchg')showLock('verify',()=>showLock('create',null,hideLock),hideLock);
  if(b.id==='exp')exportBackup();
  if(b.id==='imp')$('#impf').click();
  if(b.id==='ipay2')pickPayFile();
  if(b.id==='wipe'){const old=S.tx;S.tx=[];save();render();toast('Movimenti cancellati',()=>{S.tx=old;save();render()})}
});
$('#view').addEventListener('toggle',e=>{const t=e.target;if(t.dataset&&t.dataset.sx){t.open?sxOpen.add(t.dataset.sx):sxOpen.delete(t.dataset.sx);return}const d=t.closest&&t.closest('[data-acc]');if(d)accOpen[d.dataset.acc]=d.open},true);
$('#view').addEventListener('input',e=>{
  if(e.target.id==='q'){q=e.target.value;const p=e.target.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p)}
});
$('#view').addEventListener('change',e=>{
  const el=e.target;
  if(isPro()&&proChange(el))return;
  if(el.id==='tcol'){S.theme='custom';S.tcol=el.value;applyTheme();save();render();return}
  if(el.id==='impf'&&el.files[0]){importBackup(el.files[0]);el.value=''}
  if(el.dataset.b){const c=S.cats.find(k=>k.id===el.dataset.b);c.budget=Math.max(0,parseFloat(el.value)||0);save();render()}
  if(el.id==='saldo'){S.saldo=parseFloat(el.value)||0;save();render()}
  if(el.id==='goal'){S.goal=Math.max(0,parseFloat(el.value)||0);save();render()}
});
/* ---------- Face ID (passkey sul dispositivo) ---------- */
const FK='budget-familiare-faceid';let bioAvail=false,bioWhy='Verifico se Face ID è disponibile…';
function bioRec(){try{return JSON.parse(localStorage.getItem(FK))}catch(e){return null}}
{const done=(v,why)=>{bioAvail=v;bioWhy=why||'';if(view==='impostazioni'&&!locked)render()};
  if(window.top!==window)bioWhy='Non disponibile nell\'anteprima: funziona nell\'app installata dal tuo indirizzo GitHub';
  else if(!window.PublicKeyCredential||!navigator.credentials)bioWhy='Questo browser non supporta Face ID per le web app: aggiorna iOS';
  else PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(v=>done(!!v,v?'':'iPhone non lo permette: controlla che Face ID sia attivo in Impostazioni → Face ID e codice')).catch(()=>done(false,'iPhone non ha risposto alla verifica di Face ID'))}
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function bioEnable(){
  try{const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Gruzzolo',id:location.hostname},user:{id:rnd(16),name:'Gruzzolo',displayName:'Gruzzolo'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,attestation:'none'}});
    localStorage.setItem(FK,JSON.stringify({id:b64(c.rawId)}));render();toast('Face ID attivato',null)}
  catch(e){toast(e&&e.name==='NotAllowedError'?'Face ID annullato':'Face ID non disponibile qui',null)}}
async function bioUnlock(){const r=bioRec();if(!r)return;
  try{await navigator.credentials.get({publicKey:{challenge:rnd(32),rpId:location.hostname,allowCredentials:[{type:'public-key',id:ub64(r.id),transports:['internal']}],userVerification:'required',timeout:60000}});
    fails=0;hideLock()}
  catch(e){msg('Face ID non riuscito: usa il PIN')}}

/* ---------- PIN ---------- */
function pinRec(){try{return JSON.parse(localStorage.getItem(PK))}catch(e){return null}}
async function pinHash(pin,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},k,256))}
const LK=$('#lock');let lmode='',entry='',first='',after=null,back=null,fails=0,waitUntil=0,hiddenAt=0;
const TITLES={unlock:'Inserisci il PIN',create:'Scegli un PIN di 4 cifre',confirm:'Ripeti il PIN',verify:'Inserisci il PIN attuale'};
function showLock(mode,cb,bk){
  locked=true;lmode=mode;entry='';after=cb||null;back=bk||null;$('#view').innerHTML='';LK.hidden=false;document.body.classList.add('locked');
  if(mode==='ask'){LK.innerHTML=`<div class="lk-in">
    <div class="lk-logo" aria-hidden="true">${logo()}</div>
    <h1>Gruzzolo</h1>
    <p class="lk-msg">Vuoi proteggere l'app con un PIN di 4 cifre?<br>Ti verrà chiesto ogni volta che la apri.</p>
    <div class="lk-choice"><button type="button" class="lk-yes" id="lyes">Sì, imposta un PIN</button><button type="button" class="lk-no" id="lno">No, entra senza PIN</button></div>
    <p class="lk-note">Puoi cambiare idea quando vuoi in Profilo → Sicurezza.</p></div>`;return}
  const canCancel=!!back;
  LK.innerHTML=`<div class="lk-in">
    <div class="lk-logo" aria-hidden="true">${logo()}</div>
    <h1>Gruzzolo</h1>
    <p class="lk-msg" id="lmsg" aria-live="polite">${TITLES[mode]}</p>
    ${mode==='unlock'&&bioRec()?'<button type="button" class="lk-bio" id="lbio"><svg class="ic" aria-hidden="true"><use href="#i-face"/></svg>Sblocca con Face ID</button>':''}
    <div class="lk-dots" id="ldots">${'<i></i>'.repeat(4)}</div>
    <div class="lk-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-k="${n}">${n}</button>`).join('')}<span></span><button type="button" data-k="0">0</button><button type="button" data-k="del" aria-label="Cancella cifra">⌫</button></div>
    <div class="lk-links">${mode==='unlock'?'<button type="button" id="lforgot">PIN dimenticato?</button>':''}${canCancel?'<button type="button" id="lcancel">Annulla</button>':''}</div>
  </div>`;
}
function hideLock(){locked=false;LK.hidden=true;LK.innerHTML='';document.body.classList.remove('locked');render(true)}
function dots(err){const d=[...LK.querySelectorAll('#ldots i')];d.forEach((x,i)=>x.classList.toggle('on',i<entry.length));if(err){const w=$('#ldots');w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake')}}
function msg(t){$('#lmsg').textContent=t}
async function digit(k){
  if(Date.now()<waitUntil){msg(`Troppi tentativi: riprova tra ${Math.ceil((waitUntil-Date.now())/1000)} secondi`);return}
  if(k==='del'){entry=entry.slice(0,-1);dots();return}
  if(entry.length>=4)return;entry+=k;dots();if(entry.length<4)return;
  const pin=entry;
  if(lmode==='create'){first=pin;lmode='confirm';entry='';setTimeout(()=>{msg(TITLES.confirm);dots()},150);return}
  if(lmode==='confirm'){
    if(pin!==first){lmode='create';entry='';msg('I due PIN non coincidono. Scegline uno di nuovo');dots(true);return}
    const salt=crypto.getRandomValues(new Uint8Array(16));
    try{localStorage.setItem(PK,JSON.stringify({salt:b64(salt),hash:await pinHash(pin,salt)}))}catch(e){}
    S.pinAsked=true;save();hideLock();toast('PIN impostato',null);return}
  const rec=pinRec();
  if(rec&&await pinHash(pin,ub64(rec.salt))===rec.hash){fails=0;const cb=after;if(cb){after=null;entry='';cb()}else hideLock();return}
  fails++;entry='';dots(true);
  if(fails>=5){waitUntil=Date.now()+30000;fails=0;msg('Troppi tentativi: riprova tra 30 secondi')}else msg('PIN errato');
}
/* tastierino: la cifra entra appena il dito tocca, senza aspettare il click */
LK.addEventListener('pointerdown',e=>{const b=e.target.closest('.lk-pad [data-k]');if(!b||e.button>0)return;e.preventDefault();b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),140);digit(b.dataset.k)});
LK.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){if(e.detail===0)digit(b.dataset.k);return}
  if(b.id==='lbio'){bioUnlock();return}
  if(b.id==='lyes')showLock('create',null,()=>showLock('ask'));
  if(b.id==='lno'){S.pinAsked=true;save();hideLock()}
  if(b.id==='lcancel'&&back)back();
  if(b.id==='lforgot'){LK.querySelector('.lk-in').innerHTML=`<div class="lk-logo" aria-hidden="true">${logo()}</div><h1>PIN dimenticato</h1><p class="lk-msg">Il PIN non si può recuperare. Puoi azzerare l'app: tutti i dati su questo telefono verranno cancellati. Potrai poi ripristinarli da un backup.</p><div class="lk-links"><button type="button" id="lback">Annulla</button><button type="button" id="lwipe" class="danger">Cancella tutto</button></div>`}
  if(b.id==='lback')showLock('unlock');
  if(b.id==='lwipe'){try{localStorage.removeItem(PK);localStorage.removeItem(FK);for(const p of META.list)localStorage.removeItem(pkey(p.id));localStorage.removeItem(PM)}catch(e){}const th=S.theme,md=S.mode;META={active:'p1',list:[{id:'p1',name:'',photo:'',title:''}]};S=blank();S.theme=th;S.mode=md;S.pinAsked=true;save();hideLock();toast('App azzerata',null)}
});
document.addEventListener('keydown',e=>{if(!locked||!LK.querySelector('.lk-pad'))return;if(/^[0-9]$/.test(e.key))digit(e.key);if(e.key==='Backspace')digit('del')});
document.addEventListener('visibilitychange',()=>{
  if(!pinRec())return;
  if(document.hidden){hiddenAt=Date.now();document.body.classList.add('cover')}
  else{document.body.classList.remove('cover');if(!locked&&Date.now()-hiddenAt>30000)showLock('unlock')}
});
if(pinRec())showLock('unlock');else if(!S.pinAsked)showLock('ask');else render(true);
{const sp=$('#splash');if(sp){
  const end=()=>{sp.classList.add('gone');setTimeout(()=>sp.remove(),450)};
  if(RM)setTimeout(end,150);
  else if(locked)setTimeout(end,500);
  else setTimeout(()=>{const to=$('.top .bl');
    if(locked||!to||!to.offsetWidth)return end();
    // il sacchetto vola al suo posto nell'intestazione
    const L=sp.querySelector('.sp-logo'),a=L.getBoundingClientRect(),b=to.getBoundingClientRect();
    L.style.transform=`translate(${b.left+b.width/2-(a.left+a.width/2)}px,${b.top+b.height/2-(a.top+a.height/2)}px) scale(${b.width/a.width})`;
    sp.classList.add('fly');setTimeout(()=>{sp.remove();to.classList.add('land')},680)},1550)}}
}

if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&window.top===window){navigator.serviceWorker.register('sw.js').catch(()=>{})}
