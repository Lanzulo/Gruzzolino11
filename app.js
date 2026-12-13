
{
const K='budget-familiare-v1';
const APPV='3.4.0';
const pad=n=>String(n).padStart(2,'0');
const now=new Date(),TY=now.getFullYear(),TM=now.getMonth(),TD=now.getDate();
const ymd=(y,m,d)=>`${y}-${pad(m+1)}-${pad(d)}`;
const TODAY=ymd(TY,TM,TD);
const MESI=['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
const MC=MESI.map(m=>m.slice(0,3));
const EUR=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
const EUR0=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
let HID=false;const HIDM={};
const f=v=>HID?'•••• €':EUR.format(v),f0=v=>HID?'•••• €':EUR0.format(v),pc=v=>Math.round(v*100)+'%';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const $=s=>document.querySelector(s);

const CATS=[['casa','Casa e affitto/mutuo','S',0],['spesa','Spesa/Alimentari','S',0],['fuori','Uscite fuori','S',0],['gpl','GPL/Benzina','S',0],['auto','Auto','S',0],['salute','Salute','S',0],['assic','Assicurazioni','S',0],['abbon','Abbonamenti','S',0],['shop','Shopping','S',0],['viaggi','Viaggi','S',0],['regali','Regali','S',0],['impr','Spese impreviste','S',0],['altroS','Altro','S',0],['stip','Stipendio','E',0],['bonus','Bonus','E',0],['rimb','Rimborso','E',0],['vend','Vendite','E',0],['altroE','Altro','E',0]].map(([id,name,t,budget])=>({id,name,t,budget}));
const THEMES=[['menta','Menta','#b8f5d0','#123726','#17915a'],['cielo','Cielo','#bfe0ff','#0f2b45','#2a74c9'],['pesca','Pesca','#ffd2b5','#44220d','#d9622a'],['lavanda','Lavanda','#ddd3ff','#251b4b','#6a52d4'],['limone','Limone','#f4e98a','#373210','#a88a00']];
const METHODS=['Carta di debito','Bonifico','Contanti','PayPal/Wallet','Altro'];

const blank=()=>({saldo:0,goal:0,cats:CATS.map(c=>({...c})),methods:[...METHODS],tx:[],goals:[],tex:'foglie'});
/* ---------- Gruzzolo Pro: profilo partita IVA collegato a un profilo personale ----------
   Le funzioni usano S, META, render… definiti più sotto. */
const CARD='<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".55" stop-color="#121212"/><stop offset="1" stop-color="#050505"/></linearGradient><linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient></defs><g transform="rotate(-10 30 32)"><rect x="5" y="15" width="48" height="32" rx="6" fill="url(#pc)" stroke="#3a3a3a"/><rect x="5" y="22" width="48" height="5" fill="#000" opacity=".5"/><rect x="11" y="31" width="9" height="7" rx="1.8" fill="url(#pk)"/><path d="M11 42h14M28 42h8" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/></g><circle cx="49" cy="45" r="11" fill="url(#pk)" stroke="#000" stroke-opacity=".4"/><circle cx="49" cy="45" r="7" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="1.4"/></svg>';
const isPro=()=>S.type==='pro';
const r2=n=>Math.round(n*100)/100;
/* valori di riferimento: si cambiano nelle impostazioni */
/* valori 2026: INPS circolari 8/2026 e 14/2026, Inarcassa (minimi 2026, maternità provvisoria) */
const VALY=2026,OLDV={minimale:18555,fixArt:4460.64,fixCom:4549.70};
const PSET={regime:'forf',coef:78,aliq:15,inps:'gs',gs:26.07,minimale:18808,fixArt:4521.36,fixCom:4611.64,rateArt:24,rateCom:24.48,sogl1:56224,rid35:false,acc1:50,ordPct:30,saldoTasse:0,prevImp:'',prevAccImp:0,prevInps:'',prevAccInps:0,
  incSog:14.5,incSogMin:2785,incInt:4,incIntMin:850,incMat:65.5,inc35:false,incRate:'2',valY:VALY};
const proBlank=link=>({type:'pro',link,since:TODAY,tx:[],cats:[],methods:[],goals:[],set:{...PSET},ptheme:'carbonio',clients:[],invoices:[],expenses:[],payments:[],dueOv:{},dueD:{},pinAsked:true});
function proFix(s){for(const k of['clients','invoices','expenses','payments','goals'])if(!Array.isArray(s[k]))s[k]=[];if(s.set&&s.set.valY==null)s.set.valY=2025;s.set={...PSET,...(s.set||{})};if(!s.dueOv)s.dueOv={};if(!s.dueD)s.dueD={};if(!s.ptheme)s.ptheme='carbonio';if(!s.since)s.since=TODAY;return s}
const PTH={carbonio:{n:'Damasco',nl:'Diamante',acc:['#a99bff','#a99bff'],bg:['#f1f3f6','#050505'],ink:['#1a1f27','#eef0f2'],mute:['#5d6573','#a3a7ad'],line:['#dde2e9','#1f1f1f'],panel:['#ffffff','#0e0e0e'],track:['#e3e7ed','#1c1c1c']},
  oro:{n:'Oro',nl:'Oro',acc:['#e2bd62','#e2bd62'],bg:['#f6f2e9','#0b0906'],ink:['#2a2418','#f3ede0'],mute:['#6e6a62','#b3a993'],line:['#e4e0d6','#2a2418'],panel:['#fffdf8','#14100a'],track:['#ebe7de','#2a2216']},
  titanio:{n:'Titanio',nl:'Titanio',acc:['#c9d1d9','#c9d1d9'],bg:['#eef0f2','#101214'],ink:['#1d2126','#eef1f4'],mute:['#5f666e','#a2a9b1'],line:['#dde1e5','#262a2f'],panel:['#ffffff','#171a1d'],track:['#e2e6ea','#262a2f']}};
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
  st.setProperty('--diam',diamond());st.setProperty('--dmsc',damasco(c));st.setProperty('--tiw',tib(255,.05));st.setProperty('--tib',tib(60,.05));st.setProperty('--guw',guill(255,.045));st.setProperty('--gub',guill(120,.07))}

/* Texture Pro (3.3.1): disegnate per ripetersi senza giunte (bordi che combaciano, grana "stitch").
   L'Oro invece è una tela lunga che il riquadro taglia alla sua altezza, con una sfumatura in fondo. */
const svgU=(W,H,defs,body)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'><defs>${defs}</defs>${body}</svg>`)}")`;
const grainF=(id,seed,[r,g,b],a,f=1.6)=>`<filter id='${id}' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 ${a} -${(a*.42).toFixed(3)}'/></filter>`;
/* Titanio: righe orizzontali appena mosse, grana in una fascia sì e una no. Riquadro 600x420 */
const TIB={};
function tib(v,op){const k=v+'-'+op;if(TIB[k])return TIB[k];const W=600,H=420,sp=6,N=H/sp,dk=v>128,P=Math.PI*2;
  const yy=(x,n)=>n*sp+.8*Math.sin(P*(2*x/W+19*n/N))+.5*Math.sin(P*(5*x/W-11*n/N));
  const line=n=>{let p='';for(let x=0;x<=W;x+=10)p+=(x?'L':'M')+x+' '+yy(x,n).toFixed(2);return p};
  let d='',bands='';for(let n=-1;n<N+2;n++)d+=line(n);
  for(let n=-2;n<N+2;n+=2){let back='';for(let x=W;x>=0;x-=10)back+='L'+x+' '+yy(x,n+1).toFixed(2);bands+=line(n)+back+'Z'}
  return TIB[k]=svgU(W,H,grainF('g',4,dk?[.85,.92,1]:[.12,.16,.22],dk?.22:.18)+`<mask id='m'><path d='${bands}' fill='white'/></mask>`,
    `<rect width='${W}' height='${H}' filter='url(#g)' mask='url(#m)'/><path d='${d}' fill='none' stroke='rgb(${v},${v},${v})' stroke-opacity='${op*2.2}' stroke-width='.5'/>`)}
/* Oro guilloché: cerchi ondulati con il centro molto a sinistra, così le linee scendono quasi dritte.
   Tela 600x2200, si vede a 471 px di larghezza e non si ripete; negli ultimi 600 px sfuma */
const GUI={};
function guill(v,op){const k=v+'-'+op;if(GUI[k])return GUI[k];const W=600,H=2200,cx=-2500,cy=1100,dk=v>128;
  const ring=r=>{const a0=-Math.asin(Math.min(1,(cy+20)/r)),a1=Math.asin(Math.min(1,(H-cy+20)/r)),N=220;let p='';
    for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,s=a*r,rr=r+6*Math.sin(s/33.4+r*.035)+2.5*Math.sin(s/13-r*.02);p+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)}return p};
  const rmax=Math.hypot(W-cx,Math.max(cy,H-cy))+30;let d='',bands='';
  for(let r=-cx-30,n=0;r<rmax;r+=8,n++){d+=ring(r);if(n%2===0)bands+=ring(r+4)}
  const fade=`<linearGradient id='fg' x1='0' y1='0' x2='0' y2='1'><stop offset='${((H-600)/H).toFixed(3)}' stop-color='white'/><stop offset='1' stop-color='white' stop-opacity='0'/></linearGradient><mask id='fm'><rect width='${W}' height='${H}' fill='url(#fg)'/></mask>`;
  return GUI[k]=svgU(W,H,grainF('g',9,dk?[1,.93,.78]:[.35,.27,.1],dk?.22:.18)+fade+`<mask id='m'><path d='${bands}' fill='none' stroke='white' stroke-width='8'/></mask>`,
    `<g mask='url(#fm)'><rect width='${W}' height='${H}' filter='url(#g)' mask='url(#m)'/><path d='${d}' fill='none' stroke='rgb(${v},${v},${v})' stroke-opacity='${op*2.2}' stroke-width='.6'/></g>`)}
/* Damasco: venature dell'acciaio damasco nel colore del tema, grana in una fascia sì e una no. Riquadro 520x460 */
const DMS={};
function damasco(col='#ffffff'){if(DMS[col])return DMS[col];const [cr,cg,cb]=hx(col).map(x=>(x/255).toFixed(3));const N=60,t=Array.from({length:N},(_,i)=>i%5===4?1:0).join(' '),bd=Array.from({length:N},(_,i)=>Math.floor(i/5)%2).join(' '),vo=col==="#ffffff"?.1:.13,ga=.34;
  return DMS[col]=svgU(520,460,`<filter id='f' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.008 .02' numOctaves='3' seed='7' stitchTiles='stitch' result='t'/><feComponentTransfer in='t' result='v'><feFuncR type='table' tableValues='${t}'/></feComponentTransfer><feColorMatrix in='v' values='0 0 0 0 ${cr}  0 0 0 0 ${cg}  0 0 0 0 ${cb}  ${vo} 0 0 0 0' result='vein'/><feComponentTransfer in='t' result='b'><feFuncR type='discrete' tableValues='${bd}'/></feComponentTransfer><feColorMatrix in='b' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0' result='bm'/><feTurbulence type='fractalNoise' baseFrequency='1.6' numOctaves='2' seed='9' stitchTiles='stitch' result='n'/><feColorMatrix in='n' values='0 0 0 0 ${cr}  0 0 0 0 ${cg}  0 0 0 0 ${cb}  0 0 0 ${ga} -${(ga*.42).toFixed(3)}' result='g'/><feComposite in='g' in2='bm' operator='in' result='gb'/><feMerge><feMergeNode in='gb'/><feMergeNode in='vein'/></feMerge></filter>`,
    `<rect width='520' height='460' filter='url(#f)'/>`)}
/* Diamante: sfaccettature argento su una maglia che si ripete, qualche riflesso iridescente. Riquadro 480x480 */
let DIAM='';
function diamond(){if(DIAM)return DIAM;let sd=21;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,T=480,n=6,c=T/n,J=[];
  for(let i=0;i<n;i++){J[i]=[];for(let j=0;j<n;j++)J[i][j]=[(R()-.5)*.64*c,(R()-.5)*.64*c]}
  const P=(i,j)=>{const [dx,dy]=J[(i%n+n)%n][(j%n+n)%n];return[i*c+dx,j*c+dy]},tri=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],m=[(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4];
    for(let e=0;e<4;e++){const v=R(),col=v<.07?['#ffd9f0','#d9f4ff','#fff3c9','#dcffe9'][Math.floor(R()*4)]:v<.55?'#ffffff':'#90a0b4',op=col==='#90a0b4'?.03+R()*.06:.05+R()*.17;tri.push([q[e],q[(e+1)%4],m,col,op])}}
  let b='';for(const ox of[-T,0,T])for(const oy of[-T,0,T])for(const[p,q,m,col,op]of tri){const X=[p[0]+ox,q[0]+ox,m[0]+ox],Y=[p[1]+oy,q[1]+oy,m[1]+oy];
    if(Math.max(...X)<0||Math.min(...X)>T||Math.max(...Y)<0||Math.min(...Y)>T)continue;
    b+=`<path d='M${X[0].toFixed(1)} ${Y[0].toFixed(1)}L${X[1].toFixed(1)} ${Y[1].toFixed(1)}L${X[2].toFixed(1)} ${Y[2].toFixed(1)}Z' fill='${col}' fill-opacity='${op.toFixed(3)}' stroke='#ffffff' stroke-opacity='.35' stroke-width='.5'/>`}
  for(let i=0;i<18;i++)b+=`<circle cx='${(R()*T).toFixed(0)}' cy='${(R()*T).toFixed(0)}' r='${(.6+R()*.8).toFixed(1)}' fill='white' fill-opacity='.9'/>`;
  return DIAM=svgU(T,T,'',b)}

/* ---------- profilo personale collegato ---------- */
const plink=(s=S)=>META.list.find(p=>p.id===s.link&&!p.type);
function withLinked(fn){const p=plink();if(!p)return false;const s=loadS(p.id);fn(s);try{localStorage.setItem(pkey(p.id),JSON.stringify(s));return true}catch(e){toast('Memoria del telefono piena',null);return false}}
function ensureCat(s,id,name,t){if(!s.cats.some(c=>c.id===id))s.cats.push({id,name,t,budget:0})}

/* ---------- calcoli ---------- */
const dsh=d=>new Date(d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short'});
const dlg=d=>new Date(d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
const addD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return ymd(x.getFullYear(),x.getMonth(),x.getDate())};
const PCF=s=>s.inps==='art'?{fix:+s.fixArt,rate:+s.rateArt}:{fix:+s.fixCom,rate:+s.rateCom};
/* parte di un incasso che conta come compenso: il bollo riaddebitato sì (AdE risposta 428/2022);
   l'integrativo Inarcassa no (di norma: da verificare con il commercialista) */
const isInc=()=>S.set.inps==='inc';
const invBase=i=>r2(i.amount-(isInc()?(+i.riv||0):0));
const incK=()=>S.set.inc35?.5:1;
/* divide un incasso in imposta, contributi e netto. integ = integrativo Inarcassa pagato dal cliente */
function pSplit(amt,d,excl,integ=0){const s=S.set;
  if(s.regime==='ord'){const imp=r2((amt+integ)*s.ordPct/100);return{imp,inps:0,inpsV:0,net:r2(amt+integ-imp)}}
  const red=amt*s.coef/100;let v=0,fx=0;
  if(s.inps==='gs')v=red*s.gs/100;
  else if(s.inps==='inc')v=red*s.incSog*incK()/100;
  else{const y=d.slice(0,4),prev=S.invoices.filter(i=>i.paidOn&&i.paidOn.slice(0,4)===y&&i.id!==excl&&i.paidOn<=d).reduce((t,i)=>t+invBase(i)*s.coef/100,0),m=+s.minimale||1,k=s.rid35?.65:1,{fix,rate}=PCF(s),t1=+s.sogl1||56224;
    fx=fix*k*(Math.min(prev+red,m)-Math.min(prev,m))/m;v=((Math.max(0,prev+red-m)-Math.max(0,prev-m))*rate/100+(Math.max(0,prev+red-t1)-Math.max(0,prev-t1))/100)*k}
  const imp=Math.max(0,red-v-fx)*s.aliq/100;integ=r2(integ);
  return{imp:r2(imp),inps:r2(v+fx+integ),inpsV:r2(v),int:integ,base:r2(amt),net:r2(amt+integ-imp-v-fx-integ)}}
const pTaxIn=()=>S.invoices.reduce((t,i)=>t+(i.paidOn&&i.split?i.split.imp+i.split.inps:0),0);
const pBox=()=>r2((+S.set.saldoTasse||0)+pTaxIn()-S.payments.reduce((t,p)=>t+p.amt,0));
function pYear(y){const l=S.invoices.filter(i=>i.paidOn&&i.paidOn.startsWith(String(y))&&i.split);return{imp:l.reduce((t,i)=>t+i.split.imp,0),inps:l.reduce((t,i)=>t+(S.set.inps==='gs'?i.split.inps:(i.split.inpsV||0)),0),sog:l.reduce((t,i)=>t+(i.split.inpsV||0),0),int:l.reduce((t,i)=>t+(i.split.int||0),0),inc:l.reduce((t,i)=>t+(i.split.base!=null?i.split.base:invBase(i)),0)}}
/* una scadenza che cade di sabato o domenica passa al lunedì */
const wkShift=d=>{const w=new Date(d+'T12:00').getDay();return w===6?addD(d,2):w===0?addD(d,1):d};
/* minimi Inarcassa dell'anno: 2 rate (30/6, 30/9) o 6 rate bimestrali (feb-dic) */
const incMin=()=>{const s=S.set,k=s.inc35?1/3:1;return{sog:r2(s.incSogMin*k),int:r2(s.incIntMin*k),mat:+s.incMat||0}};
/* scadenze F24 dell'anno Y: saldo dell'anno prima e acconti (metodo storico) */
function dues(Y,deep){const s=S.set,out=[],yp=Y-1;if(s.regime==='ord')return out;
  const add=(key,d0,label,kind,est)=>{est=r2(Math.max(0,est));const p=S.payments.find(x=>x.key===key),ov=S.dueOv[key],dl=wkShift(d0),dd=(S.dueD||{})[key];if(!p&&!(est>0)&&ov==null)return;out.push({key,d:dd||dl,dl,d0,mv:!!dd&&dd!==dl,label,kind,est,amt:p?p.amt:ov!=null?ov:est,paid:p,y:Y})};
  const prevImp=yp===TY-1&&s.prevImp!==''?+s.prevImp:pYear(yp).imp,prevInps=yp===TY-1&&s.prevInps!==''?+s.prevInps:pYear(yp).inps;
  const accOf=kind=>{if(yp<TY){const l=S.payments.filter(p=>p.key&&p.key.startsWith(kind+'-acc')&&p.key.endsWith('-'+yp));return l.length?l.reduce((t,p)=>t+p.amt,0):yp===TY-1?+(kind==='imp'?s.prevAccImp:s.prevAccInps)||0:0}
    return deep?0:dues(yp,1).filter(i=>i.key.startsWith(kind+'-acc')).reduce((t,i)=>t+i.amt,0)};
  add(`imp-saldo-${yp}`,`${Y}-06-30`,`Imposta: saldo ${yp}`,'imp',prevImp-accOf('imp'));
  if(prevImp>257.52){add(`imp-acc1-${Y}`,`${Y}-06-30`,`Imposta: 1° acconto ${Y}`,'imp',prevImp*s.acc1/100);add(`imp-acc2-${Y}`,`${Y}-11-30`,`Imposta: 2° acconto ${Y}`,'imp',prevImp*(100-s.acc1)/100)}
  else if(prevImp>51.65)add(`imp-acc2-${Y}`,`${Y}-11-30`,`Imposta: acconto unico ${Y}`,'imp',prevImp);
  if(s.inps==='inc'){const M=incMin(),tot=M.sog+M.int+M.mat;
    if(s.incRate==='6')[[`${Y}-02-28`],[`${Y}-04-30`],[`${Y}-06-30`],[`${Y}-08-31`],[`${Y}-10-31`],[`${Y}-12-31`]].forEach(([d],n)=>add(`inc-min${n+1}-${Y}`,d,`Inarcassa: rata ${n+1} di 6 minimi ${Y}`,'inps',tot/6));
    else{const m2=Math.min(20,M.mat);add(`inc-min1-${Y}`,`${Y}-06-30`,`Inarcassa: 1ª rata minimi ${Y}`,'inps',(M.sog+M.int)/2+M.mat-m2);add(`inc-min2-${Y}`,`${Y}-09-30`,`Inarcassa: 2ª rata minimi ${Y}`,'inps',(M.sog+M.int)/2+m2)}
    const py=pYear(yp),cg=yp===TY-1&&s.prevInps!==''?+s.prevInps:Math.max(0,py.sog-M.sog)+Math.max(0,py.int-M.int);
    if(yp>=+String(S.since).slice(0,4)||cg>0)add(`inc-cong-${yp}`,`${Y}-12-31`,`Inarcassa: conguaglio ${yp}`,'inps',cg);
    return out}
  const nm='INPS',pct=s.inps==='gs'?'':' (a percentuale)';
  if(s.inps!=='gs'){const q=PCF(s).fix*(s.rid35?.65:1)/4;[[`${Y}-05-16`,1],[`${Y}-08-20`,2],[`${Y}-11-16`,3],[`${Y+1}-02-16`,4]].forEach(([d,n])=>add(`inps-fix${n}-${Y}`,d,`${nm}: ${n}ª rata fissa ${Y}`,'inps',q))}
  add(`inps-saldo-${yp}`,`${Y}-06-30`,`${nm}: saldo ${yp}${pct}`,'inps',prevInps-accOf('inps'));
  add(`inps-acc1-${Y}`,`${Y}-06-30`,`${nm}: 1° acconto ${Y}${pct}`,'inps',prevInps*.4);
  add(`inps-acc2-${Y}`,`${Y}-11-30`,`${nm}: 2° acconto ${Y}${pct}`,'inps',prevInps*.4);
  return out}
function pDueList(){const m=new Map();for(const i of[...dues(TY-1),...dues(TY),...dues(TY+1)])if(i.paid||i.d>=S.since)m.set(i.key,i);return[...m.values()].sort((a,b)=>a.d.localeCompare(b.d)||a.key.localeCompare(b.key))}
function nextNum(){const y=String(TY);let n=0;for(const i of S.invoices){const m=String(i.num).match(/^(\d+)\s*\/\s*(\d{4})$/);if(m&&m[2]===y)n=Math.max(n,+m[1])}return`${n+1}/${y}`}
const FREQ=[[0,'No'],[1,'Ogni mese'],[2,'Ogni 2 mesi'],[3,'Ogni 3 mesi'],[6,'Ogni 6 mesi'],[12,'Ogni anno']];
function pToIssue(){const ym=TODAY.slice(0,7);return S.clients.filter(c=>c.freq>0&&(+c.amount>0||+c.rate>0)).map(c=>{let nx=ym;if(c.last){const y=+c.last.slice(0,4),m=+c.last.slice(5,7)-1+c.freq;nx=`${y+Math.floor(m/12)}-${pad(m%12+1)}`}return{c,ym:nx,d:`${nx}-${pad(Math.min(+c.day||1,28))}`}}).filter(o=>o.d<=TODAY)}

/* il bollo riaddebitato conta come compenso; con Inarcassa l'integrativo 4% va tutto nel salvadanaio */
function invSplit(inv,d){const ig=isInc()?(+inv.riv||0):0,sp=pSplit(invBase(inv),d,inv.id,ig);sp.net=r2(inv.amount-sp.imp-sp.inps);return sp}
/* ---------- incasso: entrata nel personale + giroconto al conto tasse ---------- */
function pPay(inv,d){const sp=invSplit(inv,d),tid='u'+Date.now(),gid='r'+Date.now();inv.paidOn=d;inv.split=sp;
  const ok=withLinked(s=>{ensureCat(s,'lavoro','Lavoro (fatture)','E');s.tx.push({id:tid,d,t:'E',c:'lavoro',desc:`Fattura ${inv.num}${inv.client?' · '+inv.client:''}`,amt:inv.amount,m:'Bonifico',rec:false,nec:'N',note:'',pro:META.active});
    if(sp.imp+sp.inps>0)(s.gir=s.gir||[]).push({id:gid,d,a:r2(sp.imp+sp.inps),desc:`Tasse fattura ${inv.num}`,pro:META.active})});
  if(ok){inv.txId=tid;inv.girId=gid}save();return ok}
function pUnpay(inv){withLinked(s=>{s.tx=s.tx.filter(x=>x.id!==inv.txId);s.gir=(s.gir||[]).filter(x=>x.id!==inv.girId)});for(const k of['paidOn','split','txId','girId'])delete inv[k];save()}

/* ---------- pagine ---------- */
let pft='todo';const PFT=[['todo','Da incassare'],['paid','Incassate'],['exp','Spese'],['cli','Clienti']];
const PTP={panoramica:'Home',fatture:'Fatture',scadenze:'Scadenze',impostazioni:'Impostazioni'};
function vPano(){const box=pBox(),D=pDueList(),open=D.filter(i=>!i.paid),lim=addD(TODAY,366),soon=open.filter(i=>i.d<=lim),need=soon.reduce((t,i)=>t+i.amt,0),cov=need?Math.max(0,box)/need:1;
  const nx=open[0],nxl=nx?open.filter(i=>i.d===nx.d):[],y=String(TY),paid=S.invoices.filter(i=>i.paidOn&&i.paidOn.startsWith(y)),inc=paid.reduce((t,i)=>t+i.amount,0),tax=paid.reduce((t,i)=>t+(i.split?i.split.imp+i.split.inps:0),0);
  const todo=S.invoices.filter(i=>!i.paidOn),todoA=todo.reduce((t,i)=>t+i.amount,0),late=todo.filter(i=>i.due&&i.due<TODAY).length,forf=S.set.regime==='forf',iss=pToIssue();
  const welcome=S.invoices.length?'':`<section class="card welcome"><h2>Benvenuto nel profilo Pro</h2><p class="sub">Controlla il regime fiscale e i contributi, poi registra la prima fattura con il tasto +. Quando una fattura viene incassata, l'importo entra nel profilo ${esc((plink()||{}).name||'personale')} e la parte per le tasse va nel salvadanaio.</p><div class="acts" style="justify-content:flex-start"><button type="button" class="btn p" data-pnew="inv">Nuova fattura</button><button type="button" class="btn" data-pgo="regime">Regime fiscale</button></div></section>`;
  return `${welcome}${listCard()}<div class="grid">
  <section class="hero"><div><div class="lbl">Salvadanaio tasse</div><div class="big num" data-v="${box}">${f(box)}</div></div>
    <div><div class="meter ${cov<1?'low':''}"><i style="width:${Math.min(cov,1)*100}%"></i></div>
    <p style="margin:8px 0 0;font-size:15px">${need?`Copre il ${pc(Math.min(cov,9.99))} delle scadenze dei prossimi 12 mesi (${f0(need)})`:'Nessuna scadenza nei prossimi 12 mesi'}</p></div>
    ${nx?`<button type="button" class="pnext" data-pgo2="scadenze"><span>Prossima scadenza</span><b>${dlg(nx.d)}</b><small>${nxl.length===1?esc(nx.label):nxl.length+' versamenti'} · ${f(nxl.reduce((t,i)=>t+i.amt,0))}${nx.d<TODAY?' · scaduta':''}</small></button>`:''}
    <div class="figs"><div><span>Incassato ${y}</span><b data-v="${inc}">${f(inc)}</b></div><div><span>Da incassare</span><b data-v="${todoA}">${f(todoA)}</b></div>
    <div><span>Accantonato ${y}</span><b data-v="${tax}">${f(tax)}</b></div><div><span>Netto ${y}</span><b data-v="${inc-tax}">${f(inc-tax)}</b></div></div>
    ${late?`<p style="margin:0;font-size:15px"><b>${late} ${late===1?'fattura scaduta':'fatture scadute'}</b> da incassare</p>`:''}
  </section>${ups(contoCard(box,need))}
  <div class="pcol">
  ${forf?(()=>{const head=`<div class="sgl"><b>Soglia forfettario</b><span><b class="hl">${f0(inc)}</b> di 85.000 €</span></div><div class="meter"><i style="width:${Math.min(inc/85000,1)*100}%"></i></div>`;return inc>=85000*.7?`<details class="card soglia sgd"><summary>${head}<span class="sgc">${chevD()}</span></summary><p class="sub" style="margin:10px 0 0">${inc<85000?`Mancano <b>${f0(85000-inc)}</b>. `:''}Oltre 85.000 € incassati si esce dal forfettario dall'anno dopo; oltre 100.000 € si esce subito, dalla fattura che supera il limite.</p></details>`:`<section class="card soglia">${head}</section>`})():''}
  ${iss.length?`<section class="card"><h2>Fatture da emettere</h2>${iss.map((o,i)=>`<div class="rrow"><span class="cico"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg></span><div class="rtx"><b>${esc(o.c.name)}</b><span>${MESI[+o.ym.slice(5,7)-1].toLowerCase()} ${o.ym.slice(0,4)} · ${esc(FREQ.find(x=>x[0]===+o.c.freq)[1].toLowerCase())}</span></div><b class="ramt">${f(cliCalc(o.c,o.ym).tot)}</b><div class="rbt"><button type="button" class="btn sm" data-isk="${i}">Salta</button><button type="button" class="btn p sm" data-iss="${i}">Emetti</button></div></div>`).join('')}</section>`:''}
  <section class="card pgoals"><div class="acts" style="margin:0 0 4px;align-items:center"><h2 style="margin:0">Obiettivi</h2><button type="button" class="btn sm" data-gnew="1">+ Nuovo</button></div>
  ${S.goals.length?S.goals.map(g=>`<button type="button" class="pgr" data-gid="${esc(g.id)}">${ring(gP(g),'ring sm')}<span><b>${esc(g.name)}</b><small>${f0(Math.max(0,gSaved(g)))} di ${f0(g.target)}${g.due?' · '+esc(gFoot(g)):''}</small></span></button>`).join(''):`<p class="sub" style="margin:4px 0 0">Attrezzatura nuova, un corso, un fondo per i mesi più magri: tienili qui.</p>`}</section>
  </div></div>`}
function invRow(i){const late=!i.paidOn&&i.due&&i.due<TODAY;
  return `<button type="button" class="tx inv${late?' late':''}" data-inv="${esc(i.id)}"><span class="dot ${i.paidOn?'e':''}"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg></span><span><span class="d" style="display:block">${esc(i.client||'Senza cliente')}</span><span class="m" style="display:block">n. ${esc(i.num)} · ${dsh(i.date)}${i.paidOn?' · incassata il '+dsh(i.paidOn):i.due?(late?' · scaduta':' · scade il '+dsh(i.due)):''}</span></span><span class="amt">${f(i.amount)}</span></button>`}
function vCli(){const ym=TODAY.slice(0,7);return `<div class="plist" style="margin-top:12px">${S.clients.map(c=>{const r=cliCalc(c,ym),giorn=c.pay==='giornate'||c.pay==='giornata'||c.pay==='ore';return `<button type="button" class="pcli" data-cli="${esc(c.id)}"><i class="cini">${cliIni(c.name)}</i><span class="cmain"><b>${esc(c.name)}</b><small>${esc(cliSum(c))}</small>${c.riv||c.bollo?`<em class="cbdg">${c.incl?'Tutto compreso':'+ rivalsa e bollo'}</em>`:''}</span><span class="camt"><b>${f(r.tot)}</b><small>${giorn||c.pay==='fisso'?MESI[TM].toLowerCase():c.freq>0?esc(FREQ.find(x=>x[0]===+c.freq)[1].toLowerCase()):'una tantum'}</small></span><span class="cgo">${c.pay==='giornate'||c.pay==='giornata'?'Giornate':'Apri'}<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`}).join('')}</div>`}
function vInv(){if(pft==='cli')return `<section class="card"><div class="tools"><div class="seg" id="pft">${PFT.map(([k,n])=>`<button type="button" data-pft="${k}" class="${pft===k?'on':''}">${n}</button>`).join('')}</div><div class="acts" style="margin:0"><button type="button" class="btn sm p" id="cnew2">+ Cliente</button></div></div><p class="sub">${S.clients.length===1?'1 cliente':S.clients.length+' clienti'} · tocca un cliente per il mese e le giornate</p>${S.clients.length?vCli():'<div class="empty" style="margin-top:16px">Nessun cliente. Aggiungine uno con + Cliente.</div>'}</section>`;
  const l=pft==='exp'?[...S.expenses].sort((a,b)=>b.d.localeCompare(a.d)):S.invoices.filter(i=>pft==='paid'?i.paidOn:!i.paidOn).sort((a,b)=>pft==='paid'?b.paidOn.localeCompare(a.paidOn):(a.due||a.date).localeCompare(b.due||b.date));
  const tot=l.reduce((t,i)=>t+(i.amount||i.amt),0);
  return `<section class="card"><div class="tools"><div class="seg" id="pft">${PFT.map(([k,n])=>`<button type="button" data-pft="${k}" class="${pft===k?'on':''}">${n}</button>`).join('')}</div>
  <div class="acts" style="margin:0">${pft==='exp'?'<button type="button" class="btn sm p" data-pnew="exp">+ Spesa</button>':'<button type="button" class="btn sm p" data-pnew="inv">+ Fattura</button>'}</div></div>
  <p class="sub">${l.length} ${pft==='exp'?(l.length===1?'spesa':'spese'):(l.length===1?'fattura':'fatture')} · ${f(tot)}</p>
  ${l.length?`<div class="list">${pft==='exp'?l.map(e=>`<button type="button" class="tx" data-pexp="${esc(e.id)}"><span class="dot"><svg class="ic" aria-hidden="true"><use href="#i-brief"/></svg></span><span><span class="d" style="display:block">${esc(e.desc||'Spesa di lavoro')}</span><span class="m" style="display:block">${dsh(e.d)} · nel profilo ${esc((plink()||{}).name||'personale')}, categoria Lavoro</span></span><span class="amt">−${f(e.amt)}</span></button>`).join(''):l.map(invRow).join('')}</div>`
  :`<div class="empty" style="margin-top:16px">${pft==='exp'?'Nessuna spesa di lavoro. Le spese entrano anche nel profilo personale, nella categoria Lavoro.':pft==='paid'?'Nessuna fattura incassata.':'Nessuna fattura da incassare.'}</div>`}</section>`}
function dueRow(i){const d=new Date(i.d+'T12:00'),late=!i.paid&&i.d<TODAY;
  return `<button type="button" class="drow${i.paid?' paid':''}${late?' late':''}" data-due="${esc(i.key)}"><span class="dd"><b>${d.getDate()}</b><small>${MC[d.getMonth()].toLowerCase()} ${String(d.getFullYear()).slice(2)}</small></span><span class="dtx"><b>${esc(i.label)}</b><small>${i.paid?'Pagato il '+dsh(i.paid.d):late?'Scaduta':i.mv?`<i>Data cambiata da te · era il ${dsh(i.dl)}</i>`:i.dl!==i.d0?`<i>${dsh(i.d0)} è ${new Date(i.d0+'T12:00').getDay()===6?'sabato':'domenica'}: spostata a lunedì</i>`:S.dueOv[i.key]!=null?'Importo inserito da te':i.y>TY?`Stima sulle fatture ${TY}`:'Stima'}</small></span><b class="damt">${f(i.amt)}</b></button>`}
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
function vSetPro(){const s=S.set,T=PTH[S.ptheme]||PTH.carbonio,md=S.mode||'auto',pers=META.list.filter(p=>!p.type),lk=plink();
  const sx=(k,t,sm,body)=>`<details class="card sx" id="sec-${k}" data-sx="${k}" ${sxOpen.has(k)?'open':''}><summary><h2>${t}</h2><small>${sm}</small></summary><div class="sxb">${body}</div></details>`;
  const num=(k,l,st='0.01',hint='')=>`<div class="f"><label for="ps-${k}">${l}</label><input id="ps-${k}" data-ps="${k}" type="number" step="${st}" inputmode="decimal" value="${esc(s[k])}"${hint?` placeholder="${esc(hint)}"`:''}></div>`;
  const seg=(k,opts)=>`<div class="seg sm">${opts.map(([v,n])=>`<button type="button" data-psb="${k}" data-v="${v}" class="${String(s[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
  const py=pYear(TY-1);
  return `<div class="set">
  ${sx('aspetto','Aspetto',`${ptName(S.ptheme)} · ${accName(pAcc())} · ${{auto:'Auto',light:'Chiaro',dark:'Scuro'}[md]}`,`
    <div class="srow"><span>Stile</span><div class="seg sm">${Object.keys(PTH).map(k=>`<button type="button" data-pt="${k}" class="${S.ptheme===k?'on':''}">${ptName(k)}</button>`).join('')}</div></div>
    <div class="srow"><span>Colore</span><div class="sw mini">${PACC.map(([n,c])=>`<button type="button" data-pacc="${c}" class="${pAcc()===c?'on':''}" aria-label="${n}"><i style="background:${c}"></i></button>`).join('')}<button type="button" class="cpk${PACC.some(x=>x[1]===pAcc())?'':' on'}" data-cpk="pcol" aria-label="Colore personalizzato"><i${PACC.some(x=>x[1]===pAcc())?'':` style="background:${esc(pAcc())}"`}></i></button></div></div>
    <div class="srow"><span>Tema</span><div class="seg sm">${[['auto','Auto'],['light','Chiaro'],['dark','Scuro']].map(([k,n])=>`<button type="button" data-md="${k}" class="${md===k?'on':''}">${n}</button>`).join('')}</div></div>
    <p class="sub" style="margin:4px 0 0">Il colore cambia le cifre principali, le barre e i tasti attivi.</p>`)}
  ${sx('regime','Regime fiscale',s.regime==='forf'?`Forfettario ${s.aliq}% · ${{gs:'gestione separata',art:'artigiani',com:'commercianti',inc:'Inarcassa'}[s.inps]}`:`Ordinario · ${s.ordPct}%`,`
    ${s.valY<VALY?`<div class="upd"><span><b>Ci sono i valori ${TY}</b><small>Quelli salvati sono del ${s.valY}. Aggiorna per usare minimi e aliquote nuove: i campi cambiati da te restano.</small></span><button type="button" class="btn p sm" id="pupd">Aggiorna</button></div>`:''}
    <p class="sub">Valori ${s.valY} di riferimento, da verificare con il commercialista.</p>
    <div class="srow"><span>Regime</span>${seg('regime',[['forf','Forfettario'],['ord','Ordinario']])}</div>
    ${s.regime==='ord'?`${num('ordPct','Percentuale da mettere da parte su ogni incasso (%)','1')}<p class="sub">Con l'ordinario l'app non calcola le scadenze: accantona questa percentuale e registra i versamenti F24.</p>`:`
    <div class="two">${num('coef','Coefficiente di redditività (%)','1')}<div class="f"><label>Aliquota imposta</label>${seg('aliq',[[5,'5%'],[15,'15%']])}</div></div>
    <div class="f"><label>Contributi</label><div class="seg sm g2">${[['gs','Gestione separata'],['art','Artigiani'],['com','Commercianti'],['inc','Inarcassa']].map(([v,n])=>`<button type="button" data-psb="inps" data-v="${v}" class="${s.inps===v?'on':''}">${n}</button>`).join('')}</div></div>
    ${s.inps==='inc'?`
    <div class="two">${num('incSog','Soggettivo (% del reddito)')}${num('incSogMin','Minimo soggettivo (€)')}</div>
    <div class="two">${num('incInt','Integrativo (% del fatturato)')}${num('incIntMin','Minimo integrativo (€)')}</div>
    ${num('incMat','Maternità e paternità (€ all\'anno)')}
    <p class="sub">L'integrativo si aggiunge in fattura e lo paga il cliente: va tutto nel salvadanaio. Di norma non conta come reddito: verifica col commercialista.</p>
    <button type="button" class="tog" data-psb="inc35" data-v="${!s.inc35}" role="switch" aria-checked="${!!s.inc35}"><span><b>Under 35</b><small>Primi 5 anni di iscrizione, se il reddito non supera la media degli iscritti (46.306 € nel 2025): soggettivo al 7,25% e minimi a un terzo${s.inc35?` (${f(s.incSogMin/3)} e ${f(s.incIntMin/3)})`:''}</small></span><i></i></button>
    <div class="srow"><span>Minimi</span>${seg('incRate',[['2','2 rate · giu e set'],['6','6 rate · feb-dic']])}</div>
    <p class="sub">Il conguaglio dell'anno si paga entro il 31 dicembre dell'anno dopo.</p>`
    :s.inps==='gs'?`${num('gs','Aliquota gestione separata (%)')}<div class="f"><label>Valori pronti</label><div class="seg sm g2"><button type="button" data-psb="gs" data-v="26.07" class="${+s.gs===26.07?'on':''}">26,07%</button><button type="button" data-psb="gs" data-v="24" class="${+s.gs===24?'on':''}">24% · altra cassa</button></div></div><p class="sub">24% se sei pensionato o versi già a un'altra cassa obbligatoria.</p>`:`<div class="two">${num('minimale','Reddito minimale (€)','1')}${num(s.inps==='art'?'fixArt':'fixCom','Contributi fissi annui (€)')}</div>
    ${num(s.inps==='art'?'rateArt':'rateCom','Aliquota oltre il minimale (%)')}
    <button type="button" class="tog" data-psb="rid35" data-v="${!s.rid35}" role="switch" aria-checked="${s.rid35}"><span><b>Riduzione del 35%</b><small>Agevolazione per i forfettari che l'hanno chiesta all'INPS</small></span><i></i></button>`}
    ${num('acc1','Primo acconto dell\'imposta (%)','1')}
    <h3>Anno ${TY-1}</h3><p class="sub">Servono per il saldo e gli acconti di giugno e novembre. Vuoti = calcolati dalle fatture del ${TY-1} registrate qui.</p>
    <div class="two">${num('prevImp','Imposta dovuta (€)','0.01',f(py.imp))}${num('prevAccImp','Acconti imposta versati (€)')}</div>
    ${s.inps==='inc'?num('prevInps',`Conguaglio Inarcassa ${TY-1} (€)`,'0.01',f(Math.max(0,py.sog-incMin().sog)+Math.max(0,py.int-incMin().int))):`<div class="two">${num('prevInps',s.inps==='gs'?'Contributi dovuti (€)':'Contributi a percentuale (€)','0.01',f(py.inps))}${num('prevAccInps','Acconti contributi versati (€)')}</div>`}`}`)}
  ${sx('tasse','Conto tasse',f0(pBox()),`<p class="sub">Il salvadanaio è il conto dove metti da parte le tasse. A ogni incasso ci va la parte di imposta e contributi; ogni F24 pagato ne esce.</p>
    ${num('saldoTasse','Saldo iniziale del conto tasse (€)')}`)}
  ${sx('collegato','Profilo collegato',esc(lk?lk.name||'Personale':'Nessuno'),`<p class="sub">Le fatture incassate entrano in questo profilo come entrata (categoria Lavoro). La parte per le tasse esce dal saldo come giroconto, senza contare come spesa. Le spese di lavoro entrano nella categoria Lavoro e contano nel budget.</p>
    <div class="f"><label for="plink">Collegato a</label><select id="plink">${lk?'':'<option value="">Nessuno</option>'}${pers.map(p=>`<option value="${esc(p.id)}" ${lk&&lk.id===p.id?'selected':''}>${esc(p.name||'Personale')}</option>`).join('')}</select></div>`)}
  ${secSec()}${secBak(`<h3>Cancella</h3><p class="sub">Vale solo per il profilo ${esc(prof().name||'Pro')}. Toglie anche le entrate e i giroconti delle fatture dal profilo collegato.</p><div class="acts" style="justify-content:flex-start;margin:0"><button type="button" class="btn r" id="pwipe">Cancella fatture e versamenti</button><button type="button" class="btn r" id="preset">Azzera il profilo</button></div>`)}
  </div><div class="acts" style="justify-content:center;margin:18px 0 0"><button type="button" class="btn sm" data-guide="1">Guida all'uso</button></div><p class="ver">Gruzzolo Pro · versione ${APPV}</p>`}

/* ---------- schede ---------- */
function openProAdd(){const sh=openSh(`${sheetHead('Aggiungi')}<div class="padd">
  <button type="button" data-pnew="inv"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg><span><b>Fattura</b><small>Numero, cliente, importo e scadenza</small></span></button>
  <button type="button" data-pnew="exp"><svg class="ic" aria-hidden="true"><use href="#i-brief"/></svg><span><b>Spesa di lavoro</b><small>Entra nel profilo ${esc((plink()||{}).name||'personale')}, categoria Lavoro</small></span></button>
  <button type="button" data-pnew="f24"><svg class="ic" aria-hidden="true"><use href="#i-cal"/></svg><span><b>Versamento F24</b><small>Esce dal salvadanaio delle tasse</small></span></button></div>`);
  sh.onsubmit=e=>e.preventDefault();sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();if(b.dataset.pnew)pNew(b.dataset.pnew)}}
function pNew(k){if(k==='inv')openInv();if(k==='exp')openExp();if(k==='f24')openF24()}
/* ---------- Conto dell'anno e Come è calcolato (stime, da verificare con il commercialista) ---------- */
const rl=(l,sm,v,t)=>`<div class="rl${t?' t':''}"><span>${l}${sm?`<small>${sm}</small>`:''}</span><b>${v}</b></div>`;
const pc2=n=>String(r2(n)).replace('.',',');
let contoOpen=false;
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('ric'))contoOpen=e.target.open},true);
function contoCard(box,need){const s=S.set;if(s.regime==='ord'||!S.invoices.some(i=>i.paidOn))return'';const Y=TY,py=pYear(Y),red=py.inc*s.coef/100,yp=String(Y);
  const pays=S.payments.filter(p=>p.d&&p.d.startsWith(yp)),sum=(f2)=>pays.filter(f2).reduce((t,p)=>t+p.amt,0),kk=(pre)=>p=>p.key&&p.key.startsWith(pre)&&p.key.endsWith('-'+Y);
  let ded=sum(p=>p.kind==='inps');let cb='';
  if(s.inps==='inc'){const M=incMin(),sh=(M.sog+M.mat)/((M.sog+M.int+M.mat)||1),minP=sum(kk('inc-min'));ded=ded-minP+minP*sh;
    const sog=red*s.incSog*incK()/100,cg=Math.max(0,sog-M.sog)+Math.max(0,py.int-M.int);
    cb=`<h4>Inarcassa</h4>${rl('Soggettivo',`${f(red)} × ${pc2(s.incSog*incK())}%`,f(sog))}${rl('Integrativo',`4% del fatturato, pagato dai clienti`,f(py.int))}${rl('Maternità','',f(M.mat))}${rl('Minimi già versati',`${s.incRate==='6'?'6 rate':'30 giugno e 30 settembre'} ${Y}`,'− '+f(minP))}${rl('Conguaglio',`entro il 31 dicembre ${Y+1}`,f(cg),1)}`}
  else if(s.inps==='gs'){const dov=red*s.gs/100,acc=sum(kk('inps-acc'));cb=`<h4>Contributi INPS</h4>${rl('Gestione separata',`${f(red)} × ${pc2(s.gs)}%`,f(dov))}${rl('Acconti già versati','','− '+f(acc))}${rl('Saldo contributi',`a giugno ${Y+1}`,f(dov-acc),1)}`}
  else{const k=s.rid35?.65:1,{fix,rate}=PCF(s),m=+s.minimale,t1=+s.sogl1||56224,pv=(Math.max(0,red-m)*rate/100+Math.max(0,red-t1)/100)*k,fx=sum(kk('inps-fix')),acc=sum(kk('inps-acc'));
    cb=`<h4>Contributi INPS</h4>${rl('Quota fissa',`sul minimale di ${f0(m)}`,f(fix*k))}${rl('Oltre il minimale',`${pc2(rate)}%${red>t1?` e +1% oltre ${f0(t1)}`:''}`,f(pv))}${rl('Già versati','rate fisse e acconti','− '+f(fx+acc))}${rl('Saldo contributi',`a giugno ${Y+1}`,f(fix*k+pv-fx-acc),1)}`}
  const imp=Math.max(0,red-ded)*s.aliq/100,accI=sum(kk('imp-acc')),gap=r2(need-Math.max(0,box));
  const tag=gap>0.005?`<span class="tag">Mancano ${f(gap)}</span>`:`<span class="tag ok">Sei coperto</span>`;
  return `<details class="card ric" ${contoOpen?'open':''}><summary><div class="rh"><b>Conto del ${Y}</b>${tag}</div><div class="rs">Prossimi 12 mesi <b>${f(need)}</b> · salvadanaio <b>${f(box)}</b></div><span class="sgc">${chevD()}</span></summary>
  <h4>Imposta</h4>${rl(`Incassato nel ${Y}`,s.inps==='inc'?'senza integrativo, bollo compreso':'bollo compreso',f(py.inc))}${rl('Reddito',`${f(py.inc)} × ${s.coef}%`,f(red))}${rl(`Contributi pagati nel ${Y}`,'si tolgono quando li paghi','− '+f(ded))}${rl(`Imposta ${Y}`,`${f(Math.max(0,red-ded))} × ${s.aliq}%`,f(imp))}${rl('Acconti già versati','','− '+f(accI))}${rl('Saldo imposta',`a giugno ${Y+1}`,f(imp-accI),1)}
  ${cb}${gap>0.005?`<div class="acts"><button type="button" class="btn p" id="pacc" data-a="${gap}">Metti da parte ${f(gap)}</button></div>`:''}
  <small class="n">Stima con i valori ${s.valY}, da verificare con il commercialista. Le scadenze una per una sono in Scadenze.</small></details>`}
function calcHtml(inv){const sp=inv.split,s=S.set;if(!sp||sp.base==null||s.regime==='ord')return'';const red=sp.base*s.coef/100,con=r2(sp.inps-(sp.int||0));
  const parts=[inv.comp?f(inv.comp):'',!isInc()&&inv.riv?`rivalsa ${f(inv.riv)}`:'',inv.bollo?`bollo ${f(inv.bollo)} riaddebitato`:''].filter(Boolean);
  let c='';if(s.inps==='inc')c=rl('Inarcassa soggettivo',`${f(red)} × ${pc2(s.incSog*incK())}%`,f(sp.inpsV))+(sp.int?rl('Inarcassa integrativo','pagato dal cliente',f(sp.int)):'');
  else if(s.inps==='gs')c=rl('Contributi INPS',`${f(red)} × ${pc2(s.gs)}% gestione separata`,f(con));
  else c=rl('Contributi INPS','quota fissa e percentuale oltre il minimale',f(con));
  return `<details class="cc"><summary>Come è calcolato</summary>${rl('Compenso',parts.length>1?parts.join(' + '):'',f(sp.base))}${rl('Reddito',`${f(sp.base)} × ${s.coef}%`,f(red))}${c}${rl('Imposta',`(${f(red)} − ${f(con)}) × ${s.aliq}%`,f(sp.imp))}${rl('Al salvadanaio','',f(sp.imp+sp.inps),1)}
  <p>Valori ${s.valY}. ${s.inps==='inc'?`I minimi Inarcassa (${f0(incMin().sog)} + ${f0(incMin().int)}) si pagano comunque: se a fine anno le percentuali restano sotto, la differenza la vedi nel Conto dell'anno.`:'È una stima per mettere da parte i soldi: il conto esatto lo fa il Conto dell\'anno in Home.'}</p></details>`}
const rivL=()=>S.set.inps==='inc'?'integrativo':'rivalsa INPS';
function splitHtml(sp){return `<div class="psplit"><div><span>Imposta</span><b>${f(sp.imp)}</b></div><div><span>Contributi</span><b>${f(sp.inps)}</b></div><div class="n"><span>Netto</span><b>${f(sp.net)}</b></div></div>`}
function openInv(inv){const ed=!!inv;inv=inv||{num:nextNum(),client:'',date:TODAY,amount:'',due:addD(TODAY,30),note:''};const pd=!!inv.paidOn;
  const sh=openSh(`${sheetHead(ed?`Fattura ${esc(inv.num)}`:'Nuova fattura')}
  ${pd?`<div class="pstat ok"><b>Incassata il ${dlg(inv.paidOn)}</b>${splitHtml(inv.split)}${calcHtml(inv)}<small>${inv.txId&&plink()?`Entrata nel profilo ${esc(plink().name||'personale')}; ${f(inv.split.imp+inv.split.inps)} sul conto tasse.`:'Nessun profilo personale collegato.'}</small></div>`:''}
  <div class="f"><label for="ia">Importo (€)</label><input class="amtin" id="ia" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${inv.amount}" placeholder="0,00" ${pd?'disabled':''}></div>
  ${inv.riv||inv.bollo?`<p class="sub" style="margin:-6px 0 10px">Compenso ${f(inv.comp)}${inv.riv?` · ${rivL()} ${f(inv.riv)}`:''}${inv.bollo?` · bollo ${f(inv.bollo)}`:''}</p>`:''}
  ${pd?'':'<div id="isp"></div>'}
  <div class="two"><div class="f"><label for="in">Numero</label><input id="in" value="${esc(inv.num)}" required></div><div class="f"><label for="ic">Cliente</label><input id="ic" list="pcl" value="${esc(inv.client)}" placeholder="Es. Studio Bianchi" autocapitalize="words"><datalist id="pcl">${S.clients.map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist></div></div>
  <div class="two"><div class="f"><label for="idt">Data</label><input id="idt" type="date" required value="${esc(inv.date)}"></div><div class="f"><label for="idu">Scadenza pagamento</label><input id="idu" type="date" value="${esc(inv.due||'')}"></div></div>
  <div class="f"><label for="ino">Note</label><textarea id="ino" rows="2">${esc(inv.note||'')}</textarea></div>
  ${ed&&!pd?`<div class="pstat"><div class="f" style="margin:0"><label for="ipd">Incassata il</label><input id="ipd" type="date" value="${TODAY}"></div><button type="button" class="btn p" id="ipay">Segna incassata</button></div>`:''}
  <div class="acts">${ed?`<button type="button" class="btn r" id="idel">Elimina</button>`:'<span></span>'}${pd?'<button type="button" class="btn" id="iunpay">Togli incasso</button>':''}<button class="btn p" type="submit">Salva</button></div>`);
  const prev=()=>{const a=parseFloat($('#ia').value),el=$('#isp');if(!el)return;el.innerHTML=a>0?`<p class="sub" style="margin:-6px 0 6px">All'incasso, stima:</p>${splitHtml(invSplit({...inv,amount:a},($('#ipd')||$('#idt')).value||TODAY))}`:''};prev();
  sh.oninput=prev;
  const read=()=>{const amount=pd?inv.amount:r2(parseFloat($('#ia').value));if(!(amount>0)){$('#ia').focus();return null}const num=$('#in').value.trim();if(!num){$('#in').focus();return null}
    const o={num,client:$('#ic').value.trim(),date:$('#idt').value||TODAY,amount,due:$('#idu').value||'',note:$('#ino').value.trim()};if(inv.amount!==''&&Math.abs(amount-inv.amount)>.005){o.comp=null;o.riv=0;o.bollo=0}return o};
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
  const sh=openSh(`${sheetHead('Scadenza')}<p style="margin:0 0 2px;font-weight:600">${esc(it.label)}</p><p class="sub" style="margin:0 0 12px">${it.paid?`${dlg(it.d)} · pagata il ${dlg(it.paid.d)}`:`Data di legge: ${new Date(it.dl+'T12:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`}</p>
  ${it.paid?`<p class="num" style="font-size:32px;font-weight:700;margin:0 0 12px">${f(it.amt)}</p><div class="acts"><span></span><button type="button" class="btn" id="dunpay">Togli il pagamento</button></div>`:`
  <div class="two"><div class="f"><label for="ddt">Data</label><input id="ddt" type="date" value="${it.d}"></div><div class="f"><label for="dam">Importo (€)</label><input id="dam" type="number" inputmode="decimal" step="0.01" min="0" value="${it.amt}"></div></div>
  <p class="sub" style="margin:-4px 0 10px">Stima dell'app: ${f(it.est)}. Se cade di sabato o domenica l'app la sposta da sola al lunedì. Cambia la data solo per una proroga (nel 2026 il saldo è slittato al 20 luglio) o se il commercialista te ne dà un'altra.</p>
  <div class="two"><div class="f"><label for="dpd">Pagata il</label><input id="dpd" type="date" value="${TODAY}"></div><div class="f" style="align-self:end"><button type="button" class="btn p" id="dpay" style="width:100%">Segna pagata</button></div></div>
  <div class="acts">${S.dueOv[key]!=null?'<button type="button" class="btn" id="drst">Usa la stima</button>':it.mv?'<button type="button" class="btn" id="ddl">Data di legge</button>':'<span></span>'}<button class="btn" type="submit">Salva</button></div>`}`);
  const amt=()=>{const v=parseFloat($('#dam').value);return v>=0?r2(v):null};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='dpay'){const a=amt();if(a==null){$('#dam').focus();return}if(Math.abs(a-it.est)>.005)S.dueOv[key]=a;const p={id:'f'+Date.now(),key,d:$('#dpd').value||TODAY,amt:a,kind:it.kind,desc:it.label};S.payments.push(p);save();closeSheet();render();toast(`Pagata: ${f(a)} dal salvadanaio`,()=>{S.payments=S.payments.filter(z=>z!==p);save();render()})}
    if(b.id==='dunpay'){const p=it.paid;S.payments=S.payments.filter(z=>z!==p);save();closeSheet();render();toast('Pagamento tolto',()=>{S.payments.push(p);save();render()})}
    if(b.id==='drst'){delete S.dueOv[key];save();closeSheet();render()}
    if(b.id==='ddl'){delete S.dueD[key];save();closeSheet();render();toast('Torna alla data di legge',null)}};
  sh.onsubmit=e=>{e.preventDefault();const a=amt();if(a==null){$('#dam').focus();return}if(Math.abs(a-it.est)>.005)S.dueOv[key]=a;else delete S.dueOv[key];const nd=$('#ddt').value;if(nd&&nd!==it.dl)S.dueD[key]=nd;else delete S.dueD[key];save();closeSheet();render();toast('Scadenza salvata',null)}}
/* ---------- clienti: modo di pagamento, giornate del mese, fattura con rivalsa e bollo ---------- */
const PAY=[['giornate','Mensile su giornate'],['fisso','Mensile fisso'],['giornata','A giornata'],['ore','A ore'],['lavoro','A lavoro']];
const cliFix=c=>{if(!c.pay){c.pay='lavoro';c.incl=true;c.riv=false;c.bollo=false}if(c.days==null)c.days=22;if(c.wkd==null)c.wkd=true;if(!c.cal)c.cal={};if(!c.hol)c.hol={};if(!c.hrs)c.hrs={};return c};
/* festivi nazionali, Pasquetta compresa */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da)}
const HOLY=['01-01','01-06','04-25','05-01','06-02','08-15','11-01','12-08','12-25','12-26'];
const isHol=(y,m,d)=>{if(HOLY.includes(`${pad(m+1)}-${pad(d)}`))return true;const e=easter(y);e.setDate(e.getDate()+1);return e.getFullYear()===y&&e.getMonth()===m&&e.getDate()===d};
/* stato di un giorno: on = lavorato, half = mezza giornata, off = non lavorato */
function cliDay(c,ym,d){const y=+ym.slice(0,4),m=+ym.slice(5,7)-1,wd=new Date(y,m,d).getDay(),we=wd===0||wd===6,hol=isHol(y,m,d)||(c.hol[ym]||[]).includes(d),set=(c.cal[ym]||{})[d];
  const def=c.pay==='giornate'?(we?'off':'on'):'off';return{we,hol,st:set||def,set:!!set}}
function cliCalc(c,ym){cliFix(c);const y=+ym.slice(0,4),m=+ym.slice(5,7)-1,n=dim(y,m),v=x=>x==='on'?1:x==='half'?.5:0;let T=0,ded=0,ext=0,wk=0,rate=0,lines=[];
  if(c.pay==='giornate'){rate=(+c.amount||0)/(+c.days||22);for(let d=1;d<=n;d++){const o=cliDay(c,ym,d);if(o.we){if(c.wkd)ext+=v(o.st)}else if(!o.hol)ded+=1-v(o.st)}
    T=(+c.amount||0)*((+c.days||22)-ded+ext)/(+c.days||22);lines=[['Base mensile',+c.amount||0]];if(ded)lines.push([`${String(ded).replace('.',',')} ${ded===1?'giorno non lavorato':'giorni non lavorati'}`,-ded*rate]);if(ext)lines.push([`${String(ext).replace('.',',')} ${ext===1?'giorno nel weekend':'giorni nel weekend'}`,ext*rate])}
  else if(c.pay==='giornata'){rate=+c.rate||0;for(let d=1;d<=n;d++)wk+=v(cliDay(c,ym,d).st);T=rate*wk;lines=[[`${String(wk).replace('.',',')} ${wk===1?'giorno':'giorni'} × ${f(rate)}`,T]]}
  else if(c.pay==='ore'){rate=+c.rate||0;const h=+c.hrs[ym]||0;T=rate*h;lines=[[`${String(h).replace('.',',')} ore × ${f(rate)}`,T]]}
  else{T=+c.amount||0;lines=[[c.pay==='fisso'?'Cifra mensile':'Cifra concordata',T]]}
  const c0=c.incl?T/(c.riv?1.04:1):T,bo=c.bollo&&c0>77.47?2:0;let comp,riv,tot;
  if(c.incl){tot=r2(T);comp=r2(Math.max(0,T-bo)/(c.riv?1.04:1));riv=c.riv?r2(tot-bo-comp):0}
  else{comp=r2(T);riv=c.riv?r2(comp*.04):0;tot=r2(comp+riv+bo)}
  return{tot,comp,riv,bollo:bo,rate,ded,ext,wk,lines}}
const cliSum=c=>{cliFix(c);const P=(PAY.find(x=>x[0]===c.pay)||PAY[4])[1];return c.pay==='giornate'?`${P} · ${f0(+c.amount||0)} / ${c.days} gg`:c.pay==='giornata'||c.pay==='ore'?`${P} · ${f(+c.rate||0)}`:`${P}${c.amount?' · '+f0(+c.amount):''}`};
const cliIni=n=>esc((n||'?').trim().split(/\s+/).slice(0,2).map(w=>w.charAt(0).toUpperCase()).join(''));
/* i clienti stanno nella pagina Fatture, filtro Clienti */
function openClients(){closeSheet();pft='cli';if(location.hash!=='#fatture')location.hash='#fatture';else render()}
function openClient(c,pay){const ed=!!c;c=c?cliFix(c):{name:'',pay:'giornate',amount:'',days:22,rate:'',incl:true,riv:true,bollo:true,wkd:true,freq:1,day:1,cal:{},hol:{},hrs:{}};
  let o={pay:pay||c.pay,incl:c.incl,riv:c.riv,bollo:c.bollo,wkd:c.wkd,freq:+c.freq||0};
  const sh=openSh('');const tog=(k,t,s)=>`<button type="button" class="tog" data-ctg="${k}" role="switch" aria-checked="${!!o[k]}"><span><b>${t}</b>${s?`<small>${s}</small>`:''}</span><i></i></button>`;
  const draw=()=>{const keep={};sh.querySelectorAll('input').forEach(i=>keep[i.id]=i.value);
    sh.innerHTML=`${sheetHead(ed?esc(c.name):'Nuovo cliente')}
    <div class="f"><label for="cn">Nome</label><input id="cn" value="${esc(c.name)}" required autocapitalize="words" placeholder="Es. Studio Bianchi"></div>
    <div class="f"><label>Metodo di pagamento</label><div class="chips" id="cpay">${PAY.map(([k,n])=>`<button type="button" data-cpay="${k}" class="${o.pay===k?'on':''}">${n}</button>`).join('')}</div></div>
    ${o.pay==='giornate'?`<div class="two"><div class="f"><label for="cam">Cifra mensile (€)</label><input id="cam" type="number" inputmode="decimal" step="0.01" min="0" value="${esc(c.amount)}"></div><div class="f"><label for="cdd">Su giorni</label><input id="cdd" type="number" inputmode="numeric" min="1" max="31" value="${esc(c.days)}"></div></div><p class="sub" id="crt" style="margin:-4px 0 10px"></p>`
      :o.pay==='giornata'||o.pay==='ore'?`<div class="f"><label for="crate">${o.pay==='ore'?'Tariffa oraria (€)':'Tariffa giornaliera (€)'}</label><input id="crate" type="number" inputmode="decimal" step="0.01" min="0" value="${esc(c.rate)}"></div>`
      :`<div class="f"><label for="cam">${o.pay==='fisso'?'Cifra mensile (€)':'Cifra concordata (€)'}</label><input id="cam" type="number" inputmode="decimal" step="0.01" min="0" value="${esc(c.amount)}"></div>`}
    <div class="f"><label>La cifra è</label><div class="seg"><button type="button" data-cinc="1" class="${o.incl?'on':''}">Tutto compreso</button><button type="button" data-cinc="0" class="${o.incl?'':'on'}">+ rivalsa e bollo</button></div></div>
    ${tog('riv',S.set.inps==='inc'?'Integrativo Inarcassa 4%':'Rivalsa INPS 4%','')}${tog('bollo','Marca da bollo 2 €','')}${o.pay==='giornate'?tog('wkd','Weekend lavorati pagati in più',''):''}
    <div class="f" style="margin-top:12px"><label>Fattura</label><div class="chips" id="cf">${FREQ.map(([v,n])=>`<button type="button" data-fq="${v}" class="${o.freq===v?'on':''}">${v?n:'Non ricorrente'}</button>`).join('')}</div></div>
    ${o.freq?`<div class="f"><label for="cdy">Giorno del mese in cui ricordarla</label><input id="cdy" type="number" inputmode="numeric" min="1" max="28" value="${esc(c.day||1)}"></div>`:''}
    <p class="sub">Rivalsa, bollo e calcolo delle tasse sono valori di riferimento, da verificare con il commercialista.</p>
    <div class="acts">${ed?'<button type="button" class="btn r" id="cdel">Elimina</button>':'<span></span>'}<button class="btn p" type="submit">Salva</button></div>`;
    for(const[k,v]of Object.entries(keep)){const i=sh.querySelector('#'+k);if(i)i.value=v}rt()};
  const rt=()=>{const el=$('#crt');if(!el)return;const a=parseFloat($('#cam').value)||0,d=parseInt($('#cdd').value)||22,r=a/d;el.innerHTML=a?`Tariffa giornaliera: <b>${f(r)}</b> · mezza giornata ${f(r/2)}`:''};
  draw();sh.oninput=rt;
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='close')return ed?openCliMonth(c,TODAY.slice(0,7)):openClients();
    if(d.cpay){o.pay=d.cpay;draw()}if(d.cinc){o.incl=d.cinc==='1';draw()}if(d.ctg){o[d.ctg]=!o[d.ctg];draw()}if(d.fq!=null){o.freq=+d.fq;draw()}
    if(b.id==='cdel'){const i=S.clients.indexOf(c);S.clients.splice(i,1);save();render();openClients();toast(`Cliente ${c.name} eliminato`,()=>{S.clients.splice(i,0,c);save();render()})}};
  sh.onsubmit=e=>{e.preventDefault();const name=$('#cn').value.trim();if(!name){$('#cn').focus();return}const num=id=>{const i=$('#'+id);return i?r2(Math.max(0,parseFloat(i.value)||0)):null};
    Object.assign(c,o,{name});const am=num('cam'),ra=num('crate');if(am!=null)c.amount=am;if(ra!=null)c.rate=ra;if($('#cdd'))c.days=Math.max(1,Math.min(31,parseInt($('#cdd').value)||22));if($('#cdy'))c.day=Math.max(1,Math.min(28,parseInt($('#cdy').value)||1));
    if(!ed){c.id='c'+Date.now();c.last=null;S.clients.push(c)}save();render();if(c.pay==='lavoro'&&!ed)openClients();else openCliMonth(c,TODAY.slice(0,7))};
  setTimeout(()=>{if(!ed)$('#cn').focus()},60)}
const ymAdd=(ym,k)=>{let y=+ym.slice(0,4),m=+ym.slice(5,7)-1+k;y+=Math.floor(m/12);m=(m%12+12)%12;return`${y}-${pad(m+1)}`};
const ymName=ym=>`${MESI[+ym.slice(5,7)-1]} ${ym.slice(0,4)}`;
function cliInv(c,ym){const r=cliCalc(c,ym),giorn=c.pay==='giornate'||c.pay==='giornata'||c.pay==='ore';
  return{id:'i'+Date.now(),num:nextNum(),client:c.name,cid:c.id,ym,date:TODAY,amount:r.tot,comp:r.comp,riv:r.riv,bollo:r.bollo,due:addD(TODAY,30),note:giorn?`${ymName(ym)}${(c.pay==='giornate'?r.lines.slice(1):r.lines).map(l=>l[0]).join(', ').replace(/^./,s=>': '+s)}`:''}}
function openCliMonth(c,ym){cliFix(c);const y=+ym.slice(0,4),m=+ym.slice(5,7)-1,n=dim(y,m),cal=c.pay==='giornate'||c.pay==='giornata',r=cliCalc(c,ym),done=S.invoices.find(i=>i.cid===c.id&&i.ym===ym);
  const first=(new Date(y,m,1).getDay()+6)%7;let g='';for(let i=0;i<first;i++)g+='<span></span>';
  for(let d=1;d<=n;d++){const o=cliDay(c,ym,d),lab=o.hol&&!o.we&&c.pay==='giornate'&&o.st==='on'&&!o.set?'festivo':o.st==='off'&&!o.we&&!o.hol&&c.pay==='giornate'?'assente':o.st==='half'?'½':o.we&&o.st!=='off'?'+1':o.hol&&c.pay==='giornate'?'festivo':'';
    const cls=[o.we?'we':'',o.hol?'hol':'',o.st].join(' ');g+=`<button type="button" class="cd ${cls}" data-cday="${d}" aria-label="${d} ${MESI[m]}"><b>${d}</b>${lab?`<small>${lab}</small>`:''}</button>`}
  const sh=openSh(`<div class="acts" style="margin:0 0 10px;align-items:center"><button type="button" class="ib" data-cym="-1" aria-label="Mese precedente">‹</button><h2 style="margin:0;flex:1;text-align:center">${ymName(ym)}</h2><button type="button" class="ib" data-cym="1" aria-label="Mese successivo">›</button><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></div>
  <div class="ccard"><div class="chdr"><b>${esc(c.name)}</b><span>${esc(cliSum(c))}</span><button type="button" class="btn sm" id="cedit">Modifica</button></div>
  ${cal?`<div class="cgrid ${c.pay}">${['L','M','M','G','V','S','D'].map(x=>`<i>${x}</i>`).join('')}${g}</div>
  <div class="clg">${c.pay==='giornate'?'<span><i class="off"></i>assente</span><span><i class="half"></i>mezza giornata</span><span><i class="hol"></i>festivo pagato</span>':'<span><i class="on"></i>lavorato</span><span><i class="half"></i>mezza giornata</span>'}${c.pay==='giornate'&&c.wkd?'<span><i class="ext"></i>weekend in più</span>':''}</div>`
  :c.pay==='lavoro'?`<div class="cnote"><p>Questo cliente è impostato <b>A lavoro</b>, quindi non ha il calendario delle giornate. Se lo paghi in base ai giorni lavorati, passa a Mensile su giornate.</p><button type="button" class="btn sm p" id="cgiorn">Passa a Mensile su giornate</button></div>`
  :c.pay==='ore'?`<div class="f" style="margin:10px 0 0"><label for="chrs">Ore lavorate a ${MESI[m].toLowerCase()}</label><input id="chrs" type="number" inputmode="decimal" step="0.5" min="0" value="${esc(c.hrs[ym]||'')}" placeholder="0"></div>`:''}</div>
  <div class="ccard csum">${r.lines.map(([t,v],i)=>`<div class="crow"><span>${esc(t)}</span><b class="${i&&v<0?'neg':i&&v>0&&c.pay==='giornate'?'pos':''}">${v<0?'−':i&&c.pay==='giornate'?'+':''}${f(Math.abs(v))}</b></div>`).join('')}
    <div class="crow tot"><span>Fattura</span><b>${f(r.tot)}</b></div>
    ${r.riv||r.bollo?`<p class="sub" style="margin:6px 0 0">compenso ${f(r.comp)}${r.riv?` · ${rivL()} ${f(r.riv)}`:''}${r.bollo?` · bollo ${f(r.bollo)}`:''}</p>`:''}</div>
  ${done?`<p class="sub" style="margin:10px 0 0">Fattura ${esc(done.num)} già preparata per ${MESI[m].toLowerCase()}.</p>`:''}
  <button type="button" class="btn p cprep" id="cprep" ${r.tot>0?'':'disabled'}>${done?'Prepara di nuovo':'Prepara fattura di '+MESI[m].toLowerCase()}</button>`);
  sh.onsubmit=e=>e.preventDefault();
  sh.onchange=e=>{if(e.target.id==='chrs'){const v=Math.max(0,parseFloat(e.target.value)||0);if(v)c.hrs[ym]=v;else delete c.hrs[ym];save();openCliMonth(c,ym)}};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='close')return openClients();
    if(d.cym)return openCliMonth(c,ymAdd(ym,+d.cym));if(b.id==='cedit')return openClient(c);if(b.id==='cgiorn')return openClient(c,'giornate');
    if(d.cday)return openCliDay(c,ym,+d.cday);
    if(b.id==='cprep'){const inv=cliInv(c,ym);S.invoices.push(inv);const pl=c.last;if(c.freq>0&&(!c.last||ym>c.last))c.last=ym;save();closeSheet();pft='todo';if(location.hash!=='#fatture')location.hash='#fatture';else render();
      toast(`Fattura ${inv.num} · ${f(inv.amount)}`,()=>{S.invoices=S.invoices.filter(z=>z!==inv);c.last=pl;save();render()})}}}
function openCliDay(c,ym,d){const y=+ym.slice(0,4),m=+ym.slice(5,7)-1,o=cliDay(c,ym,d),r=cliCalc(c,ym),gi=c.pay==='giornate',flag=(c.hol[ym]||[]).includes(d),nat=isHol(y,m,d);
  const dd=new Date(y,m,d).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}),rt=gi?r.rate:+c.rate||0;
  const val=k=>gi?(o.we?(k==='on'?(c.wkd?'+'+f(rt):'non pagato'):k==='half'?(c.wkd?'+'+f(rt/2):'non pagato'):''):o.hol?'festivo pagato':(k==='on'?'pagato':k==='half'?'−'+f(rt/2):'−'+f(rt))):(k==='on'?'+'+f(rt):k==='half'?'+'+f(rt/2):'');
  const sh=openSh(`${sheetHead(dd.charAt(0).toUpperCase()+dd.slice(1))}<p class="sub" style="margin:-8px 0 12px">${esc(c.name)}</p>
  <div class="cdch">${[['on','Lavorato'],['half','Mezza giornata'],['off','Non lavorato']].map(([k,n])=>`<button type="button" data-cst="${k}" class="${o.st===k?'on':''}" aria-pressed="${o.st===k}"><i class="${k}"></i><b>${n}</b><small>${val(k)}</small></button>`).join('')}</div>
  ${gi&&!o.we?`<button type="button" class="tog" id="chol" role="switch" aria-checked="${o.hol}" ${nat?'disabled':''} style="margin-top:8px"><span><b>Festivo</b><small>${nat?'Festa nazionale: già segnata e pagata':'Pagato anche se non lavori, per esempio il patrono'}</small></span><i></i></button>`:''}
  <div class="acts"><span></span><button type="button" class="btn" id="cback">Fatto</button></div>`);
  sh.onsubmit=e=>e.preventDefault();
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close'||b.id==='cback')return openCliMonth(c,ym);
    if(b.dataset.cst){const k=b.dataset.cst,cal=c.cal[ym]=c.cal[ym]||{},def=gi?(o.we?'off':'on'):'off';if(k===def)delete cal[d];else cal[d]=k;if(!Object.keys(cal).length)delete c.cal[ym];save();render();openCliMonth(c,ym)}
    if(b.id==='chol'&&!nat){const l=c.hol[ym]=c.hol[ym]||[];if(flag)l.splice(l.indexOf(d),1);else l.push(d);if(!l.length)delete c.hol[ym];save();render();openCliDay(c,ym,d)}}}
function openNewProf(pre,code){const pers=META.list.filter(p=>!p.type),def=pers.find(p=>p.id===META.active)||pers[0];let t=pre==='join'?'casa':'personal',cm=pre==='join'?'join':'new',col=PCOL[0];
  const sh=openSh(`${sheetHead('Nuovo profilo')}<div class="padd">
  <button type="button" data-nt="personal" class="${t==='personal'?'on':''}">${logo()}<span><b>Personale</b><small>Entrate, spese, budget e obiettivi</small></span></button>
  <button type="button" data-nt="pro">${CARD}<span><b>Pro · partita IVA</b><small>Fatture, tasse e scadenze F24, collegato a un profilo personale</small></span></button>
  <button type="button" data-nt="casa" class="${t==='casa'?'on':''}">${casaLogo([PCOL[0],PCOL[1]])}<span><b>Casa · condivisa</b><small>Budget comune con un'altra persona, scambiato con un file cifrato</small></span></button></div>
  <div class="f" id="nlw" style="margin-top:14px"><label for="nlink">Collegato al profilo</label><select id="nlink">${pers.map(p=>`<option value="${esc(p.id)}" ${p===def?'selected':''}>${esc(p.name||'Personale')}</option>`).join('')}</select>
  <p class="sub" id="nlx" style="margin:6px 0 0"></p></div>
  <div id="ncw"><div class="seg" id="ncm" style="margin:4px 0 14px"><button type="button" data-cm="new" class="${cm==='new'?'on':''}">Crea una Casa</button><button type="button" data-cm="join" class="${cm==='join'?'on':''}">Unisciti</button></div>
    <div class="f" id="ncj"><label for="ncode">Codice di invito</label><textarea id="ncode" rows="3" placeholder="Incolla qui il codice che inizia con GZ1">${esc(code||'')}</textarea><button type="button" class="btn sm" id="npaste" style="margin-top:8px">Incolla</button></div>
    <div class="f"><label for="nme">Il tuo nome</label><input id="nme" value="${esc((def&&def.name)||'')}" maxlength="24" autocapitalize="words" placeholder="Il tuo nome"></div>
    <div class="f"><label>Il tuo colore</label><div class="sw mini" id="ncol">${PCOL.map(c=>`<button type="button" data-ncol="${c}" class="${c===col?'on':''}" aria-label="${c}"><i style="background:${c}"></i></button>`).join('')}</div></div></div>
  <div class="acts"><span></span><button class="btn p" type="submit">Continua</button></div>`);
  const upd=()=>{$('#nlw').hidden=t==='personal';$('#ncw').hidden=t!=='casa';$('#ncj').hidden=cm!=='join';$('#nlx').textContent=t==='pro'?'Le fatture incassate entrano lì come entrata; la parte per le tasse va sul conto tasse.':'Le spese di Casa che inserisci tu possono comparire anche lì, e i saldi tra voi diventano un\'entrata o un\'uscita.'};upd();
  sh.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return openProfiles();
    if(b.dataset.nt){t=b.dataset.nt;sh.querySelectorAll('[data-nt]').forEach(z=>z.classList.toggle('on',z===b));upd()}
    if(b.dataset.cm){cm=b.dataset.cm;sh.querySelectorAll('[data-cm]').forEach(z=>z.classList.toggle('on',z===b));upd()}
    if(b.dataset.ncol){col=b.dataset.ncol;sh.querySelectorAll('[data-ncol]').forEach(z=>z.classList.toggle('on',z===b))}
    if(b.id==='npaste'){try{$('#ncode').value=await navigator.clipboard.readText()}catch(_){toast('Tieni premuto nel riquadro e scegli Incolla',null)}}};
  sh.onchange=e=>{if(e.target.id==='nlink'){const p=META.list.find(z=>z.id===e.target.value);if(p&&p.name&&!$('#nme').value.trim())$('#nme').value=p.name}};
  sh.onsubmit=e=>{e.preventDefault();const id='p'+Date.now().toString(36);let n,m={id,name:'',photo:'',title:''};
    if(t==='pro'){const link=$('#nlink').value;n=proBlank(link);n.mode=S.mode;Object.assign(m,{type:'pro',link})}
    else if(t==='casa'){const link=$('#nlink').value,name=$('#nme').value.trim();if(!name){$('#nme').focus();return}let host=null;
      if(cm==='join'){const iv=parseInvite($('#ncode').value);if(!iv){toast('Codice di invito non valido',null);$('#ncode').focus();return}
        if(META.list.some(p=>p.type==='casa'&&loadS(p.id).cid===iv.cid)){toast('Questa Casa è già su questo telefono',null);return}
        host=iv.host;if(col===host.col)col=PCOL.find(c=>c!==host.col);n=casaBlank({cid:iv.cid,key:iv.key,host,qa:iv.qa,link,name,col});m.name=iv.pname}
      else{n=casaBlank({link,name,col});m.name='Casa'}
      n.mode=S.mode;Object.assign(m,{type:'casa',link,cols:[col,host?host.col:PCOL.find(c=>c!==col)],with:host?host.name:''})}
    else{n=blank();n.theme=isPro()||isCasa()?undefined:S.theme;n.mode=S.mode;n.pinAsked=true}
    try{localStorage.setItem(pkey(id),JSON.stringify(n))}catch(e){toast('Memoria del telefono piena',null);return}
    META.list.push(m);saveMeta();
    if(t==='casa'&&cm==='join'){closeSheet();switchProfile(id);setTimeout(()=>toast(`Fatto! Ora tocca Invia modifiche e manda il file a ${m.with}`,null),500);return}
    openProfEdit(id,true)}}
function proWipe(full){const lk=plink(),raw=lk?localStorage.getItem(pkey(lk.id)):null,old=JSON.stringify(S),me=META.active;
  withLinked(s=>{s.tx=s.tx.filter(x=>x.pro!==me);s.gir=(s.gir||[]).filter(x=>x.pro!==me)});
  if(full){const b=proBlank(S.link);b.ptheme=S.ptheme;b.mode=S.mode;S=b}else{S.invoices=[];S.expenses=[];S.payments=[];S.dueOv={};S.dueD={}}
  save();render();toast(full?'Profilo azzerato':'Fatture e versamenti cancellati',()=>{S=JSON.parse(old);try{if(raw!=null)localStorage.setItem(pkey(lk.id),raw)}catch(_){}save();render()})}
/* clic nelle pagine Pro; true = gestito */
function proClick(e){const b=e.target.closest('button');if(!b)return false;const d=b.dataset;
  if(d.inv){openInv(S.invoices.find(i=>i.id===d.inv));return true}
  if(d.pexp){openExp(S.expenses.find(i=>i.id===d.pexp));return true}
  if(d.due){openDue(d.due);return true}
  if(d.pay){openPay(S.payments.find(p=>p.id===d.pay));return true}
  if(d.pnew){pNew(d.pnew);return true}
  if(d.pft){pft=d.pft;render();return true}
  if(b.id==='cnew2'){openClient();return true}
  if(d.cli){const c=S.clients.find(x=>x.id===d.cli);if(c)openCliMonth(c,TODAY.slice(0,7));return true}
  if(d.pgo2){location.hash='#'+d.pgo2;return true}
  if(d.pgo){goSec=d.pgo;location.hash='#impostazioni';return true}
  if(d.iss||d.isk){const o=pToIssue()[+(d.iss||d.isk)];if(!o)return true;const pl=o.c.last;o.c.last=o.ym;
    if(d.isk){save();render();toast('Saltata',()=>{o.c.last=pl;save();render()});return true}
    const inv=cliInv(o.c,o.ym);S.invoices.push(inv);save();render();toast(`Fattura ${inv.num} emessa`,()=>{S.invoices=S.invoices.filter(z=>z!==inv);o.c.last=pl;save();render()});return true}
  if(d.pt){S.ptheme=d.pt;S.pacc=null;applyTheme();save();render();return true}
  if(d.pacc){S.pacc=d.pacc;applyTheme();save();render();return true}
  if(d.psb){const k=d.psb;let v=d.v;if(k==='aliq'||k==='gs')v=+v;if(k==='rid35'||k==='inc35')v=v==='true';S.set[k]=v;save();render();return true}
  if(b.id==='pacc'){const a=r2(+b.dataset.a),gid='r'+Date.now();S.set.saldoTasse=r2((+S.set.saldoTasse||0)+a);withLinked(s=>{(s.gir=s.gir||[]).push({id:gid,d:TODAY,a,desc:'Accantonamento tasse',pro:META.active})});save();render();
    toast(`${f(a)} nel salvadanaio`,()=>{S.set.saldoTasse=r2(S.set.saldoTasse-a);withLinked(s=>{s.gir=(s.gir||[]).filter(x=>x.id!==gid)});save();render()});return true}
  if(b.id==='pupd'){const st=S.set;for(const k in OLDV)if(+st[k]===OLDV[k])st[k]=PSET[k];st.valY=VALY;save();render();toast(`Valori ${VALY} in uso`,null);return true}
  if(b.id==='pwipe'){proWipe(false);return true}
  if(b.id==='preset'){proWipe(true);return true}
  return false}
function proChange(el){  if(el.dataset.ps){const k=el.dataset.ps,v=el.value.trim();S.set[k]=(k==='prevImp'||k==='prevInps')&&v===''?'':Math.max(0,parseFloat(v)||0);save();render();return true}
  if(el.id==='plink'){S.link=el.value;const m=prof();m.link=el.value;saveMeta();save();render();toast(`Collegato a ${(plink()||{}).name||'Personale'}`,null);return true}
  return false}
/* profili: elenco in PM, dati di ogni profilo nella sua chiave (il primo resta in K) */
/* ================= CASA: profilo condiviso tra due persone ================= */
const isCasa=()=>S.type==='casa';
const rid=n=>Array.from(rnd(n),b=>'0123456789abcdefghijklmnopqrstuvwxyz'[b%36]).join('');
const b64u=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s)};
const ub64u=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const hs=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const CCATS=[['spesa','Spesa','S'],['bollette','Bollette','S'],['casa','Casa e affitto','S'],['fuori','Uscite insieme','S'],['arredo','Arredamento','S'],['altro','Altro','S']];
const PCOL=['#9cbfa9','#a3b2cf','#e0a98f','#c7a3cf','#e2c46e','#8fc7c9'];
const CTH={aurora:'Aurora',ceramica:'Ceramica',ardesia:'Ardesia'};
const ctName=k=>CTH[k]||CTH.ceramica;
function casaBlank(o){const me='u'+rid(8),cats=CCATS.map(([id,name,t])=>({id,name,t,budget:0}));
  return{type:'casa',cid:o.cid||'c'+rid(12),key:o.key||b64u(rnd(32)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),me,link:o.link,
    ppl:[...(o.host?[o.host]:[]),{id:me,name:o.name,col:o.col,o:o.host?1:0}],qa:o.qa??50,saldo:0,goal:0,cats,methods:[...METHODS],tx:[],goals:[],
    settle:[],hist:[],tomb:{},skip:[],conf:[],applied:[],ctheme:'ceramica',pinAsked:true,
    sync:{base:{cats:Object.fromEntries(cats.map(c=>[c.id,{...c}])),ppl:o.host?{[o.host.id]:{...o.host}}:{},cfg:{cfg:{id:'cfg',qa:o.qa??50}}},sent:{}}}}
function casaFix(s){for(const k of['settle','hist','skip','conf','applied','ppl','goals'])if(!Array.isArray(s[k]))s[k]=[];if(!s.tomb)s.tomb={};if(!s.sync)s.sync={base:{},sent:{}};if(!s.sync.base)s.sync.base={};if(!s.sync.sent)s.sync.sent={};if(s.qa==null)s.qa=50}
/* persone */
const cPl=(s=S)=>[...(s.ppl||[])].sort((a,b)=>(a.o||0)-(b.o||0));
const meP=(s=S)=>cPl(s).find(p=>p.id===s.me)||{id:s.me,name:'Tu',col:PCOL[0]};
const otP=(s=S)=>cPl(s).find(p=>p.id!==s.me)||{id:'?',name:"L'altra persona",col:PCOL.find(c=>c!==meP(s).col),none:1};
const pBy=(id,s=S)=>cPl(s).find(p=>p.id===id)||(id===s.me?meP(s):otP(s));
const pCol=(p,s=S)=>p.id!==s.me&&s.ocol?s.ocol:p.col;
const ini=p=>esc((p.name||'?').trim().charAt(0).toUpperCase()||'?');
const who=(p,s=S)=>`<span class="who" style="background:${esc(pCol(p,s))}">${ini(p)}</span>`;
const firstId=(s=S)=>(cPl(s)[0]||{}).id;
const qaOf=(x,s=S)=>x.qa==null?s.qa:x.qa;
const pctOf=(x,pid,s=S)=>pid===firstId(s)?qaOf(x,s):100-qaOf(x,s);
const myQa=(myPct,s=S)=>s.me===firstId(s)?myPct:100-myPct;
/* chi deve a chi: positivo = l'altra persona deve a me */
function cBal(s=S){const me=s.me;let r=0;
  for(const x of s.tx)if(x.t==='S'&&x.rest){if(x.by===me)r+=x.amt*(100-pctOf(x,me,s))/100;else r-=x.amt*pctOf(x,me,s)/100}
  for(const z of s.settle){if(z.to===me)r-=z.a;else if(z.from===me)r+=z.a}return r2(r)}
/* temi Casa: Aurora, Ceramica, Ardesia */
const CTX={};
function waves(dark){const k='w'+dark;if(CTX[k])return CTX[k];const st=dark?'#fff':'#203050',so=dark?'.07':'.08',W=120,L=9;
  const wv=y=>`M0 ${y} Q 15 ${y-4.5} 30 ${y} T 60 ${y} T 90 ${y} T 120 ${y}`,band=(y1,y2)=>`${wv(y1)} L120 ${y2} Q 105 ${y2+4.5} 90 ${y2} T 60 ${y2} T 30 ${y2} T 0 ${y2} Z`;
  const g=(id,f,o)=>`<filter id='${id}' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='2' seed='${id.length*7}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${dark?1:.12}  0 0 0 0 ${dark?1:.18}  0 0 0 0 ${dark?1:.3}  0 0 0 ${o} -${(o*.42).toFixed(3)}'/></filter>`;
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${L*4}'><defs>${g('a',1.5,dark?.16:.14)}${g('bb',1.8,dark?.11:.1)}${g('ccc',2,dark?.07:.06)}`
   +`<clipPath id='p1'><path d='${band(4.5,13.5)}'/></clipPath><clipPath id='p3'><path d='${band(22.5,31.5)}'/></clipPath><clipPath id='p2'><path d='${band(13.5,22.5)}'/></clipPath></defs>`
   +`<rect width='${W}' height='${L*4}' filter='url(#a)' clip-path='url(#p1)'/><rect width='${W}' height='${L*4}' filter='url(#bb)' clip-path='url(#p3)'/><rect width='${W}' height='${L*4}' filter='url(#ccc)' clip-path='url(#p2)'/>`
   +`<g fill='none' stroke='${st}' stroke-opacity='${so}' stroke-width='1'>${[4.5,13.5,22.5,31.5].map(y=>`<path d='${wv(y)}'/>`).join('')}</g></svg>`;
  return CTX[k]=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`}
/* colore della persona reso più vivo (stessa tinta) */
function vivid(hex,l){let r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,sa=0;const d=mx-mn;
  if(d){sa=1;h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return `hsl(${h.toFixed(0)} ${sa?72:0}% ${l}%)`}
function applyCasa(st){const r=document.documentElement,ct=CTH[S.ctheme]?S.ctheme:'ceramica',A=meP(),B=otP();r.dataset.ct=ct;
  st.setProperty('--ca',pCol(A));st.setProperty('--cb',pCol(B));st.setProperty('--cav',vivid(pCol(A),62));st.setProperty('--cbv',vivid(pCol(B),62));st.setProperty('--cal',vivid(pCol(A),42));st.setProperty('--cbl',vivid(pCol(B),45));
  const V=ct==='ardesia'?{bg:['#eef2f6','#0e1114'],ink:['#1c232b','#e6ebf1'],mute:['#5d6976','#9ea9b5'],line:['#d6dee7','#232a31'],panel:['#f8fafc','#14181c'],track:['#e1e7ee','#20262d'],bar:['#3f5f80','#b9cce0'],soft:['#9fb4ca','#4b5d70'],mint:['#dde6ef','#1c232b'],mink:['#1c232b','#d4dfeb']}
    :ct==='ceramica'?{bg:['#f4eee6','#12100e'],ink:['#2b211b','#ece4da'],mute:['#7a6a5e','#a89c90'],line:['#e4d8ca','#2a2420'],panel:['#fbf7f2','#1a1613'],track:['#eadfd2','#26201c'],bar:['#b5654a','#d9b9a2'],soft:['#d9a58c','#7b5e4f'],mint:['#f1dccd','#2b231e'],mink:['#2b211b','#e3cfbd']}
    :{bg:['#f6f5fb','#0b0b10'],ink:['#1d1d2b','#eef0f6'],mute:['#646478','#a4a6b8'],line:['#e4e3ef','#24242e'],panel:['#ffffff','#13131a'],track:['#e9e8f2','#22222c'],bar:['#5b57a6','#c9c6ff'],soft:['#b9b6e6','#4a4880'],mint:['#e8e6fb','#1d1c2e'],mink:['#1d1d2b','#eef0f6']};
  for(const[k,v]of Object.entries(V))st.setProperty('--'+k,`light-dark(${v[0]},${v[1]})`);
  st.setProperty('--inc','var(--bar)');
  /* Ceramica e Ardesia prendono i colori scelti: barre, riflessi e un velo sullo sfondo */
  if(ct!=='aurora'){st.setProperty('--bar','light-dark(color-mix(in srgb,var(--ca) 72%,#000),color-mix(in srgb,var(--ca) 80%,#fff))');
    st.setProperty('--soft','color-mix(in srgb,var(--ca) 45%,light-dark(#fff,#000))');
    st.setProperty('--bg',`light-dark(color-mix(in srgb,var(--ca) 12%,${V.bg[0]}),color-mix(in srgb,var(--ca) 10%,${V.bg[1]}))`);
    st.setProperty('--panel',`light-dark(color-mix(in srgb,var(--ca) 8%,${V.panel[0]}),color-mix(in srgb,var(--ca) 9%,${V.panel[1]}))`);
    st.setProperty('--mint','color-mix(in srgb,var(--ca) 20%,light-dark(#fff,#000))');
    st.setProperty('--ink',ct==='ardesia'?'light-dark(#1c232b,#e6ebf1)':'light-dark(color-mix(in srgb,var(--ca) 25%,#1d1a18),#ece8e4)');
    st.setProperty('--mute','light-dark(color-mix(in srgb,var(--ca) 25%,#6e6862),#a8a29c)')}
  st.setProperty('--tex',ct==='aurora'?waves(1):'none');st.setProperty('--texl',ct==='aurora'?waves(0):'none')}
/* tiene aggiornati nome e colori della Casa nella lista profili */
function casaMeta(){const p=prof();if(!p||p.type!=='casa')return;p.cols=[pCol(meP()),pCol(otP())];p.with=otP().none?'':otP().name;p.link=S.link;saveMeta()}
const casaLogo=cols=>`<span class="clogo" style="background:linear-gradient(90deg,${esc(cols[0])} 50%,${esc(cols[1])} 50%)"></span>`;

/* ---------- QR (byte, correzione M, versioni 1-10), niente librerie esterne ---------- */
function qrSvg(text){const data=[...new TextEncoder().encode(text)];
  const SP=[0,[1,16,0,0,10],[1,28,0,0,16],[1,44,0,0,26],[2,32,0,0,18],[2,43,0,0,24],[4,27,0,0,16],[4,31,0,0,18],[2,38,2,39,22],[3,36,2,37,22],[4,43,1,44,26]];
  const AL=[0,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
  let v=1;for(;v<=10;v++){const s=SP[v];if(data.length*8<=(s[0]*s[1]+s[2]*s[3])*8-4-(v<10?8:16))break}if(v>10)return'';
  const[b1,d1,b2,d2,ecn]=SP[v],dc=b1*d1+b2*d2,bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>>i&1)};
  put(4,4);put(data.length,v<10?8:16);data.forEach(b=>put(b,8));put(0,Math.min(4,dc*8-bits.length));while(bits.length%8)bits.push(0);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=0;cw.length<dc;p^=1)cw.push(p?0x11:0xEC);
  const EX=[],LG=[];let x=1;for(let i=0;i<255;i++){EX[i]=EX[i+255]=x;LG[x]=i;x<<=1;if(x&256)x^=0x11d}const mul=(a,b)=>a&&b?EX[LG[a]+LG[b]]:0;
  let g=[1];for(let i=0;i<ecn;i++){const n=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){n[j]^=g[j];n[j+1]^=mul(g[j],EX[i])}g=n}
  const rs=d=>{const r=new Array(ecn).fill(0);for(const c of d){const f=c^r.shift();r.push(0);for(let j=0;j<ecn;j++)r[j]^=mul(g[j+1],f)}return r};
  const bl=[];let k=0;for(let i=0;i<b1+b2;i++){const n=i<b1?d1:d2,d=cw.slice(k,k+n);k+=n;bl.push({d,e:rs(d)})}
  const fin=[];for(let i=0;i<Math.max(d1,d2);i++)for(const b of bl)if(i<b.d.length)fin.push(b.d[i]);for(let i=0;i<ecn;i++)for(const b of bl)fin.push(b.e[i]);
  const N=17+4*v,M=[...Array(N)].map(()=>new Array(N).fill(false)),F=[...Array(N)].map(()=>new Array(N).fill(false)),set=(r,c,on)=>{M[r][c]=on;F[r][c]=true};
  const fp=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){const R=r+i,C=c+j;if(R<0||C<0||R>=N||C>=N)continue;const a=Math.max(Math.abs(i-3),Math.abs(j-3));set(R,C,a!==2&&a!==4)}};
  fp(0,0);fp(0,N-7);fp(N-7,0);for(let i=8;i<N-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  const A=AL[v],L=A[A.length-1];for(const r of A)for(const c of A){if((r===6&&c===6)||(r===6&&c===L)||(r===L&&c===6))continue;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)set(r+i,c+j,Math.max(Math.abs(i),Math.abs(j))!==1)}
  for(let i=0;i<9;i++){F[8][i]=F[i][8]=true}for(let i=0;i<8;i++){F[8][N-1-i]=F[N-1-i][8]=true}set(N-8,8,true);
  if(v>=7){let rem=v;for(let i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1f25);const vb=v<<12|rem;for(let i=0;i<18;i++){const on=!!(vb>>>i&1),a=N-11+i%3,b=Math.floor(i/3);set(a,b,on);set(b,a,on)}}
  let bi=0;for(let right=N-1;right>=1;right-=2){if(right===6)right=5;for(let vt=0;vt<N;vt++)for(let j=0;j<2;j++){const c=right-j,up=((right+1)&2)===0,r=up?N-1-vt:vt;if(!F[r][c]){if(bi<fin.length*8)M[r][c]=((fin[bi>>>3]>>>(7-(bi&7)))&1)===1;bi++}}}
  const MF=[(c,r)=>(c+r)%2===0,(c,r)=>r%2===0,(c,r)=>c%3===0,(c,r)=>(c+r)%3===0,(c,r)=>(Math.floor(c/3)+Math.floor(r/2))%2===0,(c,r)=>c*r%2+c*r%3===0,(c,r)=>(c*r%2+c*r%3)%2===0,(c,r)=>((c+r)%2+c*r%3)%2===0];
  const fmt=(G,m)=>{const d=m;let rem=d;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);const b=(d<<10|rem)^0x5412,B=i=>!!(b>>>i&1);
    for(let i=0;i<=5;i++)G[i][8]=B(i);G[7][8]=B(6);G[8][8]=B(7);G[8][7]=B(8);for(let i=9;i<15;i++)G[8][14-i]=B(i);for(let i=0;i<8;i++)G[8][N-1-i]=B(i);for(let i=8;i<15;i++)G[N-15+i][8]=B(i);G[N-8][8]=true};
  const pen=G=>{let p=0,dark=0;for(let a=0;a<2;a++)for(let i=0;i<N;i++){let run=1,line='';for(let j=0;j<N;j++){const v1=a?G[j][i]:G[i][j];line+=v1?'1':'0';if(v1)dark+=a?0:1;if(j&&v1===(a?G[j-1][i]:G[i][j-1])){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}
      for(const pt of['10111010000','00001011101'])for(let s=line.indexOf(pt);s>=0;s=line.indexOf(pt,s+1))p+=40}
    for(let i=0;i<N-1;i++)for(let j=0;j<N-1;j++){const c=G[i][j];if(c===G[i+1][j]&&c===G[i][j+1]&&c===G[i+1][j+1])p+=3}
    return p+10*Math.floor(Math.abs(dark*100/(N*N)-50)/5)};
  let best=null,bp=1e9;for(let m=0;m<8;m++){const G=M.map((row,r)=>row.map((on,c)=>F[r][c]?on:on!==MF[m](c,r)));fmt(G,m);const p=pen(G);if(p<bp){bp=p;best=G}}
  let d='';best.forEach((row,r)=>row.forEach((on,c)=>{if(on)d+=`M${c+4} ${r+4}h1v1h-1z`}));
  return `<svg class="qr" viewBox="0 0 ${N+8} ${N+8}" shape-rendering="crispEdges" role="img" aria-label="QR di invito"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}

/* ---------- invito ---------- */
function inviteCode(){const A=meP(),p=prof();return['GZ1',S.cid,S.key,A.id,S.qa,(A.col||'').replace('#',''),(A.name||'').slice(0,24),(p.name||'Casa').slice(0,24)].map(z=>encodeURIComponent(String(z))).join('~')}
const inviteURL=()=>location.origin+location.pathname+'#join='+inviteCode();
function parseInvite(t){t=String(t||'').trim();const m=t.match(/(GZ1~[^\s#]+)/);if(!m)return null;const a=m[1].split('~').map(z=>{try{return decodeURIComponent(z)}catch(e){return z}});
  if(a.length<8||!/^c[a-z0-9]+$/.test(a[1])||!/^[A-Za-z0-9_-]{40,}$/.test(a[2]))return null;
  return{cid:a[1],key:a[2],host:{id:a[3],name:a[6]||'Casa',col:/^[0-9a-f]{6}$/i.test(a[5])?'#'+a[5]:PCOL[0],o:0},qa:Math.max(0,Math.min(100,+a[4]||50)),pname:a[7]||'Casa'}}
function openInvite(){const A=meP();S.sync.base.ppl={...(S.sync.base.ppl||{}),[A.id]:{...A}};S.sync.base.cfg={cfg:{id:'cfg',qa:S.qa}};save();
  const sh=openSh(`${sheetHead('Invita in Casa')}
  <p class="sub" style="margin:-6px 0 12px">Sull'altro iPhone apri la <b>Fotocamera</b> e inquadra il QR: si apre una pagina con il codice di invito.</p>
  <div class="qrb">${qrSvg(inviteURL())}</div>
  <ol class="howto"><li>Sull'altro iPhone tocca <b>Copia codice</b> nella pagina che si apre.</li><li>Poi apri Gruzzolo → Profili → Nuovo profilo → <b>Casa</b> → <b>Unisciti</b> e incolla il codice.</li><li>L'altra persona tocca <b>Invia modifiche</b> e ti manda il file; tu lo apri con <b>Ricevi modifiche</b>.</li></ol>
  <p class="sub">Il codice contiene la chiave che cifra i file della Casa: mostralo solo all'altra persona. Non passa da nessun server.</p>
  <div class="acts"><button type="button" class="btn" id="ccopy">Copia codice</button><button type="button" class="btn p" id="cdone">Fatto</button></div>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close'||b.id==='cdone')return closeSheet();
    if(b.id==='ccopy')copyText(inviteCode())}}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Codice copiato',null)}catch(e){toast('Copia non riuscita: tieni premuto il codice e copialo a mano',null)}}
/* pagina che si apre dalla Fotocamera */
function joinPage(code){const iv=parseInvite(code);if(!iv)return;const d=document.createElement('div');d.className='jov';
  d.innerHTML=`<div class="jin"><div class="jlogo">${casaLogo([iv.host.col,'#a3b2cf'])}</div><h1>Invito in “${esc(iv.pname)}”</h1><p>${esc(iv.host.name)} ti invita a condividere il budget di casa su Gruzzolo.</p>
  <ol class="howto"><li>Tocca <b>Copia codice</b>.</li><li>Apri Gruzzolo dalla schermata Home → Profili → Nuovo profilo → <b>Casa</b> → <b>Unisciti</b>.</li><li>Incolla il codice e scegli il tuo nome e il tuo colore.</li></ol>
  <textarea readonly rows="3" class="jcode">${esc(code)}</textarea>
  <div class="acts" style="justify-content:center"><button type="button" class="btn" id="jclose">Chiudi</button><button type="button" class="btn p" id="jcopy">Copia codice</button></div>
  ${matchMedia('(display-mode: standalone)').matches||navigator.standalone?'<button type="button" class="btn" id="jhere" style="margin-top:10px">Unisciti in questa app</button>':''}</div>`;
  document.body.appendChild(d);
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='jcopy')copyText(code);if(b.id==='jclose')d.remove();if(b.id==='jhere'){d.remove();if(!locked)openNewProf('join',code)}}}

/* ---------- sincronizzazione con file cifrato ---------- */
const CK=['tx','cats','goals','moves','settle','ppl','cfg','lists','items'];
function cState(s){const m=a=>Object.fromEntries(a.map(x=>[x.id,x]));
  return{tx:m(s.tx),cats:m(s.cats),goals:m(s.goals.map(({moves,m50,m100,...g})=>g)),moves:m(s.goals.flatMap(g=>(g.moves||[]).map(x=>({...x,g:g.id})))),settle:m(s.settle||[]),ppl:m(s.ppl||[]),cfg:{cfg:{id:'cfg',qa:s.qa}},lists:m((s.lists||[]).map(({items,...l})=>l)),items:m((s.lists||[]).flatMap(l=>(l.items||[]).map(x=>({...x,l:l.id}))))}}
function cHashes(s=S){const C=cState(s),o={};for(const k of CK)for(const id in C[k])o[k+':'+id]=hs(JSON.stringify(C[k][id]));return o}
function cPending(){const now=cHashes(),sent=S.sync.sent||{};let n=0;for(const k in now)if(now[k]!==sent[k])n++;for(const k in sent)if(!(k in now))n++;return n}
function casaTombs(){const C=cState(S),B=S.sync.base||{},sent=S.sync.sent||{};
  for(const k of CK){for(const id in(B[k]||{}))if(!C[k][id]){S.tomb[id]=1;delete B[k][id]}}
  for(const key in sent){const i=key.indexOf(':'),k=key.slice(0,i),id=key.slice(i+1);if(k!=='cfg'&&!C[k][id])S.tomb[id]=1}}
function casaPayload(){casaTombs();return{cid:S.cid,from:S.me,ts:Date.now(),tx:S.tx,cats:S.cats,goals:S.goals.map(({m50,m100,...g})=>g),settle:S.settle,ppl:S.ppl,qa:S.qa,hist:S.hist,tomb:S.tomb,skip:S.skip||[],lists:S.lists||[]}}
const cKey=(s=S)=>crypto.subtle.importKey('raw',ub64u(s.key),'AES-GCM',false,['encrypt','decrypt']);
async function casaSend(){try{save();const p=casaPayload(),iv=rnd(12),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await cKey(),new TextEncoder().encode(JSON.stringify(p)));
    const name=`gruzzolo-casa-${TODAY}.json`,file=new File([JSON.stringify({app:'gruzzolo-casa',v:1,cid:S.cid,iv:b64u(iv),data:b64u(ct)})],name,{type:'application/json'});
    let ok=false;if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});ok=true}catch(e){if(e.name==='AbortError')return}}
    if(!ok){const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
    S.sync.sent=cHashes();S.sync.sentOn=TODAY;save();render();toast(`File pronto: mandalo a ${otP().none?"l'altra persona":otP().name}`,null)}
  catch(e){toast('Invio non riuscito su questo browser',null)}}
function casaPick(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(f)casaReceive(f)};i.click()}
async function casaReceive(file){let o,d;try{o=JSON.parse(await file.text())}catch(e){toast('File non valido',null);return}
  if(!o||o.app!=='gruzzolo-casa'){toast('Questo non è un file di Casa',null);return}
  if(o.cid!==S.cid){toast('Questo file è di un\'altra Casa',null);return}
  try{d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64u(o.iv)},await cKey(),ub64u(o.data))))}catch(e){toast('Il file non si apre con la chiave di questa Casa',null);return}
  if(d.from===S.me){toast('Questo file l\'hai inviato tu',null);return}
  const old=JSON.stringify(S),n=casaMerge(d);save();casaMeta();applyTheme();render();
  toast(n.conf?`Modifiche ricevute: ${n.conf} da decidere`:`Modifiche ricevute${n.add?`: ${n.add} novità`:''}`,()=>{S=JSON.parse(old);cPrev=null;save();casaMeta();applyTheme();render()})}
const eqv=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function casaMerge(R){casaTombs();const L=cState(S),Rs=cState({...R,goals:R.goals||[],qa:R.qa,lists:R.lists||[]}),B=S.sync.base||{},T={...S.tomb,...(R.tomb||{})},out={},nb={},conf=[];let add=0;
  for(const k of CK){out[k]={};nb[k]={};const ids=new Set([...Object.keys(L[k]),...Object.keys(Rs[k])]);
    for(const id of ids){if(T[id])continue;const l=L[k][id],r=Rs[k][id],b=(B[k]||{})[id];
      if(!r){out[k][id]=nb[k][id]=l;continue}
      if(!l){out[k][id]=nb[k][id]=r;add++;continue}
      if(eqv(l,r)){out[k][id]=nb[k][id]=l;continue}
      const res={},base={};for(const f of new Set([...Object.keys(l),...Object.keys(r)])){const lv=l[f],rv=r[f],bv=b?b[f]:undefined;
        if(eqv(lv,rv)||(b&&eqv(rv,bv))){res[f]=base[f]=lv}else if(b&&eqv(lv,bv)){res[f]=base[f]=rv}
        else if(k==='lists'||k==='items'){res[f]=f==='done'?(lv||rv):lv;base[f]=f==='done'?res[f]:rv}
        else{res[f]=lv;base[f]=rv;conf.push({k,id,f,mine:lv,theirs:rv,g:l.g})}}
      for(const f in res)if(res[f]===undefined){delete res[f];delete base[f]}
      out[k][id]=res;nb[k][id]=base}}
  const loc=new Map(S.goals.map(g=>[g.id,g]));
  S.tx=Object.values(out.tx);S.cats=Object.values(out.cats);S.settle=Object.values(out.settle);S.ppl=Object.values(out.ppl);S.qa=out.cfg.cfg?out.cfg.cfg.qa:S.qa;
  S.goals=Object.values(out.goals).map(g=>{const o=loc.get(g.id)||{};return{...g,m50:o.m50,m100:o.m100,moves:Object.values(out.moves).filter(x=>x.g===g.id).map(({g:_,...x})=>x)}});
  S.lists=Object.values(out.lists).map(l=>({...l,items:Object.values(out.items).filter(x=>x.l===l.id).map(({l:_,...x})=>x)}));
  const H=new Map(S.hist.map(h=>[h.id,h]));for(const h of R.hist||[])H.set(h.id,h);S.hist=[...H.values()].sort((a,b)=>a.d.localeCompare(b.d)).slice(-300);
  S.tomb=T;S.skip=[...new Set([...(S.skip||[]),...(R.skip||[])])];
  const keep=(S.conf||[]).filter(c=>!conf.some(z=>z.k===c.k&&z.id===c.id&&z.f===c.f)&&out[c.k]&&out[c.k][c.id]&&!(Rs[c.k][c.id]&&eqv(Rs[c.k][c.id][c.f],out[c.k][c.id][c.f])));
  S.conf=[...keep,...conf];S.sync.base=nb;S.sync.got=TODAY;
  for(const z of S.settle)applySettle(z);cPrev=null;return{add,conf:S.conf.length}}
/* rimborsi: quando si salda, il profilo personale collegato registra l'entrata o l'uscita */
function applySettle(z){if((S.applied||[]).includes(z.id))return;S.applied=[...(S.applied||[]),z.id];if(z.from!==S.me&&z.to!==S.me)return;
  const lk=S.link&&META.list.find(p=>p.id===S.link&&!p.type);if(!lk)return;const o=pBy(z.from===S.me?z.to:z.from),inc=z.to===S.me;
  withProf(lk.id,s=>{if(inc)ensureCat(s,'rimb','Rimborsi ricevuti','E');else ensureCat(s,'quote','Quote restituite','S');
    s.tx.push({id:'k'+z.id,d:z.d,t:inc?'E':'S',c:inc?'rimb':'quote',desc:inc?`Rimborso da ${o.name}`:`Quota restituita ${/^[aeiouAEIOU]/.test(o.name)?'ad':'a'} ${o.name}`,amt:z.a,m:s.methods.includes('Bonifico')?'Bonifico':s.methods[0],rec:false,nec:'N',note:'Da Casa'})})}
function withProf(id,fn){const s=loadS(id);fn(s);try{localStorage.setItem(pkey(id),JSON.stringify(s));return true}catch(e){return false}}
/* cronologia: chi ha fatto cosa, scritta a ogni salvataggio */
let cPrev=null,cPrevS=null;
function cLab(s){const m=new Map(),cn=id=>(s.cats.find(c=>c.id===id)||{name:'Spesa'}).name;
  for(const x of s.tx)m.set('t'+x.id,{h:JSON.stringify(x),a:`Ha aggiunto ${x.desc||cn(x.c)} · ${f(x.amt)}`,e:`Ha modificato ${x.desc||cn(x.c)} · ${f(x.amt)}`,d:`Ha eliminato ${x.desc||cn(x.c)} · ${f(x.amt)}`});
  for(const g of s.goals){const{moves,m50,m100,...r}=g;m.set('g'+g.id,{h:JSON.stringify(r),a:`Ha creato l'obiettivo ${g.name}`,e:`Ha modificato l'obiettivo ${g.name}`,d:`Ha eliminato l'obiettivo ${g.name}`});
    for(const x of g.moves||[])m.set('m'+x.id,{h:JSON.stringify(x),a:`Ha ${x.a>0?'versato':'prelevato'} ${f(Math.abs(x.a))} ${x.a>0?'in':'da'} ${g.name}`,e:`Ha modificato un versamento in ${g.name}`,d:`Ha tolto un versamento di ${f(Math.abs(x.a))} da ${g.name}`})}
  for(const z of s.settle||[])m.set('s'+z.id,{h:JSON.stringify(z),a:`Ha segnato un saldo di ${f(z.a)}`,e:`Ha modificato un saldo`,d:`Ha annullato un saldo di ${f(z.a)}`});return m}
function casaTrack(){const now=cLab(S);if(!cPrev||cPrevS!==S){cPrev=now;cPrevS=S;return}const out=[];
  for(const[k,v]of now){const o=cPrev.get(k);if(!o)out.push(v.a);else if(o.h!==v.h)out.push(v.e)}for(const[k,v]of cPrev)if(!now.has(k))out.push(v.d);
  const d=new Date().toISOString();out.forEach(t=>S.hist.push({id:'h'+Date.now().toString(36)+rid(4),d,by:S.me,t}));if(S.hist.length>300)S.hist=S.hist.slice(-300);cPrev=now}
function casaHist(cs,t){(cs.hist=cs.hist||[]).push({id:'h'+Date.now().toString(36)+rid(4),d:new Date().toISOString(),by:cs.me,t})}

/* ---------- spese collegate Personale <-> Casa ---------- */
const casaOf=pid=>META.list.find(p=>p.type==='casa'&&p.link===pid);
const mapCat=(id,to)=>to.cats.some(c=>c.id===id&&c.t==='S')?id:(to.cats.find(c=>c.id==='altro')||to.cats.find(c=>c.id==='casa')||to.cats.find(c=>c.t==='S')||{}).id;
/* dal Personale: crea, aggiorna o toglie la copia in Casa */
function pairToCasa(o,old,on,rest,myPct){const cp=casaOf(META.active);if(!cp)return;const cid=old&&old.casa?old.casa.id:'x'+Date.now().toString(36)+rid(3);
  withProf(cp.id,cs=>{casaFix(cs);const i=cs.tx.findIndex(z=>z.id===cid);
    if(!on){if(i>=0){casaHist(cs,`Ha eliminato ${cs.tx[i].desc||'una spesa'} · ${f(cs.tx[i].amt)}`);cs.tx.splice(i,1)}return}
    const prev=i>=0?cs.tx[i]:{};const n={...prev,id:cid,d:o.d,t:'S',c:prev.c&&cs.cats.some(c=>c.id===prev.c)?prev.c:mapCat(o.c,cs),desc:o.desc,amt:o.amt,m:o.m,rec:false,nec:o.nec,note:o.note,by:cs.me,rest:!!rest,ptx:o.id};
    if(rest)n.qa=myQa(myPct,cs);else delete n.qa;
    if(i>=0)cs.tx[i]=n;else cs.tx.push(n);casaHist(cs,`${i>=0?'Ha modificato':'Ha aggiunto'} ${n.desc||'una spesa'} · ${f(n.amt)}`)});
  if(on)o.casa={p:cp.id,id:cid};else delete o.casa}
/* da Casa: crea, aggiorna o toglie la copia nel Personale collegato */
function pairToPers(o,old,on){const lk=S.link&&META.list.find(p=>p.id===S.link&&!p.type);if(!lk)return;const pid=old&&old.ptx?old.ptx:'u'+Date.now()+'c';
  withProf(lk.id,s=>{const i=s.tx.findIndex(z=>z.id===pid);if(!on){if(i>=0)s.tx.splice(i,1);return}
    const prev=i>=0?s.tx[i]:{};const n={...prev,id:pid,d:o.d,t:'S',c:prev.c&&s.cats.some(c=>c.id===prev.c)?prev.c:mapCat(o.c,s),desc:o.desc,amt:o.amt,m:s.methods.includes(o.m)?o.m:s.methods[0],rec:false,nec:o.nec,note:o.note,casa:{p:META.active,id:o.id},ap:o.ap};
    if(i>=0)s.tx[i]=n;else s.tx.push(n)});
  if(on)o.ptx=pid;else delete o.ptx}
function pairDel(x){if(isCasa()&&x.ptx&&x.by===S.me)pairToPers(x,x,false);else if(!isCasa()&&x.casa)pairToCasa(x,x,false)}
/* blocco "da restituire" con le quote, usato nella scheda di Casa e in quella del Personale */
function restBlock(cs,x,amt){const A=meP(cs),B=otP(cs),mine=x.rest?pctOf(x,cs.me,cs):pctOf({},cs.me,cs);
  return `<label class="flag"><span><b>Da restituire</b><small id="cfl"></small></span><input type="checkbox" id="crest" ${x.rest?'checked':''}><i aria-hidden="true"></i></label>
  <div id="cq" ${x.rest?'':'hidden'}><div class="quo"><div><span>${who(A,cs)}${esc(A.name)}</span><b><input id="cqa" type="number" inputmode="numeric" min="0" max="100" step="1" value="${mine}" aria-label="La tua quota in percentuale">%</b><small id="cqA"></small></div>
  <div><span>${who(B,cs)}${esc(B.name)}</span><b id="cqb">${100-mine}%</b><small id="cqB"></small></div></div><p class="sub" id="cqt" style="margin:0 0 10px"></p></div>`}
function restUpd(cs){const on=$('#crest')&&$('#crest').checked,amt=parseFloat(($('#fa')||{}).value)||0,p=Math.max(0,Math.min(100,parseFloat(($('#cqa')||{}).value)||0)),B=otP(cs);if(!$('#crest'))return;
  $('#cq').hidden=!on;$('#cfl').textContent=on?'Si divide con le quote qui sotto':`Spenta: l'ha pagata tutta ${meP(cs).name}, nessun debito`;
  if(!on)return;$('#cqb').textContent=(100-p)+'%';$('#cqA').textContent=f(amt*p/100);$('#cqB').textContent=f(amt*(100-p)/100);
  $('#cqt').textContent=`${B.name} ti dovrà ${f(amt*(100-p)/100)}. Quote predefinite dalle impostazioni di Casa, modificabili qui.`}

/* parte di Casa nella scheda del movimento */
let shCS=null;
function casaSheetPart(x,ed){shCS=null;
  if(isCasa()){shCS=S;const p=pBy(ed?x.by:S.me),lk=S.link&&META.list.find(q=>q.id===S.link&&!q.type);
    return `<div class="cbx"><p class="sub cpay">Pagata da ${who(p)}<b>${esc(p.name)}</b>${ed?'':' (chi la inserisce)'}</p>${restBlock(S,x)}
    ${lk&&(!ed||x.by===S.me)?`<label class="check"><input type="checkbox" id="cpers" ${ed?(x.ptx?'checked':''):'checked'}> Anche nel mio profilo ${esc(lk.name||'personale')}</label>`:''}</div>`}
  const cp=casaOf(META.active);if(!cp)return'';const cs=loadS(cp.id),ct=x.casa?cs.tx.find(z=>z.id===x.casa.id):null;shCS=cs;
  return `<div class="cbx" id="pcb" ${x.t==='S'?'':'hidden'}><label class="check"><input type="checkbox" id="pcasa" ${ct?'checked':''}> Spesa di casa: compare anche in “${esc(cp.name||'Casa')}”</label><div id="pcbx" ${ct?'':'hidden'}>${restBlock(cs,ct||{})}</div></div>`}
function casaSheetSave(o,x,ed){if(isCasa()){o.by=ed?x.by:S.me;o.rest=$('#crest').checked;if(o.rest)o.qa=myQa(Math.max(0,Math.min(100,Math.round(+$('#cqa').value||0))));if($('#fturn')&&$('#fturn').checked)o.turn=true;if(x.ptx)o.ptx=x.ptx;
    if(o.t==='S'&&o.by===S.me&&$('#cpers'))pairToPers(o,x,$('#cpers').checked);return}
  if($('#pcb')){if(x.casa)o.casa=x.casa;const on=o.t==='S'&&$('#pcasa').checked;if(on||x.casa)pairToCasa(o,x,on,$('#crest').checked,Math.max(0,Math.min(100,Math.round(+$('#cqa').value||0))))}}

/* ---------- viste ---------- */
function vCasa(){const M=month(cy,cm),left=M.bud-M.exp-M.res,used=M.bud?(M.exp+M.res)/M.bud:0,A=meP(),B=otP();
  const by=id=>M.l.reduce((s,x)=>s+(x.t==='S'&&x.by===id?x.amt:0),0),ea=by(A.id),eb=M.exp-ea,base=Math.max(M.bud,M.exp)||1,bal=cBal(),nr=S.tx.filter(x=>x.rest).length,pend=cPending();
  const bycat=S.cats.filter(c=>c.t==='S').map(c=>{const sp=M.l.reduce((s,x)=>s+(x.t==='S'&&x.c===c.id?x.amt:0),0);return{c,sp,r:c.budget?sp/c.budget:(sp?2:0)}}).sort((a,b)=>b.sp-a.sp||b.c.budget-a.c.budget);
  const conf=(S.conf||[]).map((c,i)=>`<div class="cfr"><b>${esc(confLab(c))}</b><div class="cfb"><button type="button" class="btn sm" data-cf="${i}" data-side="m">La mia: ${esc(confVal(c,c.mine))}</button><button type="button" class="btn sm" data-cf="${i}" data-side="t">La sua: ${esc(confVal(c,c.theirs))}</button></div></div>`).join('');
  return `${conf?`<section class="card cconf"><h2>Da decidere</h2><p class="sub">Avete cambiato tutti e due lo stesso valore. Scegli quale tenere: l'altra persona la riceverà con il prossimo invio.</p>${conf}</section>`:''}
  
  ${recCard()}${apWaitCard()}${listCard()}<div class="grid">
  <section class="hero"><div><div class="lbl">${left>=0?'Budget comune: puoi ancora spendere':'Budget comune superato di'}</div><div class="big num" data-v="${Math.abs(left)}">${f(Math.abs(left))}</div></div>
    <div><div class="sq"><i style="width:${ea/base*100}%;background:${esc(pCol(A))}"></i><i style="width:${eb/base*100}%;background:${esc(pCol(B))}"></i></div>
    <p style="margin:8px 0 0;font-size:15px">Usato ${pc(used)} di ${f0(M.bud)} · ${who(A)}${f0(ea)} ${who(B)}${f0(eb)}</p></div>
    <div class="figs"><div><span>Spese del mese</span><b data-v="${M.exp}">${f(M.exp)}</b></div><div><span>Ricorrenti da confermare</span><b>${cy===TY&&cm===TM?pendingRec().length:0}</b></div></div></section>${ups(impCard()+(B.none?`<details class="card impz cinv"><summary><span class="iz"><b>Invita l'altra persona</b> serve una volta sola</span><span class="izc">${chevD()}</span></summary><div class="cinb"><p class="sub">Fai inquadrare il QR con la Fotocamera dell'altro iPhone. Dopo vi scambiate le modifiche con un file cifrato.</p><div class="acts"><button type="button" class="btn sm" id="cinv">Mostra il QR</button><button type="button" class="btn sm" id="crec">Ricevi modifiche</button></div></div></details>`:''))}
  ${B.none?'':`<section class="card"><h2>Tra voi due</h2>${B.none?`<p class="sub">Quando ${"l'altra persona"} si unisce, qui vedi chi deve quanto.</p>`:`
    <div class="owe">${Math.abs(bal)<0.01?`<span>Siete pari</span><b class="num">0,00 €</b>`:bal>0?`<span>${who(B)}${esc(B.name)} ti deve</span><b class="num">${f(bal)}</b>`:`<span>${who(A)}Devi a ${esc(B.name)}</span><b class="num">${f(-bal)}</b>`}</div>
    <p class="sub">${nr?`Da ${nr} ${nr===1?'spesa segnata':'spese segnate'} “da restituire”.`:'Nessuna spesa segnata “da restituire”.'} Le altre le ha pagate per intero chi le ha inserite.</p>`}
    <div class="acts" style="justify-content:flex-start;margin:0;flex-wrap:wrap">${!B.none&&Math.abs(bal)>=0.01?'<button type="button" class="btn p sm" id="csalda">Salda</button>':''}<button type="button" class="btn sm" id="cdet">Dettagli</button><button type="button" class="btn sm" id="criep">Riepilogo del mese</button></div></section>`}
  </div>
  ${B.none?'':`<section class="card csync" style="margin-top:20px"><div class="csh"><h2 style="margin:0">Sincronizzazione</h2><button type="button" class="lnk" id="chist">Cronologia ›</button></div>
    <p class="sub">${pend?`<b>${pend} ${pend===1?'modifica':'modifiche'} da inviare</b> a ${esc(B.name)}`:'Nessuna modifica da inviare'}${S.sync.got?` · ultima ricevuta ${esc(dsh(S.sync.got))}`:''}</p>
    <div class="acts csb"><button type="button" class="btn p" id="csend">Invia modifiche</button><button type="button" class="btn" id="crec">Ricevi modifiche</button></div>
    </section>`}
  <section class="card" style="margin-top:20px"><h2>Budget comune per categoria</h2>
    <div class="rows cols">${bycat.filter(o=>o.sp>0).map(({c,sp,r})=>`<div class="row ${sp>c.budget?'over':''}"><span class="cn">${ico(c)}${esc(c.name)}</span><div class="t"><i style="width:${Math.min(r,1)*100}%"></i></div><span class="v">${f(sp)}<small>${sp>c.budget?'oltre di '+f(sp-c.budget):'restano '+f(c.budget-sp)}</small></span></div>`).join('')}</div>${zeroCats(bycat)}
    ${M.bud?'':'<p class="sub" style="margin-top:10px">Imposta i budget delle categorie in Impostazioni.</p>'}</section>`}
const CF={amt:'importo',desc:'descrizione',d:'data',c:'categoria',rest:'da restituire',qa:'quote',m:'metodo',note:'note',rec:'ricorrente',nec:'tipo',turn:'a turno',name:'nome',target:'cifra da raggiungere',due:'scadenza',budget:'budget',col:'colore',a:'importo',icon:'icona',photo:'foto'};
function confLab(c){const L=cState(S)[c.k]||{},it=L[c.id]||{};const what=c.k==='tx'?(it.desc||cat(it.c).name):c.k==='goals'?`Obiettivo ${it.name}`:c.k==='moves'?'Versamento':c.k==='cats'?`Categoria ${it.name}`:c.k==='ppl'?it.name:c.k==='cfg'?'Quote predefinite':'Saldo';return `${what} · ${CF[c.f]||c.f}`}
function confVal(c,v){if(v==null)return'—';if(['amt','target','budget','a'].includes(c.f))return f(+v);if(c.f==='c')return cat(v).name;if(c.f==='d')return dsh(v);if(typeof v==='boolean')return v?'sì':'no';if(c.f==='qa'){const a=pBy(firstId());return `${a.name} ${v}%`}if(c.f==='photo')return v?'con foto':'senza foto';return String(v).slice(0,24)}
function vSetCasa(){const A=meP(),B=otP(),md=S.mode||'auto',ct=S.ctheme||'ceramica',pers=META.list.filter(p=>!p.type),sw=(attr,cur)=>`${PCOL.map(c=>`<button type="button" ${attr}="${c}" class="${cur===c?'on':''}" aria-label="${c}"><i style="background:${c}"></i></button>`).join('')}`;
  const sx=(k,t,sm,body)=>`<details class="card sx" id="sec-${k}" data-sx="${k}" ${sxOpen.has(k)?'open':''}><summary><h2>${t}</h2><small>${sm}</small></summary><div class="sxb">${body}</div></details>`;
  const mine=pctOf({},S.me);
  return `<div class="set">
  ${sx('aspetto','Aspetto',`${ctName(ct)} · ${{auto:'Auto',light:'Chiaro',dark:'Scuro'}[md]}`,`
    <div class="srow"><span>Stile</span><div class="seg sm">${Object.keys(CTH).map(k=>`<button type="button" data-ct="${k}" class="${ct===k?'on':''}">${ctName(k)}</button>`).join('')}</div></div>
    <div class="srow"><span>Il tuo colore</span><div class="sw mini">${sw('data-pc',A.col)}<button type="button" class="cpk${PCOL.includes(A.col)?'':' on'}" data-cpk="cmycol" aria-label="Colore personalizzato"><i${PCOL.includes(A.col)?'':` style="background:${esc(A.col)}"`}></i></button></div></div>
    ${B.none?'':`<div class="srow"><span>Colore di ${esc(B.name)}</span><div class="sw mini">${sw('data-oc',pCol(B))}<button type="button" class="cpk${PCOL.includes(pCol(B))?'':' on'}" data-cpk="cocol" aria-label="Colore personalizzato"><i${PCOL.includes(pCol(B))?'':` style="background:${esc(pCol(B))}"`}></i></button></div></div>
    <p class="sub" style="margin:4px 0 8px">Il tuo colore lo vede anche ${esc(B.name)}. Il colore di ${esc(B.name)} lo cambi solo su questo telefono${S.ocol?` · <button type="button" class="lnk" id="ocreset">usa il suo</button>`:''}.</p>`}
    <div class="srow"><span>Tema</span><div class="seg sm">${[['auto','Auto'],['light','Chiaro'],['dark','Scuro']].map(([k,n])=>`<button type="button" data-md="${k}" class="${md===k?'on':''}">${n}</button>`).join('')}</div></div>`)}
  ${sx('persone','Persone e quote',`${esc(A.name)}${B.none?'':` e ${esc(B.name)}`} · ${mine}/${100-mine}`,`
    <div class="f"><label for="cname">Il tuo nome</label><input id="cname" value="${esc(A.name)}" maxlength="24" autocapitalize="words"></div>
    <div class="f"><label for="cqd">La tua quota quando una spesa è “da restituire”</label><div class="addc"><input id="cqd" type="number" inputmode="numeric" min="0" max="100" step="1" value="${mine}"><span class="sub" style="margin:0;align-self:center">% · ${esc(B.name)} ${100-mine}%</span></div></div>
    <p class="sub">Le quote valgono solo per le spese con la spunta “Da restituire”: senza spunta la spesa l'ha pagata per intero chi l'ha inserita. In ogni spesa puoi cambiarle.</p>`)}
  ${sx('categorie','Categorie e budget comune',`${S.cats.filter(c=>c.t==='S').length} categorie · ${f0(budS())} al mese`,`
    <div class="scroll"><table><thead><tr><th>Categoria</th><th>Budget mensile</th><th></th></tr></thead><tbody>${S.cats.filter(c=>c.t==='S').map(c=>`<tr><td><span class="cn">${ico(c)}${esc(c.name)}</span></td><td><input type="number" min="0" step="1" inputmode="decimal" data-b="${esc(c.id)}" value="${c.budget}" aria-label="Budget ${esc(c.name)}"></td><td><button type="button" class="btn r" data-del="${esc(c.id)}" aria-label="Elimina ${esc(c.name)}">✕</button></td></tr>`).join('')}</tbody></table></div>
    <div class="f" style="margin-top:14px"><label for="nc">Nuova categoria</label><div class="addc"><input id="nc" placeholder="Nome categoria"><select id="nt" hidden><option value="S">Spesa</option></select><button type="button" class="btn p" id="addc">Aggiungi</button></div></div>`)}
  ${sx('sync','Sincronizzazione',B.none?'In attesa dell\'altra persona':`Con ${esc(B.name)}`,`
    <p class="sub">Niente server: le modifiche passano in un file cifrato che vi mandate con AirDrop, Messaggi o WhatsApp. Si apre solo con la chiave di questa Casa, scambiata una volta con il QR.</p>
    <div class="acts" style="justify-content:flex-start;flex-wrap:wrap">${B.none?`<button type="button" class="btn p sm" id="cinv">Invita</button>`:`<button type="button" class="btn p sm" id="csend">Invia modifiche</button><button type="button" class="btn sm" id="crec">Ricevi modifiche</button><button type="button" class="btn sm" id="cinv">Mostra il QR di invito</button>`}</div>
    <p class="sub csmall">Le spese e i versamenti di tutti e due si sommano sempre. Solo se cambiate entrambi lo stesso valore della stessa voce l'app vi mostra le due versioni (“La mia” e “La sua”) e scegliete quale tenere.</p>
    <div class="f"><label for="clink">Profilo personale collegato</label><select id="clink"><option value="">Nessuno</option>${pers.map(p=>`<option value="${esc(p.id)}" ${S.link===p.id?'selected':''}>${esc(p.name||'Personale')}</option>`).join('')}</select>
    <p class="sub" style="margin:6px 0 0">Le spese di Casa che inserisci tu possono comparire anche lì, e i saldi tra voi diventano un'entrata o un'uscita.</p></div>`)}
  ${secSec()}${secBak('')}</div><div class="acts" style="justify-content:center;margin:18px 0 0"><button type="button" class="btn sm" data-guide="1">Guida all'uso</button></div><p class="ver">Gruzzolo · versione ${APPV}</p>`}

/* ---------- schede di Casa ---------- */
function openSettle(){const bal=cBal(),B=otP(),A=meP(),from=bal>0?B:A,to=bal>0?A:B,amt=Math.abs(bal);
  const sh=openSh(`${sheetHead('Salda')}<p class="sub" style="margin:-6px 0 12px">${bal>0?`${esc(B.name)} ti deve ${f(amt)}`:`Devi ${f(amt)} a ${esc(B.name)}`}. Segna qui quando ${bal>0?'ti restituisce':'restituisci'} i soldi.</p>
  <div class="f"><label for="sa">Importo (€)</label><input class="amtin" id="sa" type="number" inputmode="decimal" step="0.01" min="0.01" value="${amt.toFixed(2)}"></div>
  <p class="sub">${S.link&&META.list.some(p=>p.id===S.link)?`Nel profilo ${esc((META.list.find(p=>p.id===S.link)||{}).name||'personale')} lo trovi come ${bal>0?'entrata “Rimborso”':'spesa “Quota restituita”'}.`:''}</p>
  <div class="acts"><span></span><button class="btn p" type="submit">Segna come saldato</button></div>`);
  sh.onsubmit=e=>{e.preventDefault();const a=Math.round(parseFloat($('#sa').value)*100)/100;if(!(a>0)){$('#sa').focus();return}
    const z={id:'z'+Date.now().toString(36)+rid(3),d:TODAY,from:from.id,to:to.id,a},snap=localStorage.getItem(pkey(S.link)),apOld=[...(S.applied||[])];S.settle.push(z);applySettle(z);save();closeSheet();render();
    toast(`Saldo di ${f(a)} registrato`,()=>{S.settle=S.settle.filter(q=>q!==z);S.applied=apOld;if(snap!=null)try{localStorage.setItem(pkey(S.link),snap)}catch(_){}save();render()})};
  setTimeout(()=>$('#sa').focus(),60)}
function openDet(){const l=S.tx.filter(x=>x.t==='S'&&x.rest).sort((a,b)=>b.d.localeCompare(a.d)),z=[...S.settle].sort((a,b)=>b.d.localeCompare(a.d));
  openSh(`${sheetHead('Tra voi due')}<p class="sub" style="margin:-6px 0 12px">Solo le spese con la spunta “Da restituire” e i saldi.</p>
  ${l.length?`<div class="gmv">${l.map(x=>{const p=pBy(x.by),o=x.by===S.me?otP():meP(),q=x.amt*pctOf(x,o.id)/100;return `<div class="gmr"><span>${who(p)}${esc(x.desc||cat(x.c).name)} · ${esc(dsh(x.d))}<small style="display:block;color:var(--mute)">${f(x.amt)} pagata da ${esc(p.name)} · quota di ${esc(o.name)} ${pctOf(x,o.id)}%</small></span><b>${f(q)}</b></div>`}).join('')}</div>`:'<div class="empty">Nessuna spesa da restituire.</div>'}
  ${z.length?`<h3>Saldi</h3><div class="gmv">${z.map(s=>`<div class="gmr"><span>${who(pBy(s.from))}${esc(pBy(s.from).name)} → ${esc(pBy(s.to).name)} · ${esc(dsh(s.d))}</span><b>${f(s.a)}</b></div>`).join('')}</div>`:''}`)}
function openRiep(){const M=month(cy,cm),A=meP(),B=otP(),by=id=>M.l.reduce((s,x)=>s+(x.t==='S'&&x.by===id?x.amt:0),0),top=S.cats.map(c=>({c,s:M.l.reduce((t,x)=>t+(x.t==='S'&&x.c===c.id?x.amt:0),0)})).filter(o=>o.s>0).sort((a,b)=>b.s-a.s).slice(0,6);
  const pre=`${cy}-${pad(cm+1)}`,rest=M.l.filter(x=>x.rest).length,st=S.settle.filter(z=>z.d.startsWith(pre)).reduce((t,z)=>t+z.a,0);
  openSh(`${sheetHead(`Riepilogo di ${MESI[cm].toLowerCase()}`)}
  <div class="kpis"><div class="kpi"><span>Spese comuni</span><b>${f0(M.exp)}</b></div><div class="kpi"><span>Budget</span><b>${f0(M.bud)}</b></div><div class="kpi m"><span>${M.bud-M.exp>=0?'Avanzo':'Sforamento'}</span><b>${f0(Math.abs(M.bud-M.exp))}</b></div></div>
  <h3>Chi ha pagato</h3><div class="gmv"><div class="gmr"><span>${who(A)}${esc(A.name)}</span><b>${f(by(A.id))}</b></div><div class="gmr"><span>${who(B)}${esc(B.name)}</span><b>${f(by(B.id))}</b></div></div>
  ${top.length?`<h3>Dove sono andati</h3><div class="gmv">${top.map(o=>`<div class="gmr"><span>${esc(o.c.name)}</span><b>${f(o.s)}</b></div>`).join('')}</div>`:''}
  <p class="sub" style="margin-top:12px">${rest} ${rest===1?'spesa':'spese'} da restituire nel mese${st?` · saldati ${f(st)}`:''}.</p>`)}
function openHist(){const l=[...S.hist].sort((a,b)=>b.d.localeCompare(a.d)).slice(0,120);
  openSh(`${sheetHead('Cronologia')}<p class="sub" style="margin:-6px 0 12px">Chi ha cambiato cosa, su tutti e due i telefoni (dopo lo scambio dei file).</p>
  ${l.length?`<div class="gmv">${l.map(h=>{const p=pBy(h.by);return `<div class="gmr"><span>${who(p)}${esc(h.t)}<small style="display:block;color:var(--mute)">${esc(p.name)} · ${esc(new Date(h.d).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))}</small></span></div>`}).join('')}</div>`:'<div class="empty">Ancora niente.</div>'}`)}
function casaClick(e){const b=e.target.closest('button');if(!b)return false;const d=b.dataset;
  if(b.id==='cinv'){openInvite();return true}if(b.id==='csend'){casaSend();return true}if(b.id==='crec'){casaPick();return true}
  if(b.id==='csalda'){openSettle();return true}if(b.id==='cdet'){openDet();return true}if(b.id==='criep'){openRiep();return true}if(b.id==='chist'){openHist();return true}
  if(d.cf!=null){const c=S.conf[+d.cf];if(!c)return true;if(d.side==='t')casaSet(c,c.theirs);S.conf.splice(+d.cf,1);save();render();toast(d.side==='t'?'Tenuta la sua versione':'Tenuta la tua versione',null);return true}
  if(d.ct){S.ctheme=d.ct;applyTheme();save();render();return true}
  if(d.pc){casaMe({col:d.pc});return true}
  if(d.oc){S.ocol=d.oc===otP().col?null:d.oc;applyTheme();save();casaMeta();render();return true}
  if(b.id==='ocreset'){S.ocol=null;applyTheme();save();casaMeta();render();return true}
  return false}
function casaSet(c,v){if(c.k==='cfg'){S.qa=v;return}if(c.k==='moves'){const g=S.goals.find(z=>z.id===c.g),x=g&&g.moves.find(z=>z.id===c.id);if(x)x[c.f]=v;return}
  const arr=c.k==='tx'?S.tx:c.k==='cats'?S.cats:c.k==='goals'?S.goals:c.k==='settle'?S.settle:S.ppl,it=arr.find(z=>z.id===c.id);if(it){if(v===undefined)delete it[c.f];else it[c.f]=v}}
function casaMe(o){const p=S.ppl.find(z=>z.id===S.me);if(p)Object.assign(p,o);else S.ppl.push({...meP(),...o});applyTheme();save();casaMeta();render()}
function casaChange(el){
  if(el.id==='cname'){const v=el.value.trim();if(v)casaMe({name:v});return true}
  if(el.id==='cqd'){const v=Math.max(0,Math.min(100,Math.round(+el.value||0)));S.qa=myQa(v);save();render();return true}
  if(el.id==='clink'){S.link=el.value||undefined;save();casaMeta();render();return true}
  return false}

const PM='gruzzolo-profili';
let META;try{META=JSON.parse(localStorage.getItem(PM))}catch(e){}
if(!META||!Array.isArray(META.list)||!META.list.length)META={active:'p1',list:[{id:'p1',name:'',photo:'',title:''}]};
if(!META.list.some(p=>p.id===META.active))META.active=META.list[0].id;
const pkey=id=>id==='p1'?K:'gruzzolo-p-'+id;
const prof=()=>META.list.find(p=>p.id===META.active);
const saveMeta=()=>{try{localStorage.setItem(PM,JSON.stringify(META));return true}catch(e){toast('Memoria del telefono piena: usa foto più piccole o meno foto',null);return false}};
function loadS(id){let s;try{s=JSON.parse(localStorage.getItem(pkey(id)))}catch(e){}if(!s||!Array.isArray(s.tx)||s.sample)s=blank();if(!Array.isArray(s.goals))s.goals=[];if(!s.tex||s.tex==='curve')s.tex='foglie';if(s.type==='pro')proFix(s);if(s.type==='casa')casaFix(s);return s}
let S=loadS(META.active);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const mixHex=(a,b,w)=>{const A=hx(a),B=hx(b);return toHex(A.map((v,i)=>v*w+B[i]*(1-w)))};
/* tema personale: uno dei 5 colori o un colore scelto con la ruota */
function themeT(){if(S.theme==='custom'&&/^#[0-9a-f]{6}$/i.test(S.tcol||''))return['custom','Personalizzato',mixHex(S.tcol,'#ffffff',.38),mixHex(S.tcol,'#000000',.24),mixHex(S.tcol,'#000000',.62)];return THEMES.find(x=>x[0]===S.theme)||THEMES[0]}
function applyTheme(){const t=themeT(),r=document.documentElement,st=r.style;r.classList.toggle('pro',isPro());r.classList.toggle('casa',isCasa());st.removeProperty('--spe');if(isPro()){delete r.dataset.ct;return applyPro(st)}delete r.dataset.pt;if(isCasa())return applyCasa(st);delete r.dataset.ct;for(const k of['--bg','--ink','--mute','--line','--panel','--track','--diam','--dms','--ca','--cb'])st.removeProperty(k);st.setProperty('--tex',S.tex==='none'?'none':texture(S.tex,t[2],1));st.setProperty('--texl',S.tex==='none'?'none':texture(S.tex,t[4],0));st.setProperty('--tsz',TSZ[S.tex]||'240px 240px');st.setProperty('--mint',`light-dark(${t[2]},${t[3]})`);st.setProperty('--mink',`light-dark(#0b0c0b,${t[2]})`);st.setProperty('--bar',`light-dark(${t[4]},${t[2]})`);st.setProperty('--soft',`light-dark(color-mix(in srgb,${t[4]} 40%,${t[2]}),${t[4]})`);st.setProperty('--inc',`light-dark(color-mix(in srgb,${t[2]} 35%,${t[4]}),${t[4]})`);if(t[0]==='pesca')st.setProperty('--spe','light-dark(#a8392f,#e0675a)');else st.removeProperty('--spe')}
const DQ=matchMedia('(prefers-color-scheme: dark)');
function applyMode(){const m=S.mode||'auto',r=document.documentElement,dk=m==='dark'||(m==='auto'&&DQ.matches);r.dataset.mode=m;r.classList.toggle('dk',dk);r.classList.toggle('lt',!dk)}
DQ.addEventListener&&DQ.addEventListener('change',()=>{applyMode();if(view==='impostazioni')render()});

/* texture del tema personale (3.3.1): Mosaico, Foglie, Gocce. Riquadri che si ripetono senza giunte, generati qui */
const TXC={},TSZ={mosaico:'476px 476px',foglie:'240px 240px',gocce:'480px 480px'};
const hexMix=(a,b,p)=>toHex(hx(a).map((v,i)=>v*p+hx(b)[i]*(1-p)));
function texture(kind,col,ink){const k=kind+col+ink;if(TXC[k])return TXC[k];let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const g=(id,sd,a)=>{const v=ink?'1':'0';return`<filter id='${id}' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${kind==='foglie'?2:1.3}' numOctaves='2' seed='${sd}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${v}  0 0 0 0 ${v}  0 0 0 0 ${v}  0 0 0 ${(a*4).toFixed(2)} -${(a*1.75).toFixed(3)}'/></filter>`};
  let T,defs='',body='';
  if(kind==='mosaico'){const c=34,n=14,G=ink?'1':'0',GA=ink?'.55 -.12':'.75 -.16';T=c*n;let tri='',msk='';
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*c,y=j*c,cx=x+c/2,cy=y+c/2;
      for(const[a,b]of[[[x,y],[x+c,y]],[[x+c,y],[x+c,y+c]],[[x+c,y+c],[x,y+c]],[[x,y+c],[x,y]]]){const o=.02+rand()*.12,d=`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${cx} ${cy}Z`;
        tri+=`<path d='${d}' fill-opacity='${o.toFixed(3)}'/>`;msk+=`<path d='${d}' fill-opacity='${Math.min(1,o*7).toFixed(2)}'/>`}}
    defs=`<filter id='g' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${G}  0 0 0 0 ${G}  0 0 0 0 ${G}  0 0 0 ${GA}'/></filter><mask id='m'><g fill='white'>${msk}</g></mask>`;
    body=`<rect width='${T}' height='${T}' filter='url(#g)' mask='url(#m)' opacity='.55'/><g fill='${col}' opacity='.45'>${tri}</g>`}
  else if(kind==='gocce'){/* truchet a quarti di cerchio: gocce che si uniscono, grana in una goccia sì e una no */
    const S=30,h=S/2,n=16,op=ink?.022:.025,top=ink?.07:.065;T=S*n;let d='',m='';
    const q=(cx,cy,x1,y1,x2,y2,sw)=>`M${cx} ${cy}L${x1} ${y1}A${h} ${h} 0 0 ${sw} ${x2} ${y2}Z`;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i*S,y=j*S,p=(i+j)%2;let disc,on;
      if(rand()<.5){d+=`M${x+h} ${y}A${h} ${h} 0 0 1 ${x} ${y+h}M${x+S} ${y+h}A${h} ${h} 0 0 0 ${x+h} ${y+S}`;disc=q(x,y,x+h,y,x,y+h,1)+q(x+S,y+S,x+S,y+h,x+h,y+S,0);on=p===0}
      else{d+=`M${x+h} ${y}A${h} ${h} 0 0 0 ${x+S} ${y+h}M${x} ${y+h}A${h} ${h} 0 0 1 ${x+h} ${y+S}`;disc=q(x+S,y,x+h,y,x+S,y+h,0)+q(x,y+S,x,y+h,x+h,y+S,1);on=p===1}
      m+=on?`<path d='${disc}' fill='#fff'/>`:`<rect x='${x}' y='${y}' width='${S}' height='${S}' fill='#fff'/><path d='${disc}' fill='#000'/>`}
    defs=g('h',5,top)+`<mask id='k'><rect width='${T}' height='${T}' fill='#fff'/><path d='${d}' fill='none' stroke='#000' stroke-width='3.4'/></mask><mask id='q'><rect width='${T}' height='${T}' fill='#000'/>${m}<path d='${d}' fill='none' stroke='#000' stroke-width='3.4'/></mask>`;
    body=`<rect width='${T}' height='${T}' fill='${col}' fill-opacity='${op}' mask='url(#k)'/><rect width='${T}' height='${T}' filter='url(#h)' mask='url(#q)'/>`}
  else{/* foglie: fusti diagonali ondulati con le venature, linee piene di un colore vicino allo sfondo, grana su mezza foglia */
    T=240;const r2=Math.SQRT2,gap=120,lc=hexMix(col,'#f4f8f5',.13),top=ink?.08:.09;
    const P=(k,t)=>{const w=6*Math.sin(2*Math.PI*t/(T*r2/2));return[k/2+t/r2+w/r2,k/2-t/r2+w/r2]};
    const vis=pts=>pts.some(([x,y])=>x>-8&&x<T+8&&y>-8&&y<T+8),f=v=>v.toFixed(1);
    const vn=Math.round(T*r2/13),st=T*r2/vn;let lines='';
    for(const dx of[-T,0,T])for(const dy of[-T,0,T])for(let kk=-1;kk<3;kk++){const k=kk*gap;
      for(const kv of[k,k+gap/2]){const pts=[];for(let t=-360;t<=360;t+=4){const[x,y]=P(kv,t);pts.push([x+dx,y+dy])}if(vis(pts))lines+=`<path d='M${pts.map(([x,y])=>f(x)+' '+f(y)).join(' L')}' stroke-width='1.8'/>`}
      for(let i=-vn;i<vn;i++){const t=i*st;for(const sd of[1,-1]){const L=gap/2/r2*.97,[x0,y0]=P(k,t),[ex,ey]=P(k+sd*gap/2,t+L*1.6),[cx,cy]=P(k+sd*gap/3.2,t+L*.25),pp=[[x0+dx,y0+dy],[cx+dx,cy+dy],[ex+dx,ey+dy]];
        if(vis(pp))lines+=`<path d='M${f(pp[0][0])} ${f(pp[0][1])}Q${f(pp[1][0])} ${f(pp[1][1])} ${f(pp[2][0])} ${f(pp[2][1])}' stroke-width='.6'/>`}}}
    let bands='';for(let kk=-2;kk<4;kk++){const k=kk*gap,a=[],b=[];for(let t=-360;t<=360;t+=6){a.push(P(k,t));b.unshift(P(k+gap/2,t))}bands+=`<path d='M${[...a,...b].map(([x,y])=>f(x)+' '+f(y)).join(' L')}Z' fill='#fff'/>`}
    defs=g('h',7,top)+`<mask id='q'><rect width='${T}' height='${T}' fill='#000'/>${bands}</mask>`;
    body=`<rect width='${T}' height='${T}' filter='url(#h)' mask='url(#q)'/><g fill='none' stroke='${ink?col:lc}' stroke-opacity='${ink?.022:1}' stroke-linecap='round'>${lines}</g>`}
  return TXC[k]=svgU(T,T,defs,body)}
applyTheme();applyMode();

/* logo: sigillo ZZ, sempre nero e verde */
const SEAL='<rect width="20" height="20" rx="5" fill="#0b0b0c"/><rect x="2.6" y="2.6" width="14.8" height="14.8" rx="3.4" fill="none" stroke="#3ddc84" stroke-width="1.6"/><g transform="translate(4.75 6.25) scale(.75)"><path d="M0 1.3 H14 M0 8.7 H14 M6.3 1.5 L.9 8.5 M13.1 1.5 L7.7 8.5" fill="none" stroke="#3ddc84" stroke-width="2.6" stroke-linejoin="bevel"/></g>';
function logo(){return `<svg class="logo" viewBox="0 0 20 20" aria-hidden="true">${SEAL}</svg>`}
document.querySelectorAll('[data-logo]').forEach(e=>e.innerHTML=logo());
const save=()=>{if(S.type==='casa')casaTrack();try{localStorage.setItem(pkey(META.active),JSON.stringify(S))}catch(e){toast('Memoria del telefono piena: togli qualche foto dagli obiettivi',null)}};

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

let chart=null,chm='mese';
function drawChart(){
  const s=$('#bal');if(!s||!chart)return;
  const W=s.clientWidth,H=s.clientHeight,L=W<520?8:12,R=W<520?76:92,T=26,B=28;
  const pts=chart.pts,n=chart.n,pr=chart.proj,vals=[...pts,chart.st].concat(pr?[pr.v]:[]),lo=Math.min(...vals),hi=Math.max(...vals),span=(hi-lo)||1;
  const X=d=>L+(d-1)/(n-1)*(W-L-R),Y=v=>T+(1-(v-lo)/span)*(H-T-B);
  chart.X=X;chart.L=L;chart.R=R;chart.W=W;
  const line=pts.map((v,i)=>`${i?'L':'M'}${X(i+1).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const area=line+`L${X(pts.length).toFixed(1)},${H-B}L${X(1)},${H-B}Z`;
  const ticks=chart.lab?chart.tk.map(d=>`<text x="${X(d)}" y="${H-8}" text-anchor="${d===1?'start':d===n?'end':'middle'}">${chart.lab[d-1]}</text>`).join(''):(W<520?[1,15,n]:[1,8,15,22,n]).map(d=>`<text x="${X(d)}" y="${H-8}" text-anchor="middle">${d}</text>`).join('');
  const lv=pts[pts.length-1],ld=pts.length;
  const fc=pr?`<path class="pj" d="M${X(ld).toFixed(1)},${Y(lv).toFixed(1)}L${X(pr.d).toFixed(1)},${Y(pr.v).toFixed(1)}" fill="none" stroke="var(--bar)" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/><circle cx="${X(pr.d)}" cy="${Y(pr.v)}" r="5" fill="var(--bg)" stroke="var(--bar)" stroke-width="2.5"/><text x="${X(pr.d)+9}" y="${Y(pr.v)+4}" style="fill:var(--ink);font-weight:600">≈ ${f0(pr.v)}</text>`:'';
  const h=chart.hover;let hv='';
  if(h){const hx=X(h),hy=Y(pts[h-1]);hv=`<line x1="${hx}" x2="${hx}" y1="${T-8}" y2="${H-B}" stroke="var(--ink)" stroke-opacity=".35"/><circle cx="${hx}" cy="${hy}" r="7" fill="var(--bar)" stroke="var(--bg)" stroke-width="3"/>`}
  s.innerHTML=`<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="var(--line)"/>
  <line x1="${L}" x2="${W-R}" y1="${Y(chart.st)}" y2="${Y(chart.st)}" stroke="var(--mute)" stroke-dasharray="3 4"/>
  <text x="${L+2}" y="${Y(chart.st)-7}">${chart.sl||'inizio mese'}</text>
  <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--soft);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--mint);stop-opacity:.08"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--soft)"/><stop offset="1" style="stop-color:var(--bar)"/></linearGradient></defs><path class="ar" d="${area}" fill="url(#ga)"/><path class="ln" pathLength="1" d="${line}" fill="none" stroke="url(#gl)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${fc}<circle cx="${X(ld)}" cy="${Y(lv)}" r="6" fill="var(--bar)" stroke="var(--bg)" stroke-width="2"/>${ticks}${hv}`;
  const tip=$('#tip');
  if(tip){if(h){const dd=chart.tip?chart.tip[h-1]:new Date(cy,cm,h).toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'});tip.innerHTML=`<span>${esc(dd)}</span><b>${esc(f(pts[h-1]))}</b>`;tip.hidden=false;const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(W-tw,X(h)-tw/2))+'px'}else tip.hidden=true}
}
const ro=new ResizeObserver(drawChart);
const W5=()=>innerWidth<520?4:6;
function chartPointer(e){const s=$('#bal');if(!s||!chart||!chart.X)return;const x=e.clientX-s.getBoundingClientRect().left;const d=Math.round((x-chart.L)/(chart.W-chart.L-chart.R)*(chart.n-1))+1;const nd=Math.max(1,Math.min(chart.pts.length,d));if(nd!==chart.hover){chart.hover=nd;drawChart()}}

function vMese(){
  const M=month(cy,cm),left=M.bud-M.exp-M.res,used=M.bud?(M.exp+M.res)/M.bud:0,goal=+S.goal||0;
  const isNow=cy===TY&&cm===TM,n=dim(cy,cm),upto=isNow?TD:(cy>TY||(cy===TY&&cm>TM)?0:n);
  const pts=[];let run=M.st;for(let d=1;d<=upto;d++){const k=ymd(cy,cm,d);for(const x of M.l)if(x.d===k)run+=x.t==='E'?x.amt:-x.amt;for(const x of M.gl)if(x.d===k)run-=x.a;pts.push(run)}
  let proj=null,fcText='';
  if(isNow&&pts.length>=2&&M.exp>0&&TD<n){const rec=M.l.reduce((s,x)=>s+(x.t==='S'&&x.rec?x.amt:0),0),pe=rec+(M.exp-rec)/TD*n,pv=M.st+M.inc-pe-M.gir;proj={d:n,v:pv};fcText=`A questo ritmo spenderai circa <b>${f0(pe)}</b>${M.bud?` (budget ${f0(M.bud)})`:''} e chiuderai il mese con un saldo di circa <b>${f0(pv)}</b>.`}
  chart=pts.length?{pts,n,st:M.st,proj,hover:null}:null;
  let csub=`Partito da ${f(M.st)} il 1° ${MESI[cm].toLowerCase()}`,cempty='Questo mese non è ancora iniziato.';
  if(chm==='anno'){const lm=cy<TY?11:cy===TY?TM:-1,pp=[];for(let m=0;m<=lm;m++)pp.push(month(cy,m).end);const st=startBal(cy,0);
    chart=pp.length?{pts:pp,n:12,st,proj:null,hover:null,lab:MC,tk:[1,3,5,7,9,11],tip:MESI.map(x=>`Fine ${x.toLowerCase()} ${cy}`),sl:'inizio anno'}:null;csub=`Saldo a fine mese nel ${cy} · partito da ${f(st)}`;cempty=`Il ${cy} non è ancora iniziato.`}
  if(chm==='sempre'){const d0=S.tx.reduce((a,x)=>x.d<a?x.d:a,TODAY),y0=+d0.slice(0,4),m0=+d0.slice(5,7)-1,pp=[],lab=[],tip=[];
    for(let y=y0,m=m0;y*12+m<=TY*12+TM;m++){if(m>11){m=0;y++}if(y*12+m>TY*12+TM)break;pp.push(month(y,m).end);lab.push(`${MC[m].toLowerCase()} ${String(y).slice(2)}`);tip.push(`Fine ${MESI[m].toLowerCase()} ${y}`)}
    const N=pp.length,k=Math.min(N,W5()),tk=[...new Set(Array.from({length:k},(_,i)=>1+Math.round(i*(N-1)/Math.max(1,k-1))))];
    chart=N>=2?{pts:pp,n:N,st:startBal(y0,m0),proj:null,hover:null,lab,tk,tip,sl:'inizio'}:null;csub=`Saldo a fine mese da ${MESI[m0].toLowerCase()} ${y0}`;cempty='Servono almeno due mesi di movimenti.'}
  const bycat=S.cats.filter(c=>c.t==='S').map(c=>{const sp=M.l.reduce((s,x)=>s+(x.t==='S'&&x.c===c.id?x.amt:0),0);return{c,sp,r:c.budget?sp/c.budget:(sp?2:0)}}).sort((a,b)=>b.sp-a.sp||b.c.budget-a.c.budget);
  const nec=M.l.reduce((s,x)=>s+(x.t==='S'&&x.nec==='N'?x.amt:0),0),dis=M.exp-nec;
  return `${apWaitCard()}${listCard()}<div class="grid">
  <section class="hero">
    <div><div class="lbl">${left>=0?'Puoi ancora spendere':'Hai superato il budget di'}</div>
    <div class="big num" data-v="${Math.abs(left)}">${f(Math.abs(left))}</div></div>
    <div><div class="meter ${used>1?'over':''}"><i style="width:${Math.min(used,1)*100}%"></i></div>
    <p style="margin:8px 0 0;font-size:15px">Usato ${pc(used)} di ${f0(M.bud)} di budget${M.res?` · ${f0(M.res)} accantonati per gli obiettivi`:''}</p></div>
    <div class="figs">
      <div><span>Saldo ${isNow?'attuale':'a fine mese'}</span><b data-v="${M.end}">${f(M.end)}</b></div>
      <div><span>Risparmio del mese</span><b data-v="${M.sav}">${f(M.sav)}</b></div>
      <div><span><i class="kdot in"></i>Entrate</span><b data-v="${M.inc}">${f(M.inc)}</b></div>
      <div><span><i class="kdot out"></i>Spese</span><b data-v="${M.exp}">${f(M.exp)}</b></div>
    </div>
    ${goal>0?`<div><div class="meter"><i style="width:${Math.max(0,Math.min(M.sav/goal,1))*100}%"></i></div>
    <p style="margin:8px 0 0;font-size:15px">Obiettivo di risparmio ${f0(goal)}: raggiunto ${pc(Math.max(0,M.sav/goal))}</p></div>`:`<p style="margin:0;font-size:15px">Nessun obiettivo di risparmio. <a href="#impostazioni" style="color:inherit;font-weight:600">Impostalo</a></p>`}
  </section>${ups(impCard())}
  <section class="card"><div class="chd"><h2>Saldo</h2><div class="seg sm">${[['mese','Mese'],['anno','Anno'],['sempre','Sempre']].map(([k,n])=>`<button type="button" data-chm="${k}" class="${chm===k?'on':''}" aria-pressed="${chm===k}">${n}</button>`).join('')}</div></div><p class="sub">${csub}</p>
    ${chart?`<div class="fig"><svg id="bal" role="img" aria-label="${chm==='mese'?'Andamento del saldo nel mese. Tocca per vedere il saldo di un giorno':'Saldo a fine mese. Tocca per vedere il saldo di un mese'}"></svg><div class="tip" id="tip" hidden></div></div>`:`<div class="empty" style="margin-top:16px">${cempty}</div>`}
    ${chm==='mese'&&fcText?`<p class="fc">${fcText}</p>`:''}
  </section></div>
  <details class="card bcard" style="margin-top:20px" data-bud="1" ${S.budOpen===false?'':'open'}><summary><div class="bsum"><div><h2>Budget per categoria</h2><small>${f(M.exp)}${M.bud?` di ${f0(M.bud)}`:''} spesi</small></div><svg class="ic" aria-hidden="true"><use href="#i-down"/></svg></div>
    <div class="bcl">${M.bud?`<div class="meter ${used>1?'over':''}"><i style="width:${Math.min(used,1)*100}%"></i></div>`:''}${(o=>o.length?`<div class="bch">${o.map(x=>`<span class="${x.sp>x.c.budget?'':'nr'}">${esc(x.c.name)} ${x.sp>x.c.budget?'oltre di '+esc(f0(x.sp-x.c.budget)):'quasi finito'}</span>`).join('')}</div>`:'')(bycat.filter(x=>x.c.budget>0&&x.sp>=x.c.budget*.9))}</div></summary>
    <div class="cathead">
    <div class="nd"><div class="split"><i style="width:${M.exp?nec/M.exp*100:0}%"></i></div>
    <div class="legend"><span><b style="color:var(--ink)">${f(nec)}</b> necessarie</span><span><b style="color:var(--ink)">${f(dis)}</b> discrezionali (${M.exp?pc(dis/M.exp):'0%'})</span></div></div></div>
    <div class="rows cols">${bycat.filter(o=>o.sp>0).map(({c,sp,r})=>`<div class="row ${sp>c.budget?'over':''}"><span class="cn">${ico(c)}${esc(c.name)}</span><div class="t"><i style="width:${Math.min(r,1)*100}%"></i></div><span class="v">${f(sp)}<small>${sp>c.budget?'oltre di '+f(sp-c.budget):'restano '+f(c.budget-sp)}</small></span></div>`).join('')}</div>${zeroCats(bycat)}
  </details>`;
}
const zeroCats=bc=>{const z=bc.filter(o=>!o.sp);return z.length?`<p class="sub zc">Ancora niente: ${z.map(o=>esc(o.c.name)).join(', ')}</p>`:''};
function txRow(x){const c=cat(x.c),t=x.desc||c.name,meta=[t!==c.name?c.name:'',isCasa()?pBy(x.by).name:x.m,x.rec?(x.turn?'ricorrente a turno':'ricorrente'):'',x.rest?'da restituire':'',x.casa?'anche in Casa':'',x.ap==='wait'?'⏳ in attesa di Apple Pay':''].filter(Boolean).join(' · ');return `<div class="txw"><div class="txdel" aria-hidden="true">Elimina</div><button type="button" class="tx" data-id="${esc(x.id)}"><span class="dot ${x.t==='E'?'e':''}">${ico(c)}${isCasa()?who(pBy(x.by)):''}</span><span><span class="d" style="display:block">${esc(t)}</span><span class="m" style="display:block">${esc(meta)}</span></span><span class="amt">${x.t==='E'?'+':'−'}${f(x.amt)}</span></button></div>`}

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
  <div class="kpi"><span><i class="kdot in"></i>Entrate ${cy}</span><b data-v="${inc}" data-fmt="f0">${f0(inc)}</b></div><div class="kpi"><span><i class="kdot out"></i>Spese ${cy}</span><b data-v="${exp}" data-fmt="f0">${f0(exp)}</b></div>
  <div class="kpi m"><span>Risparmio</span><b data-v="${sav}" data-fmt="f0">${f0(sav)}</b><span>${inc?pc(sav/inc):'0%'} delle entrate</span></div>
  <div class="kpi"><span>Media spese al mese</span><b data-v="${exp/nm}" data-fmt="f0">${f0(exp/nm)}</b></div><div class="kpi"><span>Saldo a fine periodo</span><b>${f0(ms[act.length?ms.indexOf(act[act.length-1]):0].end)}</b></div></div>
  <div class="grid"><section class="card"><h2>Entrate e spese per mese</h2><div class="legend" style="margin-bottom:8px"><span><i class="key in"></i>entrate</span><span><i class="key out"></i>spese</span><span style="margin-left:auto">risparmio</span></div>
  ${ms.map((x,m)=>`<div class="mrow"><span>${m===hiE||m===hiS?`<b>${MC[m]}</b><small class="tag">${m===hiE?'più spese':'più risparmio'}</small>`:MC[m]}</span><div class="bb"><i class="in" style="width:${x.inc/mx*100}%"></i><i class="out" style="width:${x.exp/mx*100}%"></i></div><span class="v">${x.l.length?f0(x.sav):'–'}</span></div>`).join('')}</section>
  <section class="card"><h2>Spesa annuale per categoria</h2>${donut(cs,exp)}<div class="scroll"><table><thead><tr><th>Categoria</th><th>Speso</th><th>Budget ${nm} mesi</th><th>Diff.</th></tr></thead><tbody>
  ${cs.filter(o=>o.sp>0).map(({c,sp})=>{const b=c.budget*nm;return `<tr><td><span class="cn">${ico(c)}${esc(c.name)}</span></td><td>${f0(sp)}</td><td>${f0(b)}</td><td style="color:${sp>b?'var(--red)':'inherit'}">${sp>b?'+':''}${f0(sp-b)}</td></tr>`}).join('')}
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
    <button type="button" class="tog" id="hidetog" role="switch" aria-checked="${!!S.hideOpen}" style="margin-top:10px"><span><b>Nascondi gli importi all'apertura</b><small>Solo per questo profilo. Li mostri con l'occhio in alto</small></span><i></i></button>
  </div></details>`}
function secBak(extra){return `  <details class="card sx" id="sec-backup" data-sx="backup" ${sxOpen.has("backup")?"open":""}><summary><h2>Backup</h2><small>Tutti i profili</small></summary><div class="sxb">
    <p class="sub">I dati restano solo su questo dispositivo. Fai un backup ogni tanto e salvalo su File o iCloud: con una password il file è cifrato. Il backup contiene tutti i profili.</p>
    <div class="f" style="margin-top:12px"><label for="pw">Password del backup (consigliata)</label><input id="pw" type="password" autocomplete="new-password" placeholder="Almeno 8 caratteri" value="${esc(bakPw())}"></div>
    <p class="sub" style="margin:6px 0 0">${bakPw()?'La password è ricordata su questo dispositivo. <button type="button" class="lnk" id="pwforget">Dimentica</button>':'La password viene ricordata su questo dispositivo, così il backup dalla Home parte con un tocco.'} ${bakAgo()}</p>
    <div class="acts" style="justify-content:flex-start"><button type="button" class="btn p" id="exp">Esporta backup</button><button type="button" class="btn" id="imp">Importa backup</button><input id="impf" type="file" accept=".json,application/json" hidden></div>
    ${extra}
  </div></details>`}
function vSet(){
  const tb=t=>`<div class="scroll"><table><thead><tr><th>Categoria</th><th>Budget mensile</th><th></th></tr></thead><tbody>${S.cats.filter(c=>c.t===t).map(c=>`<tr><td><span class="cn">${ico(c)}${esc(c.name)}</span></td><td><input type="number" min="0" step="1" inputmode="decimal" data-b="${esc(c.id)}" value="${c.budget}" aria-label="Budget ${esc(c.name)}"></td><td><button type="button" class="btn r" data-del="${esc(c.id)}" aria-label="Elimina ${esc(c.name)}">✕</button></td></tr>`).join('')}</tbody></table></div>`;
  const pin=!!pinRec(),th=S.theme||'menta',md=S.mode||'auto';
  const acc=(t,label,tot)=>`<details class="acc" data-acc="${t}" ${accOpen[t]?'open':''}><summary><span>${label}</span><small>${S.cats.filter(c=>c.t===t).length} categorie · ${f0(tot)} al mese</small></summary>${tb(t)}</details>`;
  return `<div class="set">
  <details class="card sx" id="sec-aspetto" data-sx="aspetto" ${sxOpen.has("aspetto")?"open":""}><summary><h2>Aspetto</h2><small>${themeT()[1]} · ${{auto:"Auto",light:"Chiaro",dark:"Scuro"}[md]}</small></summary><div class="sxb">
    <div class="srow"><span>Colore</span><div class="sw mini" id="sw">${THEMES.map(([k,n,l])=>`<button type="button" data-th="${k}" class="${th===k?'on':''}" aria-pressed="${th===k}" aria-label="${n}"><i style="background:${l}"></i></button>`).join('')}<button type="button" class="cpk${th==='custom'?' on':''}" data-cpk="tcol" aria-label="Colore personalizzato"><i${th==='custom'&&S.tcol?` style="background:${esc(S.tcol)}"`:''}></i></button></div></div>
    <div class="srow"><span>Tema</span><div class="seg sm" id="md">${[['auto','Auto'],['light','Chiaro'],['dark','Scuro']].map(([k,n])=>`<button type="button" data-md="${k}" class="${md===k?'on':''}" aria-pressed="${md===k}">${n}</button>`).join('')}</div></div>
    <div class="srow"><span>Texture</span><div class="seg sm" id="tx">${[['mosaico','Mosaico'],['foglie','Foglie'],['gocce','Gocce'],['none','Nessuna']].map(([k,n])=>`<button type="button" data-tex="${k}" class="${(S.tex||'foglie')===k?'on':''}" aria-pressed="${(S.tex||'foglie')===k}">${n}</button>`).join('')}</div></div>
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
      <li>Apri l'app <b>Comandi</b> → <b>Automazione</b> → <b>+</b> → <b>Wallet</b>.</li>
      <li>Scegli le carte del Wallet da seguire, poi gli esercenti (lasciali tutti) e seleziona <b>Esegui immediatamente</b>. Tocca <b>Avanti</b>; nella pagina dei suggerimenti tocca <b>Crea nuovo comando rapido</b>.</li>
      <li>Aggiungi l'azione <b>Testo</b> e scrivi, separando con il punto e virgola:<br><code>Data attuale;Importo;Esercente;Carta o biglietto</code><br>(Data attuale, Importo, Esercente e Carta o biglietto sono variabili: toccale dal menu, non scriverle a mano). Per Importo, Esercente e Carta o biglietto:<br>• se vedi <b>Input comando rapido</b>, toccalo e scegli la voce;<br>• se invece vedi <b>Transazione</b> (iPhone più recenti), tocca <b>Transazione</b> e scegli le stesse voci.</li>
      <li>Aggiungi l'azione <b>Aggiungi al file di testo</b>: testo = quello sopra, file = <code>pagamenti.txt</code>. Il file finisce nella cartella <b>Comandi</b> di iCloud Drive.</li>
      <li>Paga qualcosa, poi qui tocca <b>Importa pagamenti</b> e scegli <b>pagamenti.txt</b>. La prima volta va cercato: lo trovi nella schermata <b>Recenti</b>, oppure scrivendo “pagamenti” nella ricerca. Dalle volte successive lo ritrovi subito.</li>
    </ol><p class="sub">L'automazione parte solo quando paghi con l'iPhone avvicinandolo al POS: non con l'Apple Watch, la carta fisica o gli acquisti online. Per controllare che funzioni, nell'automazione attiva <b>Notifica in caso di esecuzione</b>.</p>
    <p class="sub">Il file non va mai svuotato: l'app ricorda quali righe ha già importato. Se preferisci, puoi scrivere le righe anche a mano: <code>05/12/2026;35,00;Supermercato;Visa</code>.</p></details>
  </div></details>
  ${secSec()}${secBak(`<h3>Cancella</h3><p class="sub">Vale solo per il profilo ${esc(prof().name||'Personale')}.</p><div class="acts" style="justify-content:flex-start;margin:0"><button type="button" class="btn r" id="wipe">Cancella i movimenti</button><button type="button" class="btn r" id="reset">Azzera il profilo</button></div>`)}</div><div class="acts" style="justify-content:center;margin:18px 0 0"><button type="button" class="btn sm" data-guide="1">Guida all'uso</button></div><p class="ver">Gruzzolo · versione ${APPV}</p>`;
}

const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
const ub64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function keyFrom(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
/* password del backup ricordata su questo dispositivo, chiave preparata in anticipo così la condivisione parte subito */
const BPK='gruzzolo-bakpw';let BKEY=null;
const bakPw=()=>{try{return localStorage.getItem(BPK)||''}catch(e){return''}};
const bakDays=()=>META.bakAt?Math.round((new Date(TODAY+'T12:00')-new Date(META.bakAt+'T12:00'))/864e5):null;
const bakAgo=()=>{const n=bakDays();return n==null?'Nessun backup ancora.':`Ultimo backup ${n===0?'oggi':n===1?'ieri':n+' giorni fa'}.`};
async function bakKey(pw){if(BKEY&&BKEY.pw===pw)return BKEY;const salt=crypto.getRandomValues(new Uint8Array(16));BKEY={pw,salt,key:await keyFrom(pw,salt)};return BKEY}
function bakPrep(){const pw=bakPw();if(pw&&window.crypto&&crypto.subtle)setTimeout(()=>bakKey(pw).catch(()=>{}),1200)}
async function exportBackup(){
  const pw=$('#pw').value;
  if(pw&&pw.length<8){toast('La password deve avere almeno 8 caratteri',null);$('#pw').focus();return}
  if(pw){try{localStorage.setItem(BPK,pw)}catch(e){}}
  return doBackup(pw)}
async function doBackup(pw){
  try{
    save();const all={meta:META,profiles:Object.fromEntries(META.list.map(p=>[p.id,p.id===META.active?S:loadS(p.id)]))};
    let out={app:'budget-familiare',v:2,enc:false,data:all};
    if(pw){const k=await bakKey(pw),iv=crypto.getRandomValues(new Uint8Array(12));
      const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k.key,new TextEncoder().encode(JSON.stringify(all)));
      out={app:'budget-familiare',v:2,enc:true,salt:b64(k.salt),iv:b64(iv),data:b64(ct)}}
    /* nome sempre uguale: salvandolo nella stessa cartella iOS propone di sostituire quello vecchio */
    const name='gruzzolo-backup.json',file=new File([JSON.stringify(out)],name,{type:'application/json'});
    const done=m=>{META.bakAt=TODAY;saveMeta();render();toast(m,null)};
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});done('Backup pronto');return}catch(e){if(e.name==='AbortError')return}}
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    done(pw?'Backup cifrato scaricato':'Backup scaricato (non cifrato)');
  }catch(e){toast('Esportazione non riuscita su questo browser',null)}
}
/* tasto Backup della Home: con la password ricordata parte subito, altrimenti porta alle impostazioni */
function quickBackup(){const pw=bakPw();if(pw)return doBackup(pw);goSec='backup';sxOpen.add('backup');if(view==='impostazioni')render();else location.hash='#impostazioni';toast('Scegli una password per il backup, poi tocca Esporta',null)}
async function importBackup(file){
  try{
    const o=JSON.parse(await file.text());if(o.app!=='budget-familiare')throw 0;
    let d=o.data;
    if(o.enc){const pw=$('#pw').value||bakPw();if(!pw){toast('Scrivi la password del backup, poi riprova',null);$('#pw').focus();return}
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
function welcome(){return S.tx.length||budS()||isCasa()?'':`<section class="card welcome"><h2>Benvenuto</h2><p class="sub">Per iniziare imposta il saldo di partenza e i budget mensili, poi aggiungi i movimenti con il tasto +.</p><p><a class="btn p" href="#impostazioni">Vai alle impostazioni</a></p><p class="sub" style="margin:10px 0 0">Le impostazioni sono anche nel tasto del profilo, in basso a destra.</p></section>`}
let animT;
function countUp(){if(RM)return;document.querySelectorAll('#view [data-v]:not(button)').forEach(el=>{const v=+el.dataset.v,F=el.dataset.fmt==='f0'?f0:f,t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/750),e=1-(1-k)**3;el.textContent=F(v*e);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}
const homeTitle=(p=prof())=>p.title||(p.type==='casa'?p.name||'Casa':p.name?`Ciao, ${p.name}`:'Ciao!');
const PT={movimenti:'Movimenti',obiettivi:'Obiettivi',impostazioni:'Impostazioni',fatture:'Fatture',scadenze:'Scadenze'};
const isHome=()=>view==='home'||view==='panoramica';
function avatar(p,cls='av'){const n=(p.name||'P').trim().charAt(0).toUpperCase();if(p.type==='casa'&&!p.photo){const c=p.cols||[PCOL[0],PCOL[1]];return `<span class="cav ${cls}" style="background:linear-gradient(90deg,${esc(c[0])} 50%,${esc(c[1])} 50%)"></span>`}return p.photo?`<span class="${cls}" style="background-image:url('${esc(p.photo)}')"></span>`:`<span class="${cls}">${esc(n)}</span>`}
function header(){const p=prof(),pro=isPro();$('#ttl').textContent=isHome()?homeTitle(p):PT[view];$('#tav').outerHTML=avatar(p,'av" id="tav');
  const bl=$('#brand .bl'),lk=pro?'pro':isCasa()?'casa'+(p.cols||[]).join():'p';if(bl.dataset.k!==lk){bl.dataset.k=lk;bl.innerHTML=pro?CARD:isCasa()?casaLogo(p.cols||[PCOL[0],PCOL[1]]):logo()}$('#pbadge').hidden=!pro;
  const per=!pro&&(view==='home'||view==='movimenti'),an=view==='home'&&hm==='anno',eye=view!=='impostazioni';
  $('#pill').hidden=!per;$('#per').textContent=an?String(cy):`${MESI[cm]} ${cy}`;$('#pill').classList.toggle('past',an?cy!==TY:(cy!==TY||cm!==TM));
  $('#eye').hidden=!eye;$('#eye').setAttribute('aria-pressed',String(HID));$('#eye').setAttribute('aria-label',HID?'Mostra gli importi':'Nascondi gli importi');$('#eye use').setAttribute('href',HID?'#i-eyeoff':'#i-eye');$('#hctl').hidden=!per&&!eye;
  for(const a of document.querySelectorAll('#tabs a'))a.classList.toggle('on',a.getAttribute('href')==='#'+view);
  $('#tprof').classList.toggle('on',view==='impostazioni');document.title=isHome()?(pro?'Gruzzolo Pro':isCasa()?'Gruzzolo Casa':'Gruzzolo'):PT[view]+' · Gruzzolo'}
function render(anim,dir){
  if(locked)return;HID=META.active in HIDM?HIDM[META.active]:(HIDM[META.active]=!!S.hideOpen);
  let h=location.hash.slice(1);if(h==='mese'||h==='anno'){hm=h;h='home'}
  if(isPro())view=['panoramica','fatture','scadenze','impostazioni'].includes(h)?h:'panoramica';
  else view=['home','movimenti','obiettivi','impostazioni'].includes(h)?h:'home';
  header();
  const v=$('#view');
  v.innerHTML=isPro()?(view==='panoramica'?vPano():view==='fatture'?vInv():view==='scadenze'?vDue():vSetPro()):(view==='home'?(hm==='mese'?(isCasa()?vCasa():welcome()+recCard()+vMese()):vAnno()):view==='movimenti'?vMov():view==='obiettivi'?vGoals():isCasa()?vSetCasa():vSet());
  if(view==='obiettivi')goalLayout();
  if(goSec){sxOpen.add(goSec);const e0=$('#sec-'+goSec);if(e0)e0.open=true;const e=e0;goSec=null;if(e)setTimeout(()=>e.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'}),60)}
  if(gAnim){const a=gAnim;gAnim=null;setTimeout(()=>goalAnim(a.id,a.k),anim?450:60)}
  v.classList.remove('anim','slide-l','slide-r');
  if(anim&&!RM){void v.offsetWidth;v.classList.add('anim');if(dir)v.classList.add('slide-'+dir);clearTimeout(animT);animT=setTimeout(()=>v.classList.remove('anim','slide-l','slide-r'),1100);countUp()}
  ro.disconnect();const s=$('#bal');if(s){ro.observe(s);drawChart();s.addEventListener('pointerdown',chartPointer);s.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)chartPointer(e)});s.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&chart){chart.hover=null;drawChart()}})}
}



/* ---------- liste della spesa (Personale, Casa e Pro) ---------- */
const LDEF=[['Supermercato','spesa','cart'],['Farmacia','salute','heart'],['Casa','casa','home']],LICO=['cart','heart','home','bag','gift','tag','star','car'];
const lists=()=>S.lists=S.lists||[];
const lById=id=>lists().find(l=>l.id===id);
function lCat(id){const ok=c=>c&&c.t==='S';if(ok(S.cats.find(c=>c.id===id)))return id;const g={spesa:'cart',salute:'heart',casa:'home'}[id];const k=S.cats.find(c=>c.t==='S'&&icoName(c)===g);return(k||S.cats.find(c=>c.t==='S'&&/^altro/.test(c.id))||S.cats.find(c=>c.t==='S')||{}).id||''}
const lIco=l=>`<svg class="ic" aria-hidden="true"><use href="#i-${esc(l.ico||'cart')}"/></svg>`;
const lTodo=l=>(l.items||[]).filter(x=>!x.done);
function lNew(name,cat,ico){const l={id:'l'+Date.now().toString(36)+rid(3),name,cat:isPro()?'':lCat(cat),ico:ico||'cart',items:[]};lists().push(l);save();return l}
/* "2 latte", "latte 2", "1 kg pomodori" */
function lParse(t){t=t.trim().replace(/\s+/g,' ');let q='',m=t.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|gr|l|lt|ml|pz)?\.?\s+(.+)$/i);
  if(m){q=m[2]?`${m[1]} ${m[2].toLowerCase()}`:m[1]==='1'?'':'×'+m[1];t=m[3]}else if((m=t.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(kg|g|gr|l|lt|ml|pz)?$/i))){t=m[1];q=m[3]?`${m[2]} ${m[3].toLowerCase()}`:m[2]==='1'?'':'×'+m[2]}
  return{n:t.charAt(0).toUpperCase()+t.slice(1),q}}
function listCard(){const L=lists();if(!L.length)return'';
  return `<section class="card lcard"><button type="button" class="lch" id="lhome"><h2>Liste</h2><svg class="ic" aria-hidden="true"><use href="#i-down"/></svg></button><div class="lchips">${L.map(l=>`<button type="button" data-lopen="${esc(l.id)}">${lIco(l)}${esc(l.name)}<b>${lTodo(l).length}</b></button>`).join('')}</div></section>`}
function openLists(){const L=lists(),used=new Set(L.map(l=>l.name.toLowerCase()));
  const sh=openSh(`${sheetHead('Liste')}
  ${L.length?`<div class="lrows">${L.map(l=>{const t=lTodo(l).length,p=(l.items||[]).length-t;return `<button type="button" class="lrow" data-lopen="${esc(l.id)}"><i>${lIco(l)}</i><span><b>${esc(l.name)}</b><small>${t||p?`${t} da prendere${p?` · ${p} ${p===1?'preso':'presi'}`:''}`:'vuota'}</small></span><em>${t}</em></button>`}).join('')}</div>`:''}
  <div class="lfirst">${L.length?'<b>Aggiungi una lista</b>':'<b>La prima volta</b><p class="sub">Scegli da dove partire. Ogni lista ha la sua categoria: quando paghi, la spesa finisce lì.</p>'}
  <div class="chips">${LDEF.filter(d=>!used.has(d[0].toLowerCase())).map(([n,c,i])=>`<button type="button" data-ldef="${esc(n)}"><svg class="ic" aria-hidden="true"><use href="#i-${i}"/></svg>${esc(n)}</button>`).join('')}<button type="button" id="lother">+ altro nome</button></div></div>`);
  sh.onsubmit=e=>e.preventDefault();
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.dataset.lopen)return openList(b.dataset.lopen);
    if(b.dataset.ldef){const d=LDEF.find(x=>x[0]===b.dataset.ldef);const l=lNew(d[0],d[1],d[2]);render();return openList(l.id)}
    if(b.id==='lother')return openListEdit()}}
function openListEdit(l){const ed=!!l;l=l||{name:'',cat:lCat('spesa'),ico:'cart'};let ic=l.ico||'cart';
  const sh=openSh(`${sheetHead(ed?'Modifica lista':'Nuova lista')}
  <div class="f"><label for="lnm">Nome</label><input id="lnm" value="${esc(l.name)}" required maxlength="30" autocapitalize="sentences" placeholder="Es. Mercato"></div>
  ${isPro()?'<p class="sub">Quando paghi diventa una spesa di lavoro.</p>':`<div class="f"><label for="lct">Categoria della spesa</label><select id="lct">${S.cats.filter(c=>c.t==='S').map(c=>`<option value="${esc(c.id)}" ${c.id===l.cat?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>`}
  <div class="f"><label>Icona</label><div class="chips" id="lic">${LICO.map(i=>`<button type="button" data-lic="${i}" class="${ic===i?'on':''}" aria-label="${i}"><svg class="ic" aria-hidden="true"><use href="#i-${i}"/></svg></button>`).join('')}</div></div>
  <div class="acts">${ed?'<button type="button" class="btn r" id="ldel">Elimina</button>':'<span></span>'}<button class="btn p" type="submit">Salva</button></div>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return ed?openList(l.id):openLists();
    if(b.dataset.lic){ic=b.dataset.lic;sh.querySelectorAll('#lic button').forEach(z=>z.classList.toggle('on',z===b))}
    if(b.id==='ldel'){const L=lists(),i=L.indexOf(l);L.splice(i,1);save();render();openLists();toast(`Lista ${l.name} eliminata`,()=>{L.splice(i,0,l);save();render()})}};
  sh.onsubmit=e=>{e.preventDefault();const name=$('#lnm').value.trim();if(!name){$('#lnm').focus();return}const cat=$('#lct')?$('#lct').value:'';
    if(ed){Object.assign(l,{name,cat,ico:ic});save()}else l=lNew(name,cat,ic);render();openList(l.id)};
  setTimeout(()=>{if(!ed)$('#lnm').focus()},60)}
function openList(id,focus){const l=lById(id);if(!l)return openLists();l.items=l.items||[];
  const todo=l.items.filter(x=>!x.done),done=l.items.filter(x=>x.done).sort((a,b)=>(b.at||0)-(a.at||0)),have=new Set(todo.map(x=>x.n.toLowerCase()));
  const sug=Object.entries(S.lhist||{}).filter(([n])=>!have.has(n.toLowerCase())).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]);
  const row=x=>`<div class="lit${x.done?' done':''}"><button type="button" class="lck" data-ltick="${esc(x.id)}" role="checkbox" aria-checked="${!!x.done}" aria-label="${esc(x.n)}"><i></i><span>${esc(x.n)}</span></button>${x.q?`<small>${esc(x.q)}</small>`:''}${isCasa()&&x.by?who(pBy(x.by)):''}<button type="button" class="lx" data-ldel="${esc(x.id)}" aria-label="Togli ${esc(x.n)}">✕</button></div>`;
  const sh=openSh(`<div class="acts" style="margin:0 0 4px;align-items:center"><h2 style="margin:0;display:flex;align-items:center;gap:8px;min-width:0">${lIco(l)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l.name)}</span></h2><span style="display:flex;gap:6px"><button type="button" class="ib" id="ledit" aria-label="Modifica la lista"><svg class="ic" aria-hidden="true"><use href="#i-pen"/></svg></button><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></span></div>
  <p class="sub" style="margin:0 0 12px">${isCasa()?'Condivisa · ':''}${isPro()?'spesa di lavoro':'categoria '+esc(cat(l.cat).name)}</p>
  <div class="ladd"><input id="lin" autocomplete="off" enterkeyhint="done" placeholder="Aggiungi… es. 2 latte" aria-label="Aggiungi una voce"><button class="ib" type="submit" aria-label="Aggiungi">+</button></div>
  ${sug.length?`<div class="chips lsug">${sug.map(n=>`<button type="button" data-lsug="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
  <div class="lbox">${todo.length?todo.map(row).join(''):'<p class="sub" style="margin:6px 0">Niente da prendere.</p>'}
  ${done.length?`<div class="lpre">Presi · ${done.length}</div>${done.map(row).join('')}`:''}</div>
  <div class="acts lacts">${done.length?'<button type="button" class="btn" id="lclr">Togli i presi</button>':'<span></span>'}<button type="button" class="btn p" id="lpaid">Pagato</button></div>`);
  const add=v=>{const o=lParse(v);if(!o.n)return;const it={id:'i'+Date.now().toString(36)+rid(4),n:o.n,q:o.q,done:false};if(isCasa())it.by=S.me;l.items.push(it);const h=S.lhist=S.lhist||{};h[o.n]=(h[o.n]||0)+1;
    const k=Object.keys(h);if(k.length>200)delete h[k.sort((a,b)=>h[a]-h[b])[0]];save();render();openList(id,true)};
  sh.onsubmit=e=>{e.preventDefault();add($('#lin').value)};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='close')return closeSheet();
    if(b.id==='ledit')return openListEdit(l);
    if(d.lsug)return add(d.lsug);
    if(d.ltick){const x=l.items.find(z=>z.id===d.ltick);if(x){x.done=!x.done;x.at=Date.now();save();render();openList(id)}return}
    if(d.ldel){const i=l.items.findIndex(z=>z.id===d.ldel),x=l.items[i];l.items.splice(i,1);save();render();openList(id);toast(`${x.n} tolto`,()=>{l.items.splice(i,0,x);save();render();openList(id)});return}
    if(b.id==='lclr'){const old=[...l.items];l.items=l.items.filter(x=>!x.done);save();render();openList(id);toast('Voci prese tolte',()=>{l.items=old;save();render();openList(id)});return}
    if(b.id==='lpaid')return openPaid(l)};
  if(focus)setTimeout(()=>$('#lin')&&$('#lin').focus(),50)}
const apM=s=>s.methods.find(m=>/wallet|apple/i.test(m))||s.methods.find(m=>/carta/i.test(m))||s.methods[0];
function openPaid(l){const took=l.items.filter(x=>x.done),note=took.map(x=>x.n+(x.q?' '+x.q:'')).join(', ');let ap=S.lpay!=='carta';const lk=isCasa()&&S.link&&META.list.find(p=>p.id===S.link&&!p.type);
  const sh=openSh(`${sheetHead('Pagato')}<p class="sub" style="margin:-8px 0 12px">${esc(l.name)}</p>
  <div class="seg" id="lpm" style="margin-bottom:14px"><button type="button" data-lap="1" class="${ap?'on':''}">Apple Pay</button><button type="button" data-lap="0" class="${ap?'':'on'}">Carta o contanti</button></div>
  <div class="f"><label for="pam">Importo (€)<span id="pamo">${ap?' · facoltativo':''}</span></label><input class="amtin" id="pam" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="0,00"></div>
  <div class="two">${isPro()?'':`<div class="f"><label for="pct">Categoria</label><select id="pct">${S.cats.filter(c=>c.t==='S').map(c=>`<option value="${esc(c.id)}" ${c.id===l.cat?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>`}
  <div class="f" id="pmw" ${ap||isPro()?'hidden':''}><label for="pme">Pagato con</label><select id="pme">${S.methods.map(m=>`<option>${esc(m)}</option>`).join('')}</select></div></div>
  <div class="f"><label for="pno">Nota</label><textarea id="pno" rows="2">${esc(note)}</textarea></div>
  ${isCasa()?`<label class="check"><input type="checkbox" id="prest"> Da restituire (quote predefinite)</label>${lk?`<label class="check"><input type="checkbox" id="ppers" checked> Anche nel mio profilo ${esc(lk.name||'personale')}</label>`:''}`:''}
  ${took.length?`<label class="check"><input type="checkbox" id="ptake" checked> Togli dalla lista le voci prese</label>`:''}
  <p class="sub" id="paph">${ap?'Senza importo l\'app si ricorda della spesa e la completa quando importi i pagamenti Apple Pay. Con l\'importo la spesa entra subito, “in attesa”, e all\'import si unisce al pagamento.':''}</p>
  <div class="acts"><span></span><button class="btn p" type="submit">Salva</button></div>
  <p class="sub" style="text-align:center;margin:10px 0 0">${isCasa()?'In Casa diventa una spesa comune pagata da te.':isPro()?'Diventa una spesa di lavoro.':''}</p>`);
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return openList(l.id);
    if(b.dataset.lap){ap=b.dataset.lap==='1';S.lpay=ap?'ap':'carta';sh.querySelectorAll('#lpm button').forEach(z=>z.classList.toggle('on',z===b));$('#pmw').hidden=ap||isPro();$('#pamo').textContent=ap?' · facoltativo':'';
      $('#paph').textContent=ap?'Senza importo l\'app si ricorda della spesa e la completa quando importi i pagamenti Apple Pay. Con l\'importo la spesa entra subito, “in attesa”, e all\'import si unisce al pagamento.':''}};
  sh.onsubmit=e=>{e.preventDefault();const amt=r2(parseFloat($('#pam').value)||0);if(!ap&&!(amt>0)){$('#pam').focus();return}
    const c=$('#pct')?$('#pct').value:'',nt=$('#pno').value.trim(),take=$('#ptake')&&$('#ptake').checked,snap=JSON.stringify(S);let msg;
    if(!(amt>0)){const r={id:'w'+Date.now().toString(36),name:l.name,c,d:TODAY,note:nt};
      if(isPro()){r.c='lavoroS';withLinked(s=>{ensureCat(s,'lavoroS','Lavoro','S');(s.apw=s.apw||[]).push(r)})}else(S.apw=S.apw||[]).push(r);msg='Ricordata fino al prossimo import'}
    else if(isPro()){const tx={id:'u'+Date.now(),d:TODAY,t:'S',c:'lavoroS',desc:l.name,amt,m:'Carta di debito',rec:false,nec:'N',note:nt,pro:META.active};
      const ok=withLinked(s=>{ensureCat(s,'lavoroS','Lavoro','S');if(ap){tx.ap='wait';tx.m=apM(s)}s.tx.push(tx)});S.expenses.push({id:'e'+Date.now(),d:TODAY,desc:l.name,amt,txId:ok?tx.id:undefined});msg='Spesa di lavoro salvata'}
    else{const o={id:'u'+Date.now(),d:TODAY,t:'S',c:c||lCat('spesa'),desc:l.name,amt,m:ap?apM(S):$('#pme').value,rec:false,nec:'N',note:nt};if(ap)o.ap='wait';
      if(isCasa()){o.by=S.me;o.rest=!!($('#prest')&&$('#prest').checked);if($('#ppers')&&$('#ppers').checked)pairToPers(o,null,true)}
      S.tx.push(o);msg=ap?'In attesa di Apple Pay':'Spesa salvata'}
    if(take)l.items=l.items.filter(x=>!x.done);save();closeSheet();render();toast(msg,isPro()?null:()=>{S=JSON.parse(snap);save();render()})};
  setTimeout(()=>$('#pam').focus(),60)}
/* spese "in attesa di Apple Pay" da più di 7 giorni */
function apWaitCard(){if(cy!==TY||cm!==TM)return'';const lim=addD(TODAY,-7),w=S.tx.filter(x=>x.ap==='wait'&&x.d<=lim),r=(S.apw||[]).filter(x=>x.d<=lim);if(!w.length&&!r.length)return'';
  return `<section class="card apw"><h2>In attesa di Apple Pay</h2><p class="sub">Non le ho ancora trovate nei pagamenti importati.</p>${w.map(x=>`<div class="rrow"><div class="rtx"><b>${esc(x.desc)}</b><span>${esc(dsh(x.d))} · ${esc(f(x.amt))}</span></div><button type="button" class="btn sm" data-apok="${esc(x.id)}">Va bene così</button></div>`).join('')}${r.map(x=>`<div class="rrow"><div class="rtx"><b>${esc(x.name)}</b><span>${esc(dsh(x.d))} · importo da completare</span></div><button type="button" class="btn sm" data-aprm="${esc(x.id)}">Togli</button></div>`).join('')}
  <div class="acts" style="justify-content:flex-start;margin:8px 0 0"><button type="button" class="btn p sm" id="ipay3">Importa pagamenti</button></div></section>`}
function listClick(b){const d=b.dataset;
  if(d.lopen){openList(d.lopen);return true}if(b.id==='lhome'){openLists();return true}
  if(d.apok){const x=S.tx.find(z=>z.id===d.apok);if(x){delete x.ap;if(x.ptx)withProf(S.link,s=>{const z=s.tx.find(t=>t.id===x.ptx);if(z)delete z.ap});save();render()}return true}
  if(d.aprm){S.apw=(S.apw||[]).filter(z=>z.id!==d.aprm);save();render();return true}
  if(b.id==='ipay3'){pickPayFile();return true}
  if(b.id==='bak3'){quickBackup();return true}
  if(b.id==='bimp3'){$('#impf').click();return true}
  return false}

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
  <div class="gdet">${ring(p,'ring big')}<div><b class="num">${f(Math.max(0,sv))}</b><span>di ${f0(g.target)}${g.target>sv?` · mancano ${f0(g.target-sv)}`:''}</span><small>${esc(gFoot(g))}</small>${isCasa()?`<small>${cPl().map(p=>`${esc(p.name)} ${f0(g.moves.filter(x=>x.by===p.id).reduce((t,x)=>t+x.a,0))}`).join(' · ')}</small>`:''}${isPro()||isCasa()?'':`<small>${g.mode==='conto'?'Conto separato: i versamenti escono dal saldo':'Accantonati: restano sul conto e riducono quanto puoi spendere nel mese'}</small>`}</div></div>
  <div class="f" style="margin-top:16px"><label for="ga">Importo (€)</label><input class="amtin" id="ga" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="0,00"></div>
  <div class="acts" style="margin-top:4px"><button type="button" class="btn" id="gout">Preleva</button><button type="button" class="btn p" id="gin">Versa</button></div>
  ${mv.length?`<h3>Movimenti</h3><div class="gmv">${mv.map(x=>`<div class="gmr"><span>${esc(new Date(x.d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}))}${x.init?' · già messi da parte':''}</span><b>${isCasa()&&x.by?who(pBy(x.by)):''}${x.a>0?'+':'−'}${f(Math.abs(x.a))}</b><button type="button" class="ib sm" data-gmdel="${esc(x.id)}" aria-label="Elimina">✕</button></div>`).join('')}</div>`:''}
  <div class="acts"><button type="button" class="btn r" id="gdel">Elimina obiettivo</button><button type="button" class="btn" id="gedit">Modifica</button></div>`);
  sh.onsubmit=e=>{e.preventDefault();$('#gin').click()};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='gin'||b.id==='gout'){const a=Math.round(parseFloat($('#ga').value)*100)/100;if(!(a>0)){$('#ga').focus();return}
      if(b.id==='gout'&&a>sv+0.001){toast(`Puoi prelevare al massimo ${f(Math.max(0,sv))}`,null);return}
      const p0=gP(g),mid='m'+Date.now().toString(36)+(isCasa()?rid(3):'');g.moves.push({id:mid,d:TODAY,a:b.id==='gin'?a:-a,...(isCasa()?{by:S.me}:{})});const p1=gP(g);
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
  <div class="f"${isPro()||isCasa()?' hidden':''}><label>Dove sono i soldi</label><div class="seg" id="gm"><button type="button" data-gm="conto" class="${mode==='conto'?'on':''}">Conto separato</button><button type="button" data-gm="riserva" class="${mode==='riserva'?'on':''}">Accantonati</button></div>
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
    if(!ed){g.id='g'+Date.now().toString(36)+(isCasa()?rid(3):'');const a0=parseFloat(($('#g0')||{}).value);if(a0>0)g.moves.push({id:'m'+Date.now().toString(36)+(isCasa()?rid(3):''),d:TODAY,a:Math.round(a0*100)/100,init:true,...(isCasa()?{by:S.me}:{})});g.m50=gP(g)>=.5;g.m100=gP(g)>=1;S.goals.push(g)}
    save();closeSheet();if(view!=='obiettivi'&&!isPro())location.hash='#obiettivi';else render();toast(ed?'Obiettivo aggiornato':'Obiettivo creato',null)};
  setTimeout(()=>{if(!ed)$('#gn').focus()},60)}

/* ---------- guida all'uso ---------- */
const GUIDE=[
['primi','Primi passi',`<ul><li>In <b>Impostazioni → Saldo e obiettivo</b> scrivi quanti soldi hai oggi sul conto e, se vuoi, l'obiettivo di risparmio del mese.</li>
<li>In <b>Impostazioni → Categorie e budget</b> metti quanto pensi di spendere al mese per ogni categoria: da qui nasce “Puoi ancora spendere”.</li>
<li>In <b>Impostazioni → Sicurezza</b> puoi mettere un PIN e attivare Face ID.</li>
<li>I dati restano solo su questo telefono: fai ogni tanto un backup (vedi l'ultima sezione).</li></ul>`],
['mov','Aggiungere un movimento',`<ul><li>Tocca <b>+</b>. Puoi riempire i campi o scrivere veloce come in un messaggio: “35 benzina ieri”, “+1200 stipendio”, “12,50 pizza carta”.</li>
<li><b>Frequenti</b>: i movimenti che ripeti spesso compaiono in alto, li aggiungi con un tocco.</li>
<li><b>Ricorrente</b>: ogni mese l'app te lo propone in Home; tocchi “Aggiungi” o “Salta”.</li>
<li><b>Necessaria / Discrezionale</b> serve a vedere quanto spendi per cose che potresti evitare.</li>
<li>Per modificare un movimento toccalo in Movimenti; per eliminarlo scorrilo verso sinistra (puoi annullare subito dopo).</li></ul>`],
['home','Home',`<ul><li><b>Mese</b>: quanto puoi ancora spendere, il saldo giorno per giorno, la stima di fine mese e il budget per categoria.</li>
<li><b>Anno</b>: il riepilogo dei 12 mesi.</li>
<li>Tocca il periodo in alto (per esempio “Dicembre 2026”) per scegliere un altro mese o l'anno, poi <b>Fatto</b>. Puoi anche scorrere la pagina a destra e sinistra.</li>
<li>L'<b>occhio</b> in alto nasconde gli importi; in Impostazioni → Sicurezza puoi farli partire nascosti.</li>
<li>Nella card <b>Saldo</b> scegli Mese (giorno per giorno), Anno o Sempre (saldo a fine mese).</li>
<li>Tieni premuto il titolo per cambiarlo.</li></ul>`],
['liste','Liste della spesa',`<ul><li>Dal <b>+</b> tocca <b>Lista</b>, o la card <b>Liste</b> in Home. La prima volta puoi partire da Supermercato, Farmacia e Casa, o dare un altro nome.</li>
<li>Ogni lista ha la sua categoria: quando paghi, la spesa finisce lì.</li>
<li>Scrivi le voci come “2 latte” o “1 kg pomodori”; sotto compaiono quelle che usi spesso. Tocca una voce per spuntarla: scende tra i <b>presi</b>.</li>
<li><b>Pagato</b> registra la spesa con importo, categoria e nota con le voci prese. In Casa diventa una spesa comune, nel Pro una spesa di lavoro.</li>
<li>Con <b>Apple Pay</b> l'importo è facoltativo: con l'importo la spesa entra subito “in attesa”, senza l'app la ricorda. Quando importi i pagamenti si unisce da sola a quello giusto. Dopo 7 giorni senza riscontro la Home te lo ricorda.</li>
<li>All'import, un pagamento che sembra già inserito resta senza spunta, con l'avviso.</li>
<li>In Casa le liste sono condivise con l'altra persona e viaggiano con Invia modifiche: le aggiunte si sommano, una spunta o una cancellazione hanno la meglio.</li></ul>`],
['ob','Obiettivi',`<ul><li>Crea un obiettivo con nome, cifra, scadenza e foto, poi usa <b>Versa</b> e <b>Preleva</b>.</li>
<li><b>Conto separato</b>: i soldi vanno davvero su un altro conto; il saldo scende ma non è una spesa.</li>
<li><b>Accantonati</b>: restano sul conto, scende solo “Puoi ancora spendere”.</li></ul>`],
['prof','Profili',`<ul><li>Il tasto rotondo in basso a destra apre i profili: ognuno ha nome, foto e dati propri.</li>
<li>Da <b>Nuovo profilo</b> crei un altro profilo Personale, un profilo <b>Casa</b> da condividere con un'altra persona, o un profilo <b>Pro</b> (solo per chi ha la partita IVA).</li></ul>`],
['casa','Casa · budget condiviso con un\'altra persona',`<ul><li><b>Crea la Casa</b>: Profili → Nuovo profilo → Casa → Crea una Casa. Scegli il tuo nome, il tuo colore e il profilo personale collegato.</li>
<li><b>Invita</b>: in Home, sotto il budget, apri la riga <b>Invita l'altra persona</b> e tocca “Mostra il QR”. L'altra persona lo inquadra con la Fotocamera, tocca “Copia codice”, poi apre Gruzzolo → Profili → Nuovo profilo → Casa → <b>Unisciti</b> e incolla il codice. Si fa una volta sola.</li>
<li><b>Scambiatevi le modifiche</b>: “Invia modifiche” crea un file cifrato da mandare con AirDrop, Messaggi o WhatsApp; chi lo riceve lo salva e lo apre con “Ricevi modifiche”. In Home vedi quante modifiche hai da inviare.</li>
<li>Una spesa l'ha pagata <b>per intero chi la inserisce</b>. Solo con la spunta <b>Da restituire</b> si divide con le quote: quelle predefinite sono in Impostazioni → Persone e quote, e in ogni spesa puoi cambiarle.</li>
<li><b>Tra voi due</b> compare quando l'altra persona si è unita e mostra chi deve quanto. Quando vi restituite i soldi tocca <b>Salda</b>: nel tuo profilo personale compare l'entrata “Rimborso” o la spesa “Quota restituita”.</li>
<li>Dal Personale, aggiungendo una spesa, attiva <b>Spesa di casa</b>: resta intera nel tuo budget e compare anche in Casa.</li>
<li><b>Ricorrenti a turno</b>: la spesa la paga una volta uno e una volta l'altro.</li>
<li><b>Obiettivi comuni</b>: ogni versamento resta separato, con chi l'ha fatto; quelli di tutti e due si sommano.</li>
<li>Se cambiate tutti e due la stessa cosa (per esempio l'importo della stessa spesa) compare <b>Da decidere</b>: scegli “La mia” o “La sua”.</li>
<li>Il tuo colore lo vede anche l'altra persona; il suo lo puoi cambiare solo sul tuo telefono.</li>
<li><b>Cronologia</b> mostra chi ha cambiato cosa, <b>Riepilogo del mese</b> i totali e chi ha pagato.</li></ul>`],
['pro','Pro · solo per chi ha la partita IVA',`<p class="sub" style="margin:0 0 8px">Se non hai la partita IVA puoi saltare questa sezione.</p><ul><li><b>Crea il profilo</b>: Profili → Nuovo profilo → Pro, collegato al tuo profilo personale.</li>
<li>In <b>Impostazioni → Regime fiscale</b> controlla regime, coefficiente, aliquota e contributi: Gestione separata (26,07% o 24% se hai già un'altra cassa), Artigiani, Commercianti o <b>Inarcassa</b>. I valori sono del 2026 e indicativi: verificali con il commercialista. Se i tuoi sono di un anno prima, in alto compare <b>Aggiorna</b>.</li>
<li><b>Inarcassa</b>: soggettivo 14,5% del reddito, integrativo 4% del fatturato (lo paga il cliente e va tutto nel salvadanaio), maternità, con i loro minimi. <b>Under 35</b> dimezza la percentuale e riduce i minimi a un terzo. I minimi si pagano in 2 rate (30 giugno e 30 settembre) o in 6; il conguaglio entro il 31 dicembre dell'anno dopo.</li>
<li><b>Conto dell'anno</b>: in Home, sotto il salvadanaio, apri la riga per vedere imposta e contributi dell'anno, cosa hai già versato e quanto manca. Se il salvadanaio non basta, “Metti da parte” sposta la differenza dal profilo personale.</li>
<li>Il <b>+</b> aggiunge una <b>Fattura</b> (l'app calcola quanto va in tasse, in contributi e quanto resta a te), una <b>Spesa di lavoro</b> (entra nel profilo personale, categoria Lavoro) o un <b>Versamento F24</b> (esce dal salvadanaio delle tasse).</li>
<li>Quando ti pagano, apri la fattura e tocca <b>Segna incassata</b>: l'importo entra nel profilo personale e la parte per le tasse diventa un giroconto verso il conto tasse, nel <b>salvadanaio</b>.</li>
<li><b>Scadenze</b>: saldo e acconti di imposta e contributi, con le cifre stimate; quando paghi tocca “Segna pagata”. Se una data cade di sabato o domenica passa da sola al lunedì. Tocca una scadenza per cambiare importo o data (per una proroga); “Data di legge” la rimette com'era.</li>
<li>In una fattura incassata, <b>Come è calcolato</b> mostra il conto passo per passo.</li>
<li><b>Clienti</b>: apri <b>Fatture</b> e scegli il filtro <b>Clienti</b>, accanto a Da incassare, Incassate e Spese. Con <b>+ Cliente</b> ne aggiungi uno. Ogni cliente ha il suo modo di pagamento: mensile su giornate, mensile fisso, a giornata, a ore o a lavoro. Scegli se la cifra è “tutto compreso” o “+ rivalsa e bollo” e attiva rivalsa INPS 4% (con Inarcassa: integrativo 4%) e marca da bollo, che si mette solo sopra 77,47 €.</li>
<li><b>Giornate</b>: in Fatture → Clienti tocca il cliente o il suo tasto <b>Giornate</b>: dal basso si apre il mese con il calendario. Il calendario c'è solo per i clienti “Mensile su giornate” e “A giornata”; se un cliente è “A lavoro”, nel mese trovi il tasto per passare a Mensile su giornate. Tocca un giorno per segnarlo lavorato, mezza giornata o non lavorato. I festivi nazionali, Pasquetta compresa, sono già segnati e pagati; il flag Festivo serve per gli altri, come il patrono. Con “weekend pagati in più” un sabato o una domenica lavorati si aggiungono.</li>
<li><b>Prepara fattura</b> crea la fattura del mese con totale, compenso, rivalsa e bollo. Il bollo riaddebitato conta come compenso; l'integrativo Inarcassa di norma no: verifica con il commercialista.</li>
<li><b>Clienti ricorrenti</b>: imposti ogni quanto fatturi a un cliente e l'app ti ricorda le fatture da emettere (“Emetti” o “Salta”).</li></ul>`],
['apple','Pagamenti Apple Pay',`<ul><li>Con un'automazione dell'app Comandi ogni pagamento Apple Pay viene scritto in un file sul telefono.</li>
<li>Lo importi da <b>Impostazioni → Pagamenti Apple Pay</b>, dove trovi anche i passaggi per preparare l'automazione.</li>
<li>La prima volta che importi, cerca <b>pagamenti.txt</b> nella schermata Recenti o scrivendo “pagamenti” nella ricerca.</li>
<li>In Home, nel mese corrente, una riga ti dice quanti giorni sono passati dall'ultima importazione <b>Apple Pay</b> e dall'ultimo <b>Backup</b>. Toccala per aprirla: a sinistra <b>Importa</b> i pagamenti, a destra <b>Esporta</b> o <b>Importa</b> il backup.</li>
<li>Dopo un'importazione l'app ti propone di salvare subito un backup.</li></ul>`],
['bak','Backup e privacy',`<ul><li>Niente passa da un server: i dati sono solo su questo telefono.</li>
<li>In <b>Impostazioni → Backup</b> salvi un file con tutti i profili. Mettici una password, così è cifrato: l'app la ricorda su questo telefono, così il tasto <b>Backup</b> della Home parte con un tocco. Il backup di una Casa contiene anche la sua chiave.</li>
<li>Il file si chiama sempre <b>gruzzolo-backup.json</b>: se lo salvi nella stessa cartella, iOS ti chiede di sostituire quello vecchio, così non si accumulano file. iOS non permette backup automatici, per questo serve il tuo tocco.</li>
<li>Cancellare i dati di Safari o togliere l'app dalla schermata Home cancella anche i dati di Gruzzolo: prima fai un backup.</li></ul>`]];
function openGuide(){const open=isCasa()?'casa':isPro()?'pro':'primi';
  const sh=openSh(`${sheetHead('Guida')}<div class="guide">${GUIDE.map(([k,t,h])=>`<details class="acc" ${k===open?'open':''}><summary><span>${t}</span></summary><div class="gdb">${h}</div></details>`).join('')}</div>`);
  sh.onsubmit=e=>e.preventDefault();sh.onclick=e=>{const b=e.target.closest('button');if(b&&b.id==='close')closeSheet()};
  setTimeout(()=>{const o=sh.querySelector('details[open]');if(o&&o!==sh.querySelector('details'))o.scrollIntoView({block:'start'})},80)}

/* ---------- profili ---------- */
function openProfiles(){
  const sh=openSh(`${sheetHead('Profili')}
  <div class="plist">${META.list.map(p=>`<div class="pcard${p.id===META.active?' on':''}${p.type==='pro'?' pro':''}"><button type="button" class="pmain" data-pid="${esc(p.id)}">${avatar(p,'av big')}<span><b>${esc(p.name||'Personale')}</b><small>${p.type==='pro'?`Pro · collegato a ${esc((META.list.find(z=>z.id===p.link)||{}).name||'nessuno')}`:p.type==='casa'?(p.with?`Casa · con ${esc(p.with)}`:'Casa · in attesa dell\'altra persona'):'Profilo personale'}${p.id===META.active?' · in uso':''}</small></span></button><button type="button" class="ib" data-pedit="${esc(p.id)}" aria-label="Modifica ${esc(p.name||'profilo')}"><svg class="ic" aria-hidden="true"><use href="#i-pen"/></svg></button></div>`).join('')}
  <button type="button" class="pnew" id="pnew"><svg class="ic" aria-hidden="true"><use href="#i-plus"/></svg>Nuovo profilo</button></div>
  <div class="plinks"><button type="button" data-goto="top"><svg class="ic" aria-hidden="true"><use href="#i-gear"/></svg>Impostazioni</button><button type="button" data-goto="sicurezza"><svg class="ic" aria-hidden="true"><use href="#i-face"/></svg>Sicurezza (PIN e Face ID)</button><button type="button" data-goto="backup"><svg class="ic" aria-hidden="true"><use href="#i-shield"/></svg>Backup</button><button type="button" data-guide="1"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg>Guida</button></div>
  <p class="ver">Gruzzolo · versione ${APPV}</p>`);
  sh.onsubmit=e=>e.preventDefault();
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.dataset.pid){closeSheet();if(b.dataset.pid!==META.active)switchProfile(b.dataset.pid)}
    if(b.dataset.pedit)openProfEdit(b.dataset.pedit);
    if(b.id==='pnew')openNewProf();
    if(b.dataset.guide)return openGuide();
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
  const ids=add.map((o,i)=>{const id=isCasa()?'r'+hs(rkey(o.x))+MK:'u'+Date.now()+i,n={...o.x,id,d:ymd(TY,TM,o.day)};delete n.ptx;delete n.casa;if(isCasa()&&o.x.turn&&!otP().none)n.by=o.x.by===S.me?otP().id:S.me;if(!S.tx.some(z=>z.id===id))S.tx.push(n);return id});save();render();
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
const DMI=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'],DME=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const monIx=w=>{w=String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').slice(0,3);let k=DMI.indexOf(w);if(k<0)k=DME.indexOf(w);return k};
/* data scritta da Comandi: ISO 8601, 08/12/26, "8 dic 2026 alle ore 19:50", "8 dicembre 2026", "Dec 8, 2026", "oggi", "ieri" */
function parseDate(v){v=String(v).trim();let m=v.match(/(\d{4})-(\d{2})-(\d{2})/);if(m)return`${m[1]}-${m[2]}-${m[3]}`;
  m=v.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);if(m){const y=+m[3]<100?2000+ +m[3]:+m[3];return ymd(y,+m[2]-1,+m[1])}
  const fy=(d,k,y)=>{y=y?+y:TY;if(!y||k<0||d<1||d>31)return null;const r=ymd(y,k,d);return r},yr=v.match(/\b(\d{4})\b/);
  m=v.match(/\b(\d{1,2})\.?\s+([a-zà-ü]{3,})\.?/i);if(m&&monIx(m[2])>=0){const r=fy(+m[1],monIx(m[2]),yr&&yr[1]);if(r)return r}
  m=v.match(/\b([a-z]{3,})\.?\s+(\d{1,2})\b/i);if(m&&monIx(m[1])>=0){const r=fy(+m[2],monIx(m[1]),yr&&yr[1]);if(r)return r}
  const w=v.toLowerCase(),dd=n=>{const d=new Date(TY,TM,TD-n);return ymd(d.getFullYear(),d.getMonth(),d.getDate())};
  if(/\b(oggi|today)\b/.test(w))return TODAY;if(/\b(ieri|yesterday)\b/.test(w))return dd(1);return TODAY}
async function readPayFile(file){const txt=await file.text(),seen=new Set(S.imp||[]),out=[],usedW=new Set(),usedR=new Set();
  for(const raw of txt.split(/\r?\n/)){const l=raw.trim();if(!l||seen.has(ikey(l)))continue;seen.add(ikey(l));
    const p=l.split(/\s*[;|\t]\s*/);if(p.length<2)continue;const amt=parseAmt(p[1]);if(!(amt>0))continue;
    const merch=(p[2]||'').trim(),card=norm(p[3]||''),q=parseQuick(merch);
    const m=S.methods.find(x=>card&&(card.includes(norm(x))||norm(x).includes(card)))||S.methods.find(x=>/carta|debito/.test(norm(x)))||S.methods[0];
    const c=q.c&&cat(q.c).t==='S'?q.c:(S.cats.find(k=>k.id==='altroS')||S.cats.find(k=>k.t==='S'))?.id;
    const o={key:ikey(l),on:!isCasa(),x:{t:'S',c,d:parseDate(p[0]),desc:merch?merch.charAt(0).toUpperCase()+merch.slice(1):'Pagamento',amt:Math.round(amt*100)/100,m,rec:false,nec:'N',note:'',...(isCasa()?{by:S.me}:{})}},x=o.x,near=(a,b,k)=>b>=a&&b<=addD(a,k);
    const w=S.tx.find(t=>t.ap==='wait'&&!usedW.has(t.id)&&Math.abs(t.amt-x.amt)<.005&&near(t.d,x.d,2));
    const r=!w&&(S.apw||[]).find(z=>!usedR.has(z.id)&&near(z.d,x.d,2));
    const dup=!w&&!r&&S.tx.find(t=>t.t==='S'&&Math.abs(t.amt-x.amt)<.005&&(near(t.d,x.d,1)||near(x.d,t.d,1)));
    if(w){usedW.add(w.id);o.merge=w.id;o.on=true;o.hint=`Si unisce a “${w.desc}”, in attesa di Apple Pay`}
    else if(r){usedR.add(r.id);o.rem=r.id;o.on=true;if(S.cats.some(k=>k.id===r.c))x.c=r.c;x.desc=r.name;x.note=r.note||'';o.hint=`Dalla lista ${r.name}?`}
    else if(dup){o.on=false;o.hint=`Sembra già inserita: ${dup.desc||cat(dup.c).name} · ${dsh(dup.d)}`}
    out.push(o)}
  return out}
/* riquadro in Home, sempre visibile nel mese corrente: Importa e Backup insieme */
let impOpen=false;
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('impz')&&!e.target.classList.contains('cinv'))impOpen=e.target.open},true);
function chevD(){return '<svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function ups(h){return h?`<div class="ups">${h}</div>`:''}
function impCard(){if(cy!==TY||cm!==TM)return'';const n=S.impAt?Math.round((new Date(TODAY+'T12:00')-new Date(S.impAt+'T12:00'))/864e5):null,bk=bakDays(),ago=x=>x==null?'mai':x===0?'oggi':x===1?'ieri':x+' giorni fa';
  const chev='<svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return `<details class="card impz" ${impOpen?'open':''}><summary><span class="iz"><b>Apple Pay</b> ${ago(n)}</span><span class="izd"></span><span class="iz"><b>Backup</b> ${ago(bk)}</span><span class="izc">${chev}</span></summary>
  <div class="impy"><div class="iyc"><b>Apple Pay</b><small>Import ${ago(n)}</small><span class="iyb"><button type="button" class="btn sm p" id="ipay3">Importa</button></span></div><div class="iyc"><b>Backup</b><small>${bk==null?'Mai fatto':'Fatto '+ago(bk)}</small><span class="iyb"><button type="button" class="btn sm p" id="bak3">Esporta</button><button type="button" class="btn sm" id="bimp3">Importa</button></span></div></div><input id="impf" type="file" accept=".json,application/json" hidden></details>`}
function pickPayFile(){const i=document.createElement('input');i.type='file';i.accept='.txt,.csv,text/plain';i.onchange=async()=>{const fl=i.files[0];if(!fl)return;
  try{const L=await readPayFile(fl);if(!L.length){toast('Nessun pagamento nuovo',null);return}openImport(L)}catch(e){toast('File non leggibile',null)}};i.click()}
function openImport(L){const sh=$('#sheet');$('#toast').classList.remove('show');
  const opts=c=>S.cats.filter(k=>k.t==='S').map(k=>`<option value="${esc(k.id)}" ${k.id===c?'selected':''}>${esc(k.name)}</option>`).join('');
  const draw=()=>{const n=L.filter(o=>o.on).length;sh.innerHTML=`<div class="acts" style="margin:0 0 6px;align-items:center"><h2 style="margin:0">Pagamenti da importare</h2><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></div>
    <p class="sub" style="margin:0 0 8px">${isCasa()?'Spunta solo le spese della casa: entrano come pagate da te. ':'Controlla la categoria e togli la spunta a quelli che non vuoi. '}Quelli già importati non compaiono più.</p>
    ${L.map((o,i)=>`<div class="irow ${o.on?'':'off'}"><label class="check"><input type="checkbox" data-ion="${i}" ${o.on?'checked':''}><span><b>${esc(o.x.desc)}</b><small>${esc(new Date(o.x.d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short'}))} · ${esc(o.x.m)}</small>${o.hint?`<small class="ihint">${esc(o.hint)}</small>`:''}</span></label><b class="ramt">−${f(o.x.amt)}</b><select data-icat="${i}" aria-label="Categoria">${opts(o.x.c)}</select></div>`).join('')}
    <div class="acts"><span></span><button type="button" class="btn p" id="idone">${n?`Aggiungi ${n}`:'Segna come visti'}</button></div>`};
  draw();
  sh.onsubmit=e=>e.preventDefault();
  sh.onchange=e=>{const t=e.target;if(t.dataset.ion!=null){L[+t.dataset.ion].on=t.checked;draw()}if(t.dataset.icat!=null)L[+t.dataset.icat].x.c=t.value};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close')return closeSheet();
    if(b.id==='idone'){const ids=[],snap=JSON.stringify(S);let mg=0;L.forEach((o,i)=>{if(!o.on)return;const w=o.merge&&S.tx.find(t=>t.id===o.merge);
        if(w){mg++;delete w.ap;w.d=o.x.d;w.m=o.x.m;if(w.ptx)withProf(S.link,s=>{const z=s.tx.find(t=>t.id===w.ptx);if(z){delete z.ap;z.d=o.x.d}});if(w.casa)withProf(w.casa.p,s=>{const z=s.tx.find(t=>t.id===w.casa.id);if(z){delete z.ap;z.d=o.x.d}});return}
        if(o.rem)S.apw=(S.apw||[]).filter(z=>z.id!==o.rem);const id='u'+Date.now()+'i'+i;ids.push(id);S.tx.push({...o.x,id})});
      S.imp=[...(S.imp||[]),...L.map(o=>o.key)].slice(-2000);S.impAt=TODAY;save();render();const k=ids.length+mg,undo=()=>{S=JSON.parse(snap);save();render()};
      if(!k){closeSheet();toast('Segnati come visti',null);return}
      sh.innerHTML=`<div class="acts" style="margin:0 0 6px;align-items:center"><h2 style="margin:0">${k===1?'1 pagamento importato':k+' pagamenti importati'}</h2><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></div>
      <p class="sub" style="margin:0 0 4px">Salva subito un backup: con lo stesso nome nella stessa cartella, iOS ti chiede di sostituire quello vecchio.</p>
      <div class="acts"><button type="button" class="btn" id="bnot">Non ora</button><button type="button" class="btn p" id="bnow">Salva backup</button></div>`;
      sh.onchange=null;sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='close'||b.id==='bnot'){closeSheet();toast(`${k} pagamenti importati${mg?` (${mg} uniti)`:''}`,undo);return}if(b.id==='bnow'){closeSheet();quickBackup()}}}};
  $('#ov').classList.add('show')}

function openSheet(x,pre){
  const ed=!!x;const lastM=S.tx.length?[...S.tx].sort((a,b)=>b.d.localeCompare(a.d))[0].m:S.methods[0];x=x||{t:'S',c:S.cats.find(k=>k.t==='S')?.id,d:TODAY,desc:'',amt:'',m:S.methods.includes(lastM)?lastM:S.methods[0],rec:false,nec:'N',note:'',...(pre||{})};if(pre&&pre.t==='E')x.c=S.cats.find(k=>k.t==='E')?.id;const FV=ed?[]:favs();
  let t=x.t,c=x.c;
  const sh=$('#sheet');sh.onchange=null;$('#toast').classList.remove('show');
  const chips=()=>S.cats.filter(k=>k.t===t).map(k=>`<button type="button" data-c="${esc(k.id)}" class="${k.id===c?'on':''}">${ico(k)}${esc(k.name)}</button>`).join('');
  sh.innerHTML=`<div class="acts" style="margin:0 0 14px;align-items:center"><h2 style="margin:0">${ed?'Modifica movimento':'Nuovo movimento'}</h2><button type="button" class="ib" id="close" aria-label="Chiudi">✕</button></div>
  ${!ed&&S.imp&&S.imp.length?'<button type="button" class="btn sm ipay" id="ipay">Importa pagamenti Apple Pay</button>':''}
  ${ed?'':`<div class="f quick"><label for="fq">Scrivi veloce</label><input id="fq" autocomplete="off" autocapitalize="off" enterkeyhint="done" placeholder="Es. 35 benzina ieri"><div class="qprev" id="qp" aria-live="polite"></div></div>`}
  ${FV.length?`<div class="f"><label>Frequenti</label><div class="chips favs" id="fv">${FV.map((v,i)=>`<button type="button" data-fv="${i}">${ico(cat(v.c))}${esc(v.desc||cat(v.c).name)}${v.fix?` <small>${esc(f(v.amt))}</small>`:''}</button>`).join('')}</div></div>`:''}
  <div class="seg" id="st" style="margin-bottom:14px"${isCasa()?' hidden':''}><button type="button" data-t="S" class="${t==='S'?'on':''}">Spesa</button><button type="button" data-t="E" class="${t==='E'?'on':''}">Entrata</button></div>
  <div class="f"><label for="fa">Importo (€)</label><input class="amtin" id="fa" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${x.amt}" placeholder="0,00"></div>
  <div class="f"><label>Categoria</label><div class="chips" id="fc">${chips()}</div></div>
  <div class="f"><label for="fd">Descrizione</label><input id="fd" value="${esc(x.desc)}" placeholder="Es. Supermercato"></div>
  <div class="two"><div class="f"><label for="fdt">Data</label><input id="fdt" type="date" required value="${esc(x.d)}"></div>
  <div class="f"><label for="fm">Metodo</label><select id="fm">${S.methods.map(m=>`<option ${m===x.m?'selected':''}>${esc(m)}</option>`).join('')}</select></div></div>
  <div class="opts"><label class="check"><input type="checkbox" id="fr" ${x.rec?'checked':''}> Ricorrente</label>${isCasa()?`<label class="check"><input type="checkbox" id="fturn" ${x.turn?'checked':''}> A turno</label>`:''}
  <div class="seg" id="fn"><button type="button" data-n="N" class="${x.nec==='N'?'on':''}">Necessaria</button><button type="button" data-n="D" class="${x.nec==='D'?'on':''}">Discrezionale</button></div></div>
  ${casaSheetPart(x,ed)}
  <div class="f" style="margin-top:12px"><label for="fno">Note</label><textarea id="fno" rows="2">${esc(x.note)}</textarea></div>
  <div class="acts">${ed?'<button type="button" class="btn r" id="fdel">Elimina</button>':'<span></span>'}<button class="btn p" type="submit">Salva</button></div>`;
  let nec=x.nec;
  sh.oninput=e=>{if(!shCS)return;if(e.target.id==='pcasa')$('#pcbx').hidden=!e.target.checked;restUpd(shCS)};if(shCS)restUpd(shCS);
  const setT=nt=>{t=nt;if($('#pcb'))$('#pcb').hidden=t!=='S';sh.querySelectorAll('#st button').forEach(z=>z.classList.toggle('on',z.dataset.t===t))};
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
    if(b.dataset.t){t=b.dataset.t;if($('#pcb'))$('#pcb').hidden=t!=='S';c=S.cats.find(k=>k.t===t)?.id;sh.querySelectorAll('#st button').forEach(z=>z.classList.toggle('on',z===b));$('#fc').innerHTML=chips()}
    if(b.dataset.c){c=b.dataset.c;sh.querySelectorAll('#fc button').forEach(z=>z.classList.toggle('on',z===b))}
    if(b.dataset.n){nec=b.dataset.n;sh.querySelectorAll('#fn button').forEach(z=>z.classList.toggle('on',z===b))}
    if(b.id==='fdel'){closeSheet();delTx(x.id)}};
  sh.onsubmit=e=>{e.preventDefault();const amt=Math.round(parseFloat($('#fa').value)*100)/100;if(!(amt>0)){$('#fa').focus();return}
    const o={id:ed?x.id:'u'+Date.now(),d:$('#fdt').value||TODAY,t,c,desc:$('#fd').value.trim(),amt,m:$('#fm').value,rec:$('#fr').checked,nec,note:$('#fno').value.trim()};
    casaSheetSave(o,x,ed);
    if(ed)S.tx[S.tx.findIndex(z=>z.id===x.id)]=o;else S.tx.push(o);
    save();closeSheet();cy=+o.d.slice(0,4);cm=+o.d.slice(5,7)-1;render();toast(ed?'Movimento aggiornato':'Movimento salvato',null)};
  $('#ov').classList.add('show');setTimeout(()=>((pre&&pre.focus==='fa'?$('#fa'):null)||$('#fq')||$('#fa')).focus(),50);
}
/* colore personalizzato: si prova con i cursori, si salva solo con Applica */
const toHsl=h=>{let[r,g,b]=hx(h).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let H=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;H*=60;if(H<0)H+=360}return[Math.round(H),Math.round(s*100),Math.round(l*100)]};
const fromHsl=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),fn=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return toHex([fn(0),fn(8),fn(4)].map(v=>v*255))};
function openCpk(k){let cur,pair=null,apply;const A=isCasa()?meP():null,B=isCasa()?otP():null;
  if(k==='tcol'){cur=S.theme==='custom'&&S.tcol?S.tcol:themeT()[2];apply=c=>{S.theme='custom';S.tcol=c;applyTheme();save();render()}}
  else if(k==='pcol'){cur=pAcc();apply=c=>{S.pacc=c;applyTheme();save();render()}}
  else if(k==='cmycol'){cur=A.col;pair=pCol(B);apply=c=>casaMe({col:c})}
  else{cur=pCol(B);pair=pCol(A);apply=c=>{S.ocol=c;applyTheme();save();casaMeta();render()}}
  if(!/^#[0-9a-f]{6}$/i.test(cur||''))cur='#7cc4ff';
  let[h,s,l]=toHsl(cur);s=Math.max(40,Math.min(80,s||62));l=Math.max(25,Math.min(85,l));
  const col=()=>fromHsl(h,s,l),lw=()=>l<45?'più scuro':l>65?'più chiaro':'medio';
  const sh=openSh(`<div class="cp"><h2>Colore personalizzato</h2>
    <div class="pv" id="cpv"><small>Puoi ancora spendere</small><b>923,27 €</b><div class="m"><i></i></div><div class="r"><span>Mese</span><span class="o">Anno</span></div></div>
    <label for="chue"><span>Tinta</span></label><input type="range" class="hue" id="chue" min="0" max="360" value="${h}">
    <label for="clum"><span>Luminosità</span><span id="clw"></span></label><input type="range" id="clum" min="25" max="85" value="${l}">
    <div class="sw2">Nuovo <i id="cnew"></i> · Prima <i style="background:${esc(cur)}"></i></div>
    <div class="ft"><button type="button" class="btn" id="ccan">Annulla</button><button type="button" class="btn p" id="cok">Applica</button></div></div>`);
  const upd=()=>{const c=col(),v=sh.querySelector('.cp');v.style.setProperty('--c',c);$('#cpv').style.background=pair?`linear-gradient(120deg,color-mix(in srgb,${c} 45%,var(--panel)),color-mix(in srgb,${pair} 45%,var(--panel)))`:'';
    $('#chue').style.setProperty('--th',`hsl(${h} 70% 60%)`);$('#clum').style.setProperty('--th',c);$('#clum').style.background=`linear-gradient(90deg,hsl(${h} ${s}% 25%),hsl(${h} ${s}% 55%),hsl(${h} ${s}% 85%))`;$('#clw').textContent=lw();$('#cnew').style.background=c};upd();
  sh.onsubmit=e=>e.preventDefault();
  sh.oninput=e=>{if(e.target.id==='chue')h=+e.target.value;if(e.target.id==='clum')l=+e.target.value;upd()};
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='ccan')closeSheet();if(b.id==='cok'){const c=col();closeSheet();apply(c);toast('Colore applicato',null)}}}
function closeSheet(){const o=$('#ov');if(!o.classList.contains('show')||o.classList.contains('closing'))return;if(RM){o.classList.remove('show');return}o.classList.add('closing');setTimeout(()=>o.classList.remove('show','closing'),230)}
function delTx(id){const i=S.tx.findIndex(z=>z.id===id);if(i<0)return;const old=S.tx[i],lk=isCasa()?S.link:old.casa&&old.casa.p,snap=lk?localStorage.getItem(pkey(lk)):null;pairDel(old);S.tx.splice(i,1);save();render();toast('Movimento eliminato',()=>{S.tx.splice(i,0,old);if(snap!=null)try{localStorage.setItem(pkey(lk),snap)}catch(_){}save();render()})}
function go(step){if(isPro()||view==='impostazioni'||view==='obiettivi')return;if(view==='home'&&hm==='anno')cy+=step;else{cm+=step;if(cm<0){cm=11;cy--}if(cm>11){cm=0;cy++}}render(true,step>0?'l':'r')}

$('#add').onclick=()=>isPro()?openProAdd():openSheet();
/* tasto +: pannello con le azioni (la barra si trasforma nel pannello) */
const PIC=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
function panelHtml(){const T=(k,n,l)=>`<button type="button" class="pt" data-pa="${k}"><i>${PIC(n)}</i>${l}</button>`;
  if(isPro())return `<button type="button" class="pbig" data-pa="inv">${PIC('doc')}Nuova fattura</button><div class="pg">${T('exp','brief','Spesa di lavoro')}${T('f24','cal','Versamento F24')}${T('list','cart','Lista')}</div>`;
  if(isCasa())return `<button type="button" class="pbig" data-pa="spesa">${PIC('plus')}Spesa comune</button><div class="pg">${T('rest','repeat','Spesa da restituire')}${T('goal','target','Obiettivo')}${T('salda','tag','Salda')}${T('send','plane','Invia modifiche')}${T('recv','doc','Ricevi modifiche')}${T('list','cart','Lista')}</div>`;
  const FV=favs().slice(0,3);
  return `<button type="button" class="pbig" data-pa="spesa">${PIC('plus')}Spesa<small>o scrivi veloce</small></button><div class="pg g5">${T('entrata','line','Entrata')}${T('quick','pen','Scrivi veloce')}${T('list','cart','Lista')}${T('goal','target','Obiettivo')}${T('apple','bolt','Apple Pay')}</div>
  ${FV.length?`<div class="pf"><b>Frequenti</b><div>${FV.map((v,i)=>`<button type="button" data-pfv="${i}">${esc(v.desc||cat(v.c).name)}${v.fix?`<small>${esc(f(v.amt))}</small>`:''}</button>`).join('')}</div></div>`:''}`}
function panelOpen(){if(innerWidth>=900){isPro()?openProAdd():openSheet();return}
  let p=$('#pnl');if(!p){const d=document.createElement('div');d.className='pdim';d.id='pdim';d.onclick=panelClose;document.body.appendChild(d);p=document.createElement('div');p.className='pnl';p.id='pnl';p.setAttribute('role','dialog');p.setAttribute('aria-label','Aggiungi');document.body.appendChild(p);p.onclick=panelAct}
  $('#toast').classList.remove('show');p.innerHTML=panelHtml();p._fv=isPro()||isCasa()?[]:favs().slice(0,3);document.body.classList.remove('navhide');void p.offsetWidth;document.body.classList.add('pon');$('#add2').setAttribute('aria-label','Chiudi');$('#add2').setAttribute('aria-expanded','true')}
function panelClose(){if(!document.body.classList.contains('pon'))return;document.body.classList.remove('pon');$('#add2').setAttribute('aria-label','Nuovo movimento');$('#add2').setAttribute('aria-expanded','false')}
function panelAct(e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.pa;panelClose();
  if(b.dataset.pfv!=null){const v=$('#pnl')._fv[+b.dataset.pfv];if(!v)return;if(v.fix){const o={id:'u'+Date.now(),d:TODAY,t:v.t,c:v.c,desc:v.desc,amt:v.amt,m:v.m,rec:false,nec:v.nec||'N',note:''};S.tx.push(o);save();cy=TY;cm=TM;render();toast(`${o.desc||cat(o.c).name} · ${f(o.amt)} aggiunto`,()=>{S.tx=S.tx.filter(z=>z!==o);save();render()})}else openSheet(null,{t:v.t,c:v.c,desc:v.desc,m:v.m,nec:v.nec,focus:'fa'});return}
  setTimeout(()=>{
  if(a==='inv')openInv();if(a==='exp')openExp();if(a==='f24')openF24();
  if(a==='spesa')openSheet(null,{focus:'fa'});if(a==='quick')openSheet();if(a==='entrata')openSheet(null,{t:'E',focus:'fa'});if(a==='rest')openSheet(null,{rest:true,focus:'fa'});
  if(a==='apple')pickPayFile();
  if(a==='list'){const L=lists();if(L.length===1)openList(L[0].id,true);else openLists()}
  if(a==='goal'){if(!S.goals.length)openGoalEdit();else if(S.goals.length===1)openGoal(S.goals[0].id);else location.hash='#obiettivi'}
  if(a==='salda'){if(otP().none)toast("L'altra persona non si è ancora unita",null);else if(Math.abs(cBal())<0.01)toast('Siete pari: non c\'è niente da saldare',null);else openSettle()}
  if(a==='send')casaSend();if(a==='recv')casaPick()},RM?0:120)}
$('#add2').onclick=()=>document.body.classList.contains('pon')?panelClose():panelOpen();
document.addEventListener('keydown',e=>{if(e.key==='Escape')panelClose()});
document.addEventListener('click',e=>{if(document.body.classList.contains('pon')&&!e.target.closest('#pnl,#add2')){e.preventDefault();e.stopPropagation();panelClose()}},true);
addEventListener('hashchange',panelClose);
$('#ov').onclick=e=>{if(e.target.id==='ov')closeSheet()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
$('#undo').onclick=()=>{if(undoFn)undoFn();undoFn=null;$('#toast').classList.remove('show')};
$('#tprof').onclick=()=>openProfiles();
$('#pill').onclick=()=>openPer();
$('#eye').onclick=()=>{HIDM[META.active]=!HID;render();toast(HIDM[META.active]?'Importi nascosti':'Importi visibili',null)};
/* scelta del periodo: mese o anno, poi Fatto */
function openPer(){const home=view==='home';let md=home?hm:'mese',y=cy,m=cm;const sh=openSh('');
  const draw=()=>{sh.innerHTML=`<div class="mp"><h2>Periodo</h2>${home?`<div class="seg">${[['mese','Mese'],['anno','Anno']].map(([k,n])=>`<button type="button" data-pm="${k}" class="${md===k?'on':''}" aria-pressed="${md===k}">${n}</button>`).join('')}</div>`:''}
    <div class="yr"><button type="button" class="ib" data-py="-1" aria-label="Anno precedente">‹</button><b>${y}</b><button type="button" class="ib" data-py="1" aria-label="Anno successivo">›</button></div>
    ${md==='mese'?`<div class="gm">${MC.map((n,i)=>`<button type="button" data-pmo="${i}" class="${i===m?'sel':''}${y===TY&&i===TM?' now':''}" aria-pressed="${i===m}" aria-label="${MESI[i]} ${y}">${n}</button>`).join('')}</div>`:''}
    <div class="ft"><button type="button" class="btn" id="pcan">Annulla</button><button type="button" class="btn p" id="pok">Fatto</button></div></div>`};draw();
  sh.onsubmit=e=>e.preventDefault();
  sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.pm){md=d.pm;draw()}if(d.py){y+= +d.py;draw()}if(d.pmo!=null){m=+d.pmo;draw()}
    if(b.id==='pcan')closeSheet();
    if(b.id==='pok'){const dir=md==='anno'?y-cy:(y*12+m)-(cy*12+cm);hm=md;cy=y;cm=m;closeSheet();if(home&&location.hash!=='#home'&&location.hash!=='')history.replaceState(null,'','#home');render(true,dir>0?'l':dir<0?'r':'')}}}
/* tieni premuto il titolo della Home per cambiarlo */
{let lp=null;const br=$('#brand');
  br.addEventListener('pointerdown',()=>{if(!isHome())return;clearTimeout(lp);lp=setTimeout(()=>{lp=null;if(navigator.vibrate)navigator.vibrate(10);openTitle()},550)});
  for(const ev of['pointerup','pointercancel','pointerleave'])br.addEventListener(ev,()=>clearTimeout(lp));
  br.addEventListener('contextmenu',e=>e.preventDefault())}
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
  if(e.target.closest('[data-guide]'))return openGuide();
  {const cb=e.target.closest('[data-cpk]');if(cb)return openCpk(cb.dataset.cpk)}
  {const lb=e.target.closest('button');if(lb&&listClick(lb))return}
  if(isPro()&&proClick(e))return;
  if(isCasa()&&casaClick(e))return;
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
  if(b.id==='hidetog'){S.hideOpen=!S.hideOpen;HIDM[META.active]=S.hideOpen;save();render()}
  if(b.dataset.chm){chm=b.dataset.chm;render();return}
  if(b.id==='pinchg')showLock('verify',()=>showLock('create',null,hideLock),hideLock);
  if(b.id==='exp')exportBackup();
  if(b.id==='pwforget'){try{localStorage.removeItem(BPK)}catch(e){}BKEY=null;render();toast('Password dimenticata',null)}
  if(b.id==='imp')$('#impf').click();
  if(b.id==='ipay2')pickPayFile();
  if(b.id==='wipe'){const old=S.tx;S.tx=[];save();render();toast('Movimenti cancellati',()=>{S.tx=old;save();render()})}
});
$('#view').addEventListener('toggle',e=>{const t=e.target;if(t.dataset&&t.dataset.bud){if(S.budOpen!==t.open){S.budOpen=t.open;save()}return}if(t.dataset&&t.dataset.sx){t.open?sxOpen.add(t.dataset.sx):sxOpen.delete(t.dataset.sx);return}const d=t.closest&&t.closest('[data-acc]');if(d)accOpen[d.dataset.acc]=d.open},true);
$('#view').addEventListener('input',e=>{
  if(e.target.id==='q'){q=e.target.value;const p=e.target.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p)}
});
$('#view').addEventListener('change',e=>{
  const el=e.target;
  if(isPro()&&proChange(el))return;
  if(isCasa()&&casaChange(el))return;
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
  if(b.id==='lwipe'){try{localStorage.removeItem(PK);localStorage.removeItem(FK);for(const p of META.list)localStorage.removeItem(pkey(p.id));localStorage.removeItem(PM);localStorage.removeItem(BPK)}catch(e){}const th=S.theme,md=S.mode;META={active:'p1',list:[{id:'p1',name:'',photo:'',title:''}]};S=blank();S.theme=th;S.mode=md;S.pinAsked=true;save();hideLock();toast('App azzerata',null)}
});
document.addEventListener('keydown',e=>{if(!locked||!LK.querySelector('.lk-pad'))return;if(/^[0-9]$/.test(e.key))digit(e.key);if(e.key==='Backspace')digit('del')});
document.addEventListener('visibilitychange',()=>{
  if(!pinRec())return;
  if(document.hidden){hiddenAt=Date.now();document.body.classList.add('cover')}
  else{document.body.classList.remove('cover');if(!locked&&Date.now()-hiddenAt>30000)showLock('unlock')}
});
{const h=location.hash;if(h.startsWith('#join=')){const code=decodeURIComponent(h.slice(6));history.replaceState(null,'',location.pathname);setTimeout(()=>joinPage(code),300)}}
if(pinRec())showLock('unlock');else if(!S.pinAsked)showLock('ask');else render(true);
{const sp=$('#splash');if(sp){
  /* avvio: sigillo, il verde si allarga e copre lo schermo, logo nero, poi il verde sale e il sigillo va nell'intestazione (1,5 s in tutto) */
  const end=(ms=300)=>{sp.classList.add('gone');setTimeout(()=>{sp.remove();document.body.classList.remove('spl')},ms)};
  if(RM)setTimeout(end,150);
  else{document.body.classList.add('spl');
    setTimeout(()=>{if(locked)return end();
      const to=$('.top .bl'),F=sp.querySelector('.sp-fly');
      if(to&&to.offsetWidth&&to.dataset.k==='p'){const a=F.getBoundingClientRect(),b=to.getBoundingClientRect();
        F.style.transform=`translate(${b.left+b.width/2-(a.left+a.width/2)}px,${b.top+b.height/2-(a.top+a.height/2)}px) scale(${b.width/a.width})`}
      else F.classList.add('out');
      sp.classList.add('fly');setTimeout(()=>{sp.remove();document.body.classList.remove('spl')},520)},1000)}}}
}
bakPrep();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&window.top===window){navigator.serviceWorker.register('sw.js').catch(()=>{})}
