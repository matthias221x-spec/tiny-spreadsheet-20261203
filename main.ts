// Tiny spreadsheet: make.fun formula subset (SPEC.md v1). node /bot/main.ts
import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),e=v=>v!==null&&typeof v==='object',fl=Math.floor;
const VE=E('#VALUE!'),DE=E('#DIV/0!'),NE=E('#NUM!'),AE=E('#N/A'),RE=E('#REF!'),ME=E('#NAME?'),CE=E('#CIRC!');
const N=v=>{if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;if(v===null)return 0;let s=v.trim(),p=s.endsWith('%');if(p)s=s.slice(0,-1);if(!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s))throw VE;const n=Number(s);return p?n/100:n;};
const S=v=>typeof v==='string'?v:v===null?'':typeof v==='boolean'?v?'TRUE':'FALSE':Number(v.toPrecision(15))+'';
const B=v=>{if(typeof v==='boolean')return v;if(typeof v==='number')return v!==0;if(v===null)return false;const s=v.toLowerCase();if(s==='true')return true;if(s==='false')return false;throw VE;};
const EP=Date.UTC(1899,11,30);
const YD=s=>{const d=new Date(EP+s*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()];};
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const OP=['=<><><=>=','&','+-','*/','^'];
function P(src){
const ts=[];let m;TK.lastIndex=0;
while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push(m);
let i=0;const R=[],op=v=>ts[i]&&ts[i][8]===v;
const pr=()=>{
const t=ts[i++];if(!t)throw 0;
if(t[1]!==undefined)return['n',+t[1]];
if(t[2]!==undefined)return['s',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]!==undefined){const a=[t[3].charCodeAt(0)-64,+t[4]],b=t[5]?[t[5].charCodeAt(0)-64,+t[6]]:a,x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),u=Math.max(a[0],b[0]),v=Math.max(a[1],b[1]),n=['r',x,y,u,v,x===u&&y===v];R.push(n);return n;}
if(t[7]!==undefined){const w=t[7].toUpperCase();if(op('(')){i++;const a=[];if(!op(')'))for(;;){a.push(ex(0));if(!op(','))break;i++;}i++;return['f',w,a];}return w==='TRUE'?['b',true]:w==='FALSE'?['b',false]:['x',w];}
if(t[8]==='('){const a=ex(0);i++;return a;}
throw 0;
};
const pc=()=>{let a;if(op('-')){i++;a=['u',pc()];}else if(op('+')){i++;a=pc();}else a=pr();while(op('%')){i++;a=['p',a];}return a;};
const ex=l=>{
let a=l===5?pc():ex(l+1);
while(ts[i]&&l<5&&OP[l].includes(ts[i][8])){const o=ts[i++][8];a=['o',o,a,ex(l+1)];}
return a;
};
const a=ex(0);
if(i!==ts.length)throw 0;
a.refs=R;
return a;
}
function wb(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t');
const c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={};
if(s[0]==='='){try{x.ast=P(s.slice(1));}catch{x.v=VE;}order.push(ref);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
const keys=[],fp=new Map();
for(const[k,x]of cells)if(x.ast){fp.set(k,keys.length);keys.push(k);}
const adj=keys.map(()=>[]);
keys.forEach((k,i)=>{
const s=new Set();
for(const a of cells.get(k).ast.refs)for(let r=a[2];r<=a[4];r++)for(let c=a[1];c<=a[3];c++){const j=fp.get(r*32+c);if(j!==undefined&&!s.has(j)){s.add(j);adj[i].push(j);}}
});
const circ=new Set(); // a formula cell on a cycle (can reach itself) is #CIRC!
keys.forEach((k,i)=>{
const seen=new Set([i]),st=[...adj[i]];
while(st.length){const w=st.pop();if(w===i){circ.add(i);break;}if(!seen.has(w)){seen.add(w);st.push(...adj[w]);}}
});
const get=(c,r)=>{
const k=r*32+c,x=cells.get(k);
if(!x||!x.ast)return x?x.v:null;
if(circ.has(fp.get(k)))return CE;
if('v' in x)return x.v;
if(x.busy)return CE;
x.busy=true;
try{x.v=ev(x.ast);}catch(v){x.v=v&&typeof v.e==='string'?v:VE;}
x.busy=false;
return x.v;
};
const cv=(a,b)=>{const x=typeof a==='number'?0:typeof a==='string'?1:2,y=typeof b==='number'?0:typeof b==='string'?1:2;if(x!==y)return x-y;const p=typeof a==='string'?a.toLowerCase():a,q=typeof b==='string'?b.toLowerCase():b;return p<q?-1:p>q?1:0;};
const z=v=>typeof v==='number'?0:typeof v==='string'?'':false;
const co=(op,l,r)=>{
if(l===null)l=z(r);
if(r===null)r=z(l);
const c=cv(l,r);
return{'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[op];
};
const lk=(v,l,ty)=>{
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||e(x)||typeof x!==typeof v)continue;
const c=cv(x,v);
if(ty===0){if(c===0)return k;}
else if((ty>0&&c>0)||(ty<0&&c<0))break;
else f=k;
}
return f;
};
const isR=a=>a[0]==='r';
const cellsOf=a=>{const o=[];for(let r=a[2];r<=a[4];r++)for(let c=a[1];c<=a[3];c++)o.push(get(c,r));return o;};
const A=a=>Math.trunc(N(ev(a)));
const it=(a,f)=>{for(const x of a){if(isR(x)){for(const v of cellsOf(x)){if(e(v))throw v;f(v,1);}}else f(ev(x),0);}};
function F(name,args){
const vm=()=>{const v=ev(args[0]);if(v===null)throw AE;const t=args[1];if(!isR(t))throw VE;return[v,t];};
if(name==='SUM'||name==='AVERAGE'||name==='MIN'||name==='MAX'){
const ns=[];it(args,(v,g)=>{if(!g)v=N(v);if(typeof v==='number')ns.push(v);});
if(name==='MIN'||name==='MAX'){if(!ns.length)return 0;let m=ns[0];for(const x of ns)m=name==='MIN'?Math.min(m,x):Math.max(m,x);return m;}
let s=0;for(const x of ns)s+=x;
if(!Number.isFinite(s))throw NE;
if(name==='SUM')return s;
if(!ns.length)throw DE;
return s/ns.length;
}
if(name==='COUNT'){
let n=0;
for(const a of args){
if(isR(a)){for(const v of cellsOf(a))if(typeof v==='number')n++;}
else{let v=null;try{v=ev(a);}catch{}if(typeof v==='number'||typeof v==='boolean')n++;else if(typeof v==='string')try{N(v);n++;}catch{}}
}
return n;
}
if(name==='CONCAT'){let s='';it(args,v=>{s+=S(v);});return s;}
if(name==='IF'){const b=B(ev(args[0]));return b?ev(args[1]):args[2]?ev(args[2]):false;}
if(name==='VLOOKUP'){
const[v,t]=vm();
const cn=A(args[2]);
let ap=true;if(args[3])ap=B(ev(args[3]));
if(cn<1)throw VE;if(cn>t[3]-t[1]+1)throw RE;
const k=lk(v,cellsOf([0,t[1],t[2],t[1],t[4]]),ap?1:0);if(k<0)throw AE;
return get(t[1]+cn-1,t[2]+k);
}
if(name==='INDEX'){
const t=args[0];if(!isR(t))throw VE;
const h=t[4]-t[2]+1,w=t[3]-t[1]+1;
let row=A(args[1]),col=args[2]?A(args[2]):1;
if(args.length===2&&h===1&&w>1){col=row;row=1;}
if(row<1||col<1)throw VE;
if(row>h||col>w)throw RE;
return get(t[1]+col-1,t[2]+row-1);
}
if(name==='MATCH'){
const[v,t]=vm();
let ty=1;if(args[2])ty=Math.sign(A(args[2]));
if(t[4]-t[2]+1>1&&t[3]-t[1]+1>1)throw AE;
const k=lk(v,cellsOf(t),ty);if(k<0)throw AE;
return k+1;
}
if(name==='LEFT'||name==='RIGHT'){
const s=S(ev(args[0]));
let n=args[1]?A(args[1]):1;
if(n<0)throw VE;
return name==='LEFT'?s.slice(0,n):n===0?'':s.slice(-n);
}
if(name==='LEN')return S(ev(args[0])).length;
if(name==='DATE'){
const y=A(args[0]),m=A(args[1]),d=A(args[2]);
if(y<1900||y>9999)throw NE;
const t=y*12+(m-1),yy=fl(t/12),mm=t-yy*12+1;
if(yy<1900||yy>9999)throw NE;
const s=(Date.UTC(yy,mm-1,1)-EP)/864e5+d-1;
if(s<61||s>2958465)throw NE;
return s;
}
if(name==='YEAR'||name==='MONTH'||name==='DAY'){
const s=fl(N(ev(args[0])));
if(s<61||s>2958465)throw NE;
return YD(s)[name==='YEAR'?0:name==='MONTH'?1:2];
}
throw ME;
}
function ev(n){
const k=n[0];
if(k==='n'||k==='s'||k==='b')return n[1];
if(k==='x')throw ME;
if(k==='r'){if(!n[5])throw VE;const v=get(n[1],n[2]);if(e(v))throw v;return v;}
if(k==='u')return -N(ev(n[1]));
if(k==='p')return N(ev(n[1]))/100;
if(k==='f'){const v=F(n[1],n[2]);if(e(v))throw v;return v;}
const op=n[1],l=ev(n[2]);
if(op==='&'||op[0]==='='||op[0]==='<'||op[0]==='>'){
const r=ev(n[3]);
if(op==='&')return S(l)+S(r);
return co(op,l,r);
}
const a=N(l),r=ev(n[3]),b=N(r);
if(op==='/'){if(b===0)throw DE;}
const v=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:op==='/'?a/b:Math.pow(a,b);
if(op==='^'){if(a===0&&b===0)throw NE;if(a===0&&b<0)throw DE;if(Number.isNaN(v))throw NE;}
if(!Number.isFinite(v))throw NE;
return v;
}
const fmt=v=>v===null?'0':typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?v?'TRUE':'FALSE':e(v)?v.e:v+'';
return order.map(q=>q+'\t'+fmt(get(q.charCodeAt(0)-64,+q.slice(1)))+'\n').join('');
}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
