/* 数学公式ドリルの問題づくり（全分野で共通）：
   data.js の FORM（公式）・FILL（正しい形を選ぶ）から、3種類の問題を自動で作る
   式の書き方：^{ } 上付き／_{ } 下付き／@f<分子;分母> 分数／@r<中身> 平方根／@v<a> ベクトル／@c<z> 共役複素数（上線） */
const T={
 use:{name:'使う公式を選ぶ',desc:'問題を見て、使う公式を選ぶ',ic:'公'},
 find:{name:'使う問題を選ぶ',desc:'公式を見て、使う問題を選ぶ',ic:'問'},
 fill:{name:'正しい公式を選ぶ',desc:'まちがいを見抜く',ic:'式'},
 derive:{name:'変形の手順を選ぶ',desc:'公式の導き方・変形の手順を選ぶ',ic:'導'}};
const M0=s=>{if(s==null)return s;s=String(s).replace(/@v<([^<>]*)>/g,'\uE000$1\uE001').replace(/@r<([^<>]*)>/g,'\uE002$1\uE003').replace(/@c<([^<>]*)>/g,'\uE007$1\uE008');
 for(let i=0;i<3;i++)s=s.replace(/@f<([^;<>]*);([^<>]*)>/g,'\uE004$1\uE005$2\uE006');
 s=s.replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>').replace(/_\{([^}]*)\}/g,'<sub>$1</sub>').replace(/\^([A-Za-z0-9′])/g,'<sup>$1</sup>').replace(/_([A-Za-z0-9])/g,'<sub>$1</sub>');
 return s.replace(/\uE000/g,'<span class="vc">').replace(/\uE001/g,'</span>').replace(/\uE002/g,'<span class="sq">√<span class="ov">').replace(/\uE003/g,'</span></span>').replace(/\uE007/g,'<span class="cj">').replace(/\uE008/g,'</span>').replace(/\uE004/g,'<span class="fr"><span>').replace(/\uE005/g,'</span><span>').replace(/\uE006/g,'</span></span>')};
/* KaTeX で式をきれいに表示する（KaTeX が読み込めないときは、上の簡易表示 M0 を使う） */
const SY={'∑':'\\sum ','∫':'\\int ','∩':'\\cap ','∪':'\\cup ','±':'\\pm ','⇔':'\\Leftrightarrow ','→':'\\to ','≠':'\\ne ','≧':'\\ge ','≦':'\\le ','＞':'>','＜':'<','·':'\\cdot ','×':'\\times ','÷':'\\div ','′':"'",'°':'^{\\circ}'};
const mathRun=r=>{let t=r;for(let i=0;i<6;i++)t=t.replace(/@v<([^<>]*)>/g,(m,a)=>a.length>1?'\\overrightarrow{'+a+'}':'\\vec{'+a+'}').replace(/@c<([^<>]*)>/g,'\\overline{$1}').replace(/@r<([^<>]*)>/g,'\\sqrt{$1}').replace(/@f<([^;<>]*);([^<>]*)>/g,'\\frac{$1}{$2}');
 t=t.replace(/[∑∫∩∪±⇔→≠≧≦＞＜·×÷′°]/g,c=>SY[c]).replace(/(?<![A-Za-z\\])(sin|cos|tan|log|arg)/g,'\\$1 ').replace(/(^|[\s(=+\-−,\[])_\{/g,'$1{}_{');
 return katex.renderToString(/\\frac|\\sum|\\int/.test(t)?'\\displaystyle '+t:t,{throwOnError:false,strict:false,output:'html'})};
const MR=/[A-Za-zΑ-Ωα-ωπ0-9∑∫∩∪∈≠±−+=×÷·≦≧＜＞()\[\]|,.′°!^_{}@;:'\/⇔→<>\- ]+/g;
const M=s=>{if(s==null)return s;if(typeof katex==='undefined')return M0(s);const tg=[];
 s=String(s).replace(/(?<!@[fvrc])<(\/?b|br)>/g,m=>{tg.push(m);return String.fromCharCode(0xE100+tg.length-1)});
 s=s.replace(MR,run=>{const m=run.match(/^(\s*)([\s\S]*?)(\s*)$/);return /[A-Za-z0-9α-ωΑ-Ω∑∫]/.test(m[2])?m[1]+mathRun(m[2])+m[3]:run});
 return s.replace(/[\uE100-\uE1FF]/g,c=>tg[c.charCodeAt(0)-0xE100])};
const SM=typeof SIM!=='undefined'?SIM:[],sim=(i,j)=>SM.some(([a,b])=>(a==i&&b==j)||(a==j&&b==i));
const pick=i=>{let pool=FORM.map((_,j)=>j).filter(j=>j!=i&&!sim(i,j));if(pool.length<3)pool=FORM.map((_,j)=>j).filter(j=>j!=i);const L=pool.length,r=pool.slice(i%L).concat(pool.slice(0,i%L));return [0,Math.floor(L/3),Math.floor(2*L/3)].map(k=>FORM[r[k]])};
const Q=[],nm=f=>`<b>${f[0]}</b>`,fx=f=>`${nm(f)}：${f[1]}`,fm=o=>Object.fromEntries(o);
FORM.forEach((f,i)=>{const o=pick(i);
 f[3].forEach((pb,j)=>Q.push({id:'u'+i+'_'+j,t:'use',f:'*',p:M('次の問題を解くときに使う公式は？<br>'+pb),a:M(fx(f)),d:o.map(g=>M(fx(g))),x:fm(o.map(g=>[M(fx(g)),M(`${nm(g)}は、${g[2]}ときに使う。`)])),why:M(`この問題では${nm(f)}を使う。${f[2]}ときに使う。`)}));
 Q.push({id:'f'+i,t:'find',f:'*',p:M(`次の公式を使って解くのに最も適した問題はどれか。<br>${fx(f)}`),a:M(f[3][0]),d:o.map(g=>M(g[3][0])),x:fm(o.map(g=>[M(g[3][0]),M(`この問題には${nm(g)}を使う。`)])),why:M(`${nm(f)}は、${f[2]}ときに使う。`)})});
FILL.forEach(([n,c,ws],i)=>Q.push({id:'x'+i,t:'fill',f:'*',p:M(`<b>${n}</b>として、正しいものはどれか。`),a:M(c),d:ws.map(w=>M(w[0])),x:fm(ws.map(w=>[M(w[0]),M(w[1])])),why:M(`正しい形は ${c}`)}));
if(typeof DERIVE!=='undefined')DERIVE.forEach(([n,s,c,ws,e],i)=>Q.push({id:'d'+i,t:'derive',f:'*',p:M(`<b>${n}</b>：${s}<br>この公式を導く、または使いこなすための手順として、最も適当なものはどれか。`),a:M(c),d:ws.map(w=>M(w[0])),x:fm(ws.map(w=>[M(w[0]),M(w[1])])),why:M(e)}));
const tl=()=>FORM.map(f=>({t:f[0]+f[2],h:`<div class="wh"><b>${f[0]}</b></div><div class="wm"><span>${M(f[1])}</span></div><div class="wm"><span>使いどころ：${M(f[2])}</span></div>`}));
