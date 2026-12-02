import f from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const eV={e:'#VALUE!'},eD={e:'#DIV/0!'},eR={e:'#REF!'},eN={e:'#NAME?'},eA={e:'#N/A'},eU={e:'#NUM!'},eC={e:'#CIRC!'},G=x=>isFinite(x)?x:eU,fl=Math.floor;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){const ts=[];let i=0;TOK.lastIndex=0;while(TOK.lastIndex<src.length&&(_=TOK.exec(src)))ts.push([..._]);const op=v=>ts[i]?.[5]==v;const bin=(next,ops)=>()=>{let a=next();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,next()];return a};const prim=()=>{const t=ts[i++];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',{c1:p[0],r1:p[1],c2:q[0],r2:q[1]},p==q]}if(t[4]){const w=t[4].toUpperCase(),args=[];if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:eN];for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return['f',w,args]}return(_=cmp(),i++,_) };const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);return cmp()}
const days=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
const T=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let _;
const N=v=>typeof v=='number'?v:v==null?0:v?.e?v:typeof v=='boolean'?+v:(_=T.exec(v))?+_[1]/(_[2]?100:1):eV;
const S=v=>typeof v=='string'?v:v==null?'':v?.e?v:typeof v=='boolean'?v?'TRUE':'FALSE':v==0?'0':''+(+v.toPrecision(15));
const Q=v=>typeof v=='boolean'?v:v?.e?v:v==null?0:typeof v=='number'?v?1:0:(_=v.toUpperCase())=='TRUE'?1:_=='FALSE'?0:eV;
const K=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const Z0=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const W=(a,b)=>{a==null&&(a=b==null?0:Z0(b));b==null&&(b=Z0(a));const r=K(a)-K(b);if(r)return r<0?-1:1;if(K(a)==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
function workbook(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};if(s[0]==='=')(x.a=parse(s.slice(1))),order.push([ref,c,r]);else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:s==+s?+s:s;cells.set(r*32+c,x)}
const L=[...cells.values()].filter(x=>x.a);
const dep=f=>{const s=new Set();(function w(n){if(n[0]=='g'){const q=n[1];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++){const x=cells.get(r*32+c);x&&x.a&&s.add(x)}}else n.forEach?.(v=>v&&typeof v=='object'&&w(v))})(f.a);return s};
const D=new Map(L.map(f=>[f,dep(f)]));
const C=new Set();
for(const f of L){const s=new Set(),q=[...D.get(f)];while(q.length){const w=q.pop();if(w==f){C.add(f);break}s.has(w)||(s.add(w),q.push(...D.get(w)))}}
const V=v=>v==null?0:v;
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(C.has(x))return eC;if(x.v==undefined)x.v=V(ev(x.a));return x.v};
const rect=n=>n[0]=='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q){for(const v of all(q)){if(v?.e)return v;typeof v=='number'&&o.push(v)}}else{const v=N(ev(n));if(v?.e)return v;o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||x?.e||K(x)-K(v))continue;const o=W(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const pick=(q,r,c)=>get(q.c1+c-1,q.r1+r-1);
const Z=n=>{const v=N(ev(n));return v?.e?v:Math.trunc(v)};
const U=(a,f)=>{const x=nums(a);return x?.e?x:f(x)};
const cnt=v=>+(v!=null&&!v?.e&&(K(v)!=1||typeof v=='string'&&!N(v)?.e));
const part=(a,k)=>{const n=N(ev(a[0]));if(n?.e)return n;const f=fl(n);if(f<61||f>2958465)return eU;const d=new Date((f-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const side=(a,l)=>{const t=S(ev(a[0]));if(t?.e)return t;const n=a[1]?Z(a[1]):1;if(n?.e)return n;if(n<0)return eV;return l?t.slice(0,n):n?t.slice(-n):''};
const F={
SUM:a=>U(a,x=>G(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>U(a,x=>x.length?G(x.reduce((s,y)=>s+y,0)/x.length):eD),
MIN:a=>U(a,x=>x.reduce((m,y)=>y<m?y:m,x[0]??0)),
MAX:a=>U(a,x=>x.reduce((m,y)=>y>m?y:m,x[0]??0)),
COUNT:a=>a.reduce((n,x)=>n+(rect(x)?all(rect(x)).filter(v=>typeof v=='number').length:cnt(ev(x))),0),
IF:a=>{const c=Q(ev(a[0]));if(c?.e)return c;return c?ev(a[1]):ev(a[2])},
VLOOKUP:a=>{const v=ev(a[0]);if(v?.e)return v;if(v==null)return eA;const q=rect(a[1]);if(!q)return eV;const c=Z(a[2]);if(c?.e)return c;const p=a[3]?Q(ev(a[3])):true;if(p?.e)return p;if(c<1)return eV;if(c>q.c2-q.c1+1)return eR;const k=look(v,all({...q,c2:q.c1}),p?1:0);return k<0?eA:pick(q,k+1,c)},
INDEX:a=>{const q=rect(a[0]);if(!q)return eV;let r=Z(a[1]);if(r?.e)return r;let c=1;if(a[2]){c=Z(a[2]);if(c?.e)return c}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return eV;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return eR;return pick(q,r,c)},
MATCH:a=>{const v=ev(a[0]);if(v?.e)return v;if(v==null)return eA;const q=rect(a[1]);if(!q)return eV;let t=1;if(a[2]){t=Z(a[2]);if(t?.e)return t;t=Math.sign(t)}if(q.r1!=q.r2&&q.c1!=q.c2)return eA;const k=look(v,all(q),t);return k<0?eA:k+1},
CONCAT:a=>{let s='';for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const t=S(v);if(t?.e)return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{const t=S(ev(a[0]));return t?.e?t:t.length},
DATE:a=>{const p=a.map(Z),e=p.find(v=>v?.e);if(e)return e;const[y,mo,d]=p;if(y<1900||y>9999)return eU;const t=y*12+mo-1,yy=fl(t/12),s=days(yy,t-yy*12+1,1)+d+25568;return s>=61&&s<=2958465?s:eU},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
const bin=(o,a,b)=>{if(o=='&'){const x=S(a);if(x?.e)return x;const y=S(b);return y?.e?y:x+y}if(!'+-*/^'.includes(o)){if(a?.e)return a;if(b?.e)return b;const r=W(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0}const x=N(a);if(x?.e)return x;const y=N(b);if(y?.e)return y;if(o=='/')return y==0?eD:G(x/y);if(o!='^')return G({'+':x+y,'-':x-y,'*':x*y}[o]);return x==0?(y==0?eU:y<0?eD:0):G(Math.pow(x,y))};
function ev(n){const[k,a,b,c]=n;if(k=='l')return a;if(k=='g')return b?get(a.c1,a.r1):eV;if(k=='n'){const v=a=='+'?ev(b):N(ev(b));return v?.e||a=='+'?v:-v}if(k=='p'){const v=N(ev(a));return v?.e?v:v/100}if(k=='f')return F[a]?F[a](b):eN;return bin(a,ev(b),ev(c))}
const fmt=v=>v?.e||(typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):v==null?'0':''+(v||0));
return order.map(([t,c,r])=>`${t}\t${fmt(get(c,r))}\n`).join('');
}
for(const id of f.readdirSync(I)){f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',workbook(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
