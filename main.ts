import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const e=v=>v&&typeof v==='object',fl=Math.floor;
const VE={e:'#VALUE!'},DE={e:'#DIV/0!'},NE={e:'#NUM!'},AE={e:'#N/A'},RE={e:'#REF!'},ME={e:'#NAME?'},CE={e:'#CIRC!'};
const q=v=>typeof v==='number',w=v=>typeof v==='string',u=v=>typeof v==='boolean',C=s=>s.charCodeAt(0)-64;
const N=v=>{if(q(v))return v;if(u(v))return v?1:0;if(v===null)return 0;let s=v.trim(),p=s.endsWith('%');if(p)s=s.slice(0,-1);if(!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s))throw VE;const n=Number(s);return p?n/100:n;};
const S=v=>w(v)?v:v===null?'':u(v)?v?'TRUE':'FALSE':Number(v.toPrecision(15))+'';
const B=v=>{if(u(v))return v;if(q(v))return v!==0;if(v===null)return!1;const s=v.toLowerCase();if(s==='true')return!0;if(s==='false')return!1;throw VE;};
const EP=Date.UTC(1899,11,30);
const YD=s=>{const d=new Date(EP+s*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()];};
const TK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const OP=['<>=<=','&','+-','*/','^'];
function P(src){const T=[];let m;TK.lastIndex=0;while(m=TK.exec(src))T.push(m);let i=0;const R=[],o=v=>T[i]&&T[i][8]===v;const p=()=>{const t=T[i++];if(!t)throw 0;if(t[1]!=null)return['n',+t[1]];if(t[2]!=null)return['s',t[2].slice(1,-1).replaceAll('""','"')];if(t[3]!=null){const a=[C(t[3]),+t[4]],b=t[5]?[C(t[5]),+t[6]]:a,x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),u=Math.max(a[0],b[0]),v=Math.max(a[1],b[1]),n=['r',x,y,u,v,x===u&&y===v];R.push(n);return n;}if(t[7]!=null){const W=t[7].toUpperCase();if(o('(')){i++;const a=[];if(!o(')'))for(;;){a.push(X(0));if(!o(','))break;i++;}i++;return['f',W,a];}return W==='TRUE'?['b',!0]:W==='FALSE'?['b',!1]:['x',W];}if(t[8]==='('){const a=X(0);i++;return a;}throw 0;};const c=()=>{let a;if(o('-')){i++;a=['u',c()];}else if(o('+')){i++;a=c();}else a=p();while(o('%')){i++;a=['p',a];}return a;};const X=l=>{let a=l===5?c():X(l+1);while(T[i]&&l<5&&OP[l].includes(T[i][8])){const o=T[i++][8];a=['o',o,a,X(l+1)];}return a;};const a=X(0);if(i!==T.length)throw 0;a.refs=R;return a;}
function W(text){const M=new Map(),Q=[];for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t');const c=C(ref),r=+ref.slice(1),x={};if(s[0]==='='){try{x.ast=P(s.slice(1));}catch{x.v=VE;}Q.push(ref);}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?!0:s==='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;M.set(r*32+c,x);}
const K=[],fp=new Map();for(const[k,x]of M)if(x.ast){fp.set(k,K.length);K.push(k);}const J=K.map(()=>[]);K.forEach((k,i)=>{const s=new Set();for(const a of M.get(k).ast.refs)for(let r=a[2];r<=a[4];r++)for(let c=a[1];c<=a[3];c++){const j=fp.get(r*32+c);if(j!=null&&!s.has(j)){s.add(j);J[i].push(j);}}});
const H=new Set();K.forEach((k,i)=>{const seen=new Set([i]),st=[...J[i]];while(st.length){const w=st.pop();if(w===i){H.add(i);break;}if(!seen.has(w)){seen.add(w);st.push(...J[w]);}}});
const D=(c,r)=>{const k=r*32+c,x=M.get(k);if(!x||!x.ast)return x?x.v:null;if(H.has(fp.get(k)))return CE;if('v' in x)return x.v;if(x.busy)return CE;x.busy=true;try{x.v=V(x.ast);}catch(v){x.v=v&&v.e!==undefined?v:VE;}x.busy=false;return x.v;};
const cv=(a,b)=>{const x=q(a)?0:w(a)?1:2,y=q(b)?0:w(b)?1:2;if(x!==y)return x-y;const p=w(a)?a.toLowerCase():a,d=w(b)?b.toLowerCase():b;return p<d?-1:p>d?1:0;};
const z=v=>q(v)?0:w(v)?'':!1;
const co=(o,l,r)=>{if(l===null)l=z(r);if(r===null)r=z(l);const c=cv(l,r);return{'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o];};
const lk=(v,l,ty)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||e(x)||typeof x!==typeof v)continue;const c=cv(x,v);if(ty===0){if(c===0)return k;}else if(c*ty>0)break;else f=k;}return f;};
const R=a=>a[0]==='r';
const G=a=>{const o=[];for(let r=a[2];r<=a[4];r++)for(let c=a[1];c<=a[3];c++)o.push(D(c,r));return o;};
const A=a=>Math.trunc(N(V(a)));
const it=(a,f)=>{for(const x of a){if(R(x)){for(const v of G(x)){if(e(v))throw v;f(v,1);}}else f(V(x),0);}};
function F(name,args){const vm=()=>{const v=V(args[0]);if(v===null)throw AE;const t=args[1];if(!R(t))throw VE;return[v,t];};
if(name==='SUM'||name==='AVERAGE'||name==='MIN'||name==='MAX'){const ns=[];it(args,(v,g)=>{if(!g)v=N(v);if(q(v))ns.push(v);});if(name==='MIN'||name==='MAX')return ns.length?Math[name==='MIN'?'min':'max'](...ns):0;let s=ns.reduce((a,b)=>a+b,0);if(!isFinite(s))throw NE;if(name==='SUM')return s;if(!ns.length)throw DE;return s/ns.length;}
if(name==='COUNT'){let n=0;for(const a of args){if(R(a)){for(const v of G(a))if(q(v))n++;}else{let v=null;try{v=V(a);}catch{}if(q(v)||u(v))n++;else if(w(v))try{N(v);n++;}catch{}}}return n;}
if(name==='CONCAT'){let s='';it(args,v=>{s+=S(v);});return s;}
if(name==='IF'){const b=B(V(args[0]));return b?V(args[1]):args[2]?V(args[2]):!1;}
if(name==='VLOOKUP'){const[v,t]=vm();const cn=A(args[2]);let ap=!0;if(args[3])ap=B(V(args[3]));if(cn<1)throw VE;if(cn>t[3]-t[1]+1)throw RE;const k=lk(v,G([0,t[1],t[2],t[1],t[4]]),ap?1:0);if(k<0)throw AE;return D(t[1]+cn-1,t[2]+k);}
if(name==='INDEX'){const t=args[0];if(!R(t))throw VE;const h=t[4]-t[2]+1,w=t[3]-t[1]+1;let row=A(args[1]),col=args[2]?A(args[2]):1;if(args.length===2&&h===1&&w>1){col=row;row=1;}if(row<1||col<1)throw VE;if(row>h||col>w)throw RE;return D(t[1]+col-1,t[2]+row-1);}
if(name==='MATCH'){const[v,t]=vm();let ty=1;if(args[2])ty=Math.sign(A(args[2]));if(t[4]>t[2]&&t[3]>t[1])throw AE;const k=lk(v,G(t),ty);if(k<0)throw AE;return k+1;}
if(name==='LEFT'||name==='RIGHT'){const s=S(V(args[0]));let n=args[1]?A(args[1]):1;if(n<0)throw VE;return name==='LEFT'?s.slice(0,n):n===0?'':s.slice(-n);}
if(name==='LEN')return S(V(args[0])).length;
if(name==='DATE'){const y=A(args[0]),m=A(args[1]),d=A(args[2]);if(y<1900||y>9999)throw NE;const t=y*12+(m-1),yy=fl(t/12),mm=t%12+1;if(yy<1900||yy>9999)throw NE;const s=(Date.UTC(yy,mm-1,1)-EP)/864e5+d-1;if(s<61||s>2958465)throw NE;return s;}
if(name==='YEAR'||name==='MONTH'||name==='DAY'){const s=fl(N(V(args[0])));if(s<61||s>2958465)throw NE;return YD(s)['YMD'.indexOf(name[0])];}
throw ME;}
function V(n){const k=n[0];if(k==='n'||k==='s'||k==='b')return n[1];if(k==='x')throw ME;if(k==='r'){if(!n[5])throw VE;const v=D(n[1],n[2]);if(e(v))throw v;return v;}if(k==='u')return -N(V(n[1]));if(k==='p')return N(V(n[1]))/100;if(k==='f'){const v=F(n[1],n[2]);if(e(v))throw v;return v;}const o=n[1],l=V(n[2]);if(o==='&'||'=<>'.includes(o[0])){const r=V(n[3]);if(o==='&')return S(l)+S(r);return co(o,l,r);}const a=N(l),r=V(n[3]),b=N(r);if(o==='/'){if(b===0)throw DE;}const v=o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:o==='/'?a/b:a**b;if(o==='^'){if(a===0&&b===0)throw NE;if(a===0&&b<0)throw DE;if(v!==v)throw NE;}if(!isFinite(v))throw NE;return v;}
const Y=v=>v===null?'0':w(v)?JSON.stringify(v):u(v)?v?'TRUE':'FALSE':e(v)?v.e:v+'';return Q.map(q=>q+'\t'+Y(D(C(q),+q.slice(1)))+'\n').join('');}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',W(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
