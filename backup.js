(()=>{
const KEY="temple-share",isGame=k=>["dog-","carjam-v2","td_","td-","idleRogue","wool.","twrich_","nonogram:","dawn-tactics"].some(p=>k.startsWith(p));
const box=el("div","","box");box.innerHTML='<h3>資料備份</h3><p><small>資料只存在這台手機的瀏覽器，建議每月匯出一次。</small></p><div class="row"><button class="go" id="bk-out">匯出備份</button><button id="bk-in">匯入備份</button></div><input type="file" id="bk-file" accept=".json,application/json" hidden><p id="bk-msg"></p>';
$("m").append(box);
$("bk-out").onclick=()=>{const games={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(isGame(k))games[k]=localStorage.getItem(k)}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({items,games})],{type:"application/json"}));a.download="backup-"+today+".json";a.click();$("bk-msg").textContent="備份檔已下載"};
$("bk-in").onclick=()=>$("bk-file").click();
$("bk-file").onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!d.items)throw 0;
 localStorage.setItem(KEY,JSON.stringify({...items,...d.items}));for(const k in d.games||{})if(isGame(k))localStorage.setItem(k,d.games[k]);location.reload()}
 catch(x){$("bk-msg").textContent="這個檔案無法匯入"}e.target.value=""};
})();
