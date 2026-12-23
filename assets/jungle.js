(function(){
  "use strict";
  const $=OA_el,pts=OA.field;
  const camps=pts.filter(p=>p.k==="Jungle");
  const names=[...new Set(camps.map(p=>p.n))];
  const bosses=pts.filter(p=>p.k==="Bosses").flatMap(p=>p.entities.map((e,j)=>({e,j,p}))).sort((a,b)=>a.e.first-b.e.first);
  $("bosses").innerHTML=bosses.map(({e,p,j})=>{
    const pit=OA_GALLERY[p.n.includes("Kraken")?4:3].s;
    return `<article class="boss" id="${e.name}"><div class="boss-image boss-pit" style="background-image:linear-gradient(#0b152542,#071529bc),url('${pit}')"><img src="${OA.mobImage(p,e)}" alt=""><span>${OA_fmt(e.first)}</span></div>
      <div class="boss-copy"><h2>${e.name}</h2><p>Возврат через ${OA_fmt(e.respawn)}${e.end?`<br>Уходит в ${OA_fmt(e.end)}`:""}</p>
      <details><summary>Эффекты и параметры</summary>${OA.entityFacts(e)}</details><a href="map.html?point=${pts.indexOf(p)}${j?"#late":""}">Показать на карте ↗</a></div></article>`;
  }).join("");
  function show(n){
    const choices=camps.filter(p=>p.n===n);
    const variants=choices.filter((p,i)=>choices.findIndex(x=>x.entities[0].first===p.entities[0].first)===i);
    $("camps").innerHTML=names.map((name,i)=>{
      const p=camps.find(x=>x.n===name);
      return `<button aria-pressed="${name===n}" data-camp="${i}"><img src="${OA.mobImage(p)}" alt="">${name}</button>`;
    }).join("");
    $("campInfo").innerHTML=`<h3>${n}</h3>`+variants.map(p=>{
      const e=p.entities[0];
      return `${OA.entityFacts(e)}<div class="camp-links">${choices.filter(x=>x.entities[0].first===e.first).map((x,i)=>`<a class="btn ghost small" href="map.html?point=${pts.indexOf(x)}">${x.side?OA.sideName(x):"Точка "+(i+1)} ↗</a>`).join("")}</div>`;
    }).join("");
  }
  $("camps").onclick=e=>{
    const b=e.target.closest("[data-camp]");if(!b)return;
    const name=names[+b.dataset.camp];
    show(name);
    history.replaceState(null,"","#"+encodeURIComponent(name));
    if(innerWidth<780)$("campInfo").scrollIntoView({block:"nearest"});
  };
  const entry=names.find(n=>location.hash==="#"+encodeURIComponent(n));
  show(entry||names[0]);
  if(entry)$("campInfo").scrollIntoView({block:"center"});
  const tasks=["Видны подходы к яме","Союзники успевают с линий","Subdue готов к добиванию","Команде хватает здоровья и маны","Выбрана линия для атаки после босса"];
  const key="oa_jungle_checklist_v1";
  let saved=[];
  try{const items=JSON.parse(localStorage.getItem(key));if(Array.isArray(items))saved=items;}catch{}
  $("checklist").innerHTML=tasks.map((v,i)=>`<label class="drill"><input class="chk" type="checkbox" ${saved[i]?"checked":""}>${v}</label>`).join("");
  const boxes=[...document.querySelectorAll(".chk")];
  function update(){
    const flags=boxes.map(b=>b.checked);
    $("chkStatus").textContent=`Готово ${flags.filter(Boolean).length} из ${tasks.length}`;
    try{localStorage.setItem(key,JSON.stringify(flags));}catch{}
  }
  $("checklist").onchange=update;
  $("clearChecks").onclick=()=>{boxes.forEach(b=>b.checked=false);update();};
  update();
})();
