(()=>{
const CATS={"支出":["飲食","交通","寵物","日用","娛樂","居住","孝親","貸款","其他"],"收入":["薪資","其他"]};
const custom=io=>all("cat").filter(x=>x.io===io&&!CATS[io].includes(x.n)).sort((a,b)=>a.o-b.o);
const cats=io=>[...CATS[io].slice(0,-1),...custom(io).map(x=>x.n),"其他"];
const style=document.createElement("style");
style.textContent=`#bills .card{display:flex;align-items:center;gap:8px}#bills .nm{flex:1;text-align:left;border:0;background:none;padding:0}#bills .nm b,#bills .nm small{display:block;white-space:nowrap}#bills .amt{font-size:18px;white-space:nowrap}#bills .card>button:last-child{padding:4px 8px;font-size:14px;white-space:nowrap}#bills .det{margin-top:8px;border-top:1px solid var(--line)}#cats .cdet{margin:0 0 8px;padding-left:12px;border-left:3px solid var(--gold)}#subbox .it{align-items:center}#subbox .it span:first-child{flex:1}#subbox .it button{padding:4px 10px;margin-left:4px}#subbox .it button:disabled{opacity:.3}`;
document.head.append(style);
const fill=(sel,list,keep)=>{sel.replaceChildren(...list.map(([v,t])=>new Option(t,v)));if(list.some(x=>x[0]===keep))sel.value=keep};
const subs=(io,c)=>all("sub").filter(x=>x.io===io&&x.c===c).sort((a,b)=>a.o-b.o);
const box=document.createElement("div");box.className="box";box.id="subbox";
box.innerHTML='<h3>分類管理</h3><div class="row"><select id="xk" aria-label="收支"><option>支出</option><option>收入</option></select><select id="xc" aria-label="大項"></select></div><div class="row"><input id="xm" placeholder="新大項名稱，例如醫療"><button class="go" id="xmadd">新增大項</button></div><div class="row" id="xdel"></div><div id="xl"></div><div class="row"><input id="xn" placeholder="新細項名稱，例如早餐"><button class="go" id="xadd">新增細項</button></div>';
$("madd").closest(".box").after(box);
function entry(){fill($("mc"),cats($("mk").value).map(c=>[c,c]),$("mc").value);
 fill($("rc"),cats("支出").map(c=>[c,c]),$("rc").value||"居住");
 fill($("ms"),[["","（不分細項）"],...subs($("mk").value,$("mc").value).map(x=>[x.n,x.n])],$("ms").value)}
async function swap(list,i,j){const a=[...list];[a[i],a[j]]=[a[j],a[i]];for(let n=0;n<a.length;n++){const{id,...v}=a[n];if(v.o!==n)await save(id,{...v,o:n})}}
function manage(){fill($("xc"),cats($("xk").value).map(c=>[c,c]),$("xc").value);
 const mine=custom($("xk").value).find(x=>x.n===$("xc").value);$("xdel").hidden=!mine;
 if(mine){const b=delBtn(mine.id);b.textContent="刪除大項「"+mine.n+"」";b.onclick=()=>{if(b.dataset.sure)save(mine.id,null);else{b.dataset.sure=1;b.textContent="確定刪除"}};$("xdel").replaceChildren(b)}
 const list=subs($("xk").value,$("xc").value);
 $("xl").replaceChildren(...(list.length?list.map((x,i)=>{const row=el("div","","it");row.append(el("span",x.n));
  const up=el("button","↑"),down=el("button","↓");up.setAttribute("aria-label",x.n+" 上移");down.setAttribute("aria-label",x.n+" 下移");
  up.disabled=i===0;down.disabled=i===list.length-1;up.onclick=()=>swap(list,i,i-1);down.onclick=()=>swap(list,i,i+1);
  row.append(up,down,delBtn(x.id));return row}):[el("p","這個大項還沒有細項。")]))}
const draw=()=>{entry();manage()};
const md=d=>+d.slice(5,7)+"/"+ +d.slice(8);
// 週末與國定假日順延（依行政院辦公日曆表；2028 年起只判斷週末）
const HOL=new Set("2026-10-26 2026-12-25 2027-01-01 2027-02-04 2027-02-05 2027-02-08 2027-02-09 2027-02-10 2027-03-01 2027-04-05 2027-04-06 2027-04-30 2027-06-09 2027-09-15 2027-09-28 2027-10-11 2027-10-25 2027-12-24 2027-12-31".split(" "));
const workday=d=>{while([0,6].includes(new Date(d+"T12:00").getDay())||HOL.has(d))d=nextDay(d);return d};
window.workday=workday;
// 上期已刷：記在卡片上，只算進指定的那一期
const bill0=bill;bill=function(c,k){const b=bill0(c,k);if(c.prev&&c.prevEnd===b.end){b.total+=c.prev;b.rows=[{d:b.end,n:"上期已刷（補登）",a:c.prev},...b.rows]}return b};
const pin=document.createElement("input");pin.id="cprev";pin.type="number";pin.inputMode="decimal";pin.min="0";pin.placeholder="上期已刷金額（選填）";$("cadd").before(pin);
$("cadd").onclick=async()=>{const name=$("cn").value.trim(),close=+$("cc").value,pay=+$("cp").value,prev=+pin.value||0,ok=n=>Number.isInteger(n)&&n>=1&&n<=31;
 if(!name||!ok(close)||!ok(pay))return $("cn").focus();const card={k:"c",name,close,pay};
 if(prev>0){card.prev=prev;card.prevEnd=bill0({id:"",close,pay},ymd(now.getFullYear(),now.getMonth(),close)<today?0:-1).end}
 if(await save("c-"+uid(),card))$("cn").value=$("cc").value=$("cp").value=pin.value=""};
bills=function(){const out=[];for(const c of all("c")){
 const last=ymd(now.getFullYear(),now.getMonth(),c.close)<today?0:-1,nx=bill(c,last+1);
 for(let k=last-2;k<=last;k++){const b=bill(c,k),key="p-"+c.id+"-"+b.end,paid=!!items[key];if(k<last&&(paid||!b.total))continue;
  const due=workday(b.pay),d=el("div","","box"),top=el("div","","card");
  const name=el("button","","nm");name.setAttribute("aria-expanded","false");name.append(el("b",c.name+" ▾"),el("small","（"+md(due)+"前繳納）",!paid&&-days(due)<=3?"warn":""));
  const btn=el("button",paid?"取消已繳清":"標示已繳清");btn.onclick=()=>save(key,paid?null:{k:"p"});
  top.append(name,el("span",money(b.total),"amt"),btn);
  const det=el("div","","det");det.hidden=true;det.append(...(b.rows.length?b.rows.map(x=>line(`${md(x.d)} ${x.n||x.c}`,money(x.a))):[el("p","這期沒有消費紀錄")]));
  if(k===last){det.append(line("下期累積",money(nx.total)));
   const fix=el("div","","row"),inp=el("input",""),ok=el("button","儲存上期金額");inp.type="number";inp.inputMode="decimal";inp.min="0";inp.placeholder="上期已刷金額";inp.setAttribute("aria-label",c.name+" 上期已刷金額");if(c.prevEnd===b.end)inp.value=c.prev;
   ok.onclick=()=>{const v=+inp.value;if(inp.value===""||!(v>=0))return inp.focus();const{id,...card}=c;save(id,{...card,prev:v,prevEnd:b.end})};fix.append(inp,ok);det.append(fix);const del=el("button","移除卡片");del.onclick=()=>{if(del.textContent==="移除卡片")del.textContent="確定移除";else save(c.id,null)};det.append(del)}
  name.onclick=()=>{det.hidden=!det.hidden;name.setAttribute("aria-expanded",!det.hidden)};
  d.append(top,det);out.push(d)}}
 $("bills").replaceChildren(...(out.length?out:[el("p","到「設定」新增一張卡，記帳時選它付款，帳單就會自動統整。")]))};
// 修改已記的帳：帶回「記一筆」表單，存回同一筆
let editing=null;
const add=$("madd").onclick,label=$("madd").textContent,title=$("madd").closest(".box").querySelector("h3");
const cancel=el("button","取消修改");cancel.hidden=true;$("madd").after(cancel);
const done=()=>{editing=null;$("madd").textContent=label;title.textContent="記一筆";cancel.hidden=true;$("ma").value=$("mn").value="";$("md").value=today};
cancel.onclick=done;
const pick=(id,v)=>{const s=$(id);if(![...s.options].some(o=>o.value===v))s.add(new Option(v,v));s.value=v};
function edit(id){const x=items[id];if(!x)return;editing=id;const c=x.c==="餐飲"?"飲食":x.c;
 $("md").value=x.d;$("mk").value=x.io;entry();pick("mc",c);entry();pick("ms",x.s||"");$("mp").value=x.p||"";$("ma").value=x.a;$("mn").value=x.n||"";
 $("madd").textContent="儲存修改";title.textContent="修改這筆";cancel.hidden=false;title.scrollIntoView({behavior:"smooth",block:"start"})}
$("madd").onclick=async()=>{if(!editing)return add();const a=+$("ma").value,d=$("md").value,id=editing;if(!(a>0)||!d)return $("ma").focus();
 if(!items[id])return done();const io=$("mk").value;
 if(await save(id,{k:"m",d,a,io,c:$("mc").value,s:$("ms").value,n:$("mn").value,p:io==="支出"?$("mp").value:""})){done();$("mon").value=d.slice(0,7);render()}};
const row0=line;line=function(text,right,id){const d=row0(text,right,id);if(id&&items[id]?.k==="m"){const b=el("button","修改");b.onclick=()=>edit(id);d.lastChild.lastChild.before(b," ")}return d};
// 支出分類：點一下展開該分類的本月明細
const opened=new Set();
function drill(){for(const box of $("cats").children){const head=box.querySelector(".it");if(!head)continue;
 const c=head.firstChild.textContent,det=el("div","","cdet");
 const rows=month($("mon").value).filter(x=>x.io==="支出"&&x.c===c).sort((a,b)=>b.d.localeCompare(a.d));
 det.append(...rows.map(x=>line([md(x.d),x.s,x.n,x.p?items[x.p]?.name||"已移除的卡":"",x.fx?"固定":""].filter(Boolean).join(" "),money(x.a),x.id)));
 const label=head.firstChild,show=()=>{det.hidden=!opened.has(c);label.textContent=c+(det.hidden?" ▸":" ▾");head.setAttribute("aria-expanded",!det.hidden)};
 head.style.cursor="pointer";head.setAttribute("role","button");head.tabIndex=0;
 head.onclick=()=>{opened.has(c)?opened.delete(c):opened.add(c);show()};head.onkeydown=e=>{if(e.key==="Enter")head.click()};
 box.append(det);show()}}
// 支出分類：清單／圓餅圖切換
const COL=["#2a78d6","#e8773d","#2f9e6b","#d9534f","#8a63c9","#e0a81c","#d6589a","#3aa9b5","#8b6b4a","#7a8794"];
let pieOn=false;try{pieOn=localStorage.getItem("temple-pie")==="1"}catch(e){}
const sw=el("div","","row"),pbox=el("div","","");
const tabs=[["清單",false],["圓餅圖",true]].map(([n,v])=>{const b=el("button",n);b.onclick=()=>{pieOn=v;try{localStorage.setItem("temple-pie",v?"1":"0")}catch(e){}pie()};sw.append(b);return[b,v]});
$("cats").before(sw,pbox);
function pie(){
 for(const[b,v]of tabs){const on=v===pieOn;b.setAttribute("aria-pressed",on);b.style.background=on?"#1f4c9a":"";b.style.color=on?"#fff":""}
 const g={};month($("mon").value).filter(x=>x.io==="支出").forEach(x=>g[x.c]=(g[x.c]||0)+x.a);
 const list=Object.entries(g).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]),sum=list.reduce((s,e)=>s+e[1],0);
 $("cats").hidden=pieOn;pbox.hidden=!pieOn;pbox.replaceChildren();
 if(!pieOn)return;
 if(!sum){pbox.append(el("p","有支出後會顯示各分類占比。"));return}
 const NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");
 svg.setAttribute("viewBox","0 0 200 200");svg.setAttribute("role","img");svg.setAttribute("aria-label","支出分類圓餅圖");
 svg.style.cssText="display:block;width:220px;height:220px;margin:8px auto;background:none;border:0";
 let a=-Math.PI/2;const pt=(r,t)=>(100+r*Math.cos(t)).toFixed(2)+" "+(100+r*Math.sin(t)).toFixed(2);
 list.forEach(([c,v],i)=>{const d=v/sum*Math.PI*2,p=document.createElementNS(NS,list.length===1?"circle":"path");
  if(list.length===1){p.setAttribute("cx",100);p.setAttribute("cy",100);p.setAttribute("r",96)}
  else p.setAttribute("d",`M100 100L${pt(96,a)}A96 96 0 ${d>Math.PI?1:0} 1 ${pt(96,a+d)}Z`);
  p.style.cssText=`fill:${COL[i%COL.length]};stroke:#fff;stroke-width:2`;svg.append(p);
  if(v/sum>=.07){const t=document.createElementNS(NS,"text"),m=list.length===1?0:62;t.setAttribute("x",100+m*Math.cos(a+d/2));t.setAttribute("y",100+m*Math.sin(a+d/2)+5);t.setAttribute("text-anchor","middle");t.style.cssText="fill:#fff;font-size:13px;font-weight:700;stroke:none";t.textContent=Math.round(v/sum*100)+"%";svg.append(t)}
  a+=d});
 pbox.append(svg,...list.map(([c,v],i)=>{const row=el("div","","it"),l=el("span",""),s=el("i","");s.style.cssText=`display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:8px;background:${COL[i%COL.length]}`;l.append(s,c);row.append(l,el("span",money(v)+"・"+Math.round(v/sum*100)+"%"));return row}),line("合計",money(sum)))}
const base=money_page;money_page=function(){base();draw();drill();pie()};
$("mk").onchange=$("mc").onchange=entry;$("xk").onchange=$("xc").onchange=manage;
$("xmadd").onclick=async()=>{const n=$("xm").value.trim(),io=$("xk").value,list=custom(io);
 if(!n||cats(io).includes(n))return $("xm").focus();
 if(await save("g-"+uid(),{k:"cat",io,n,o:list.length?list.at(-1).o+1:0})){$("xm").value="";$("xc").value=n;manage()}};
$("xadd").onclick=async()=>{const n=$("xn").value.trim(),io=$("xk").value,c=$("xc").value,list=subs(io,c);
 if(!n||list.some(x=>x.n===n))return $("xn").focus();
 if(await save("x-"+uid(),{k:"sub",io,c,n,o:list.length?list.at(-1).o+1:0}))$("xn").value=""};
money_page();
})();
