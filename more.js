(()=>{
const LIST=[["上班偷打怪","g-tower.html"],["小小魔劍士","g-swordsman.html"],["毛線織圖","g-wool.html"],["台灣大富翁","g-monopoly.html"],["數織","g-nonogram.html"],["曙光戰棋","g-tactics.html"]];
const fr=$("gf"),bar=$("gb");
for(const [name,file] of LIST){const b=el("button",name);b.onclick=()=>{fr.removeAttribute("srcdoc");fr.hidden=false;fr.src=file;for(const x of bar.children)x.setAttribute("aria-pressed",x===b)};bar.append(b)}
// 原本兩款是內嵌內容，切換時把外部檔案清掉；離開遊戲頁也停止執行
for(const b of [...bar.children].slice(0,-LIST.length))b.addEventListener("click",()=>fr.removeAttribute("src"));
new MutationObserver(()=>{if(fr.hidden&&fr.hasAttribute("src"))fr.removeAttribute("src")}).observe(fr,{attributes:true,attributeFilter:["hidden"]});
})();
