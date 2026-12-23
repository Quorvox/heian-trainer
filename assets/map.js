(function(){
  "use strict";
  const $=OA_el, svg=$("mapSvg"), pts=OA.field;
  const types={All:"Обзор",Bosses:"Боссы",Jungle:"Лес",Turrets:"Башни",Bases:"Базы",Minions:"Миньоны"};
  let filter="All",selected=+new URLSearchParams(location.search).get("point"),route=[];
  if(!pts[selected]||!new URLSearchParams(location.search).has("point"))selected=pts.findIndex(p=>p.n.includes("Kraken"));
  if(pts[selected].k==="Minions")filter="Minions";
  let view={x:0,y:0,w:1000},drag=null,moved=false;
  const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
  function apply(){
    view.x=limit(view.x,0,1000-view.w);view.y=limit(view.y,0,1000-view.w);
    svg.setAttribute("viewBox",`${view.x} ${view.y} ${view.w} ${view.w}`);
    $("fit").textContent=view.w===1000?"1×":"Сброс";
    $("minus").disabled=view.w===1000;
    $("plus").disabled=view.w===200;
    svg.style.touchAction=view.w===1000?"pan-y":"none";
  }
  function zoom(factor,rx=.5,ry=.5){
    const w=limit(view.w*factor,200,1000);
    view.x+=(view.w-w)*rx;view.y+=(view.w-w)*ry;view.w=w;apply();
  }
  function center(p){
    view.x=p.u*10-view.w/2;view.y=p.v*10-view.w/2;apply();
  }
  $("plus").onclick=()=>zoom(.68);
  $("minus").onclick=()=>zoom(1/.68);
  $("fit").onclick=()=>zoom(5);
  svg.onwheel=e=>{
    if(!e.ctrlKey&&view.w===1000&&e.deltaY>0)return;
    e.preventDefault();
    const r=svg.getBoundingClientRect();
    zoom(e.deltaY<0?.85:1/.85,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  };
  svg.onpointerdown=e=>{
    moved=false;
    if(view.w===1000)return;
    drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};
  };
  svg.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<5&&!moved)return;
    moved=true;svg.setPointerCapture(e.pointerId);
    view.x=drag.vx-dx*view.w/svg.clientWidth;view.y=drag.vy-dy*view.w/svg.clientWidth;apply();
  };
  svg.onpointerup=svg.onpointercancel=svg.onpointerleave=()=>{drag=null;};
  svg.innerHTML=`<image href="${OA_REAL_MAP}" width="1000" height="1000"/><g id="paths"></g><g id="pins"></g>`;
  const idx=p=>pts.indexOf(p);
  function available(p){return filter==="All"?p.k!=="Minions":filter===p.k;}
  function draw(){
    const coords=route.map(p=>`${p.u*10},${p.v*10}`).join(" ");
    $("paths").innerHTML=route.length?`<polyline points="${coords}" fill="none" stroke="#0a1220" stroke-width="10"/><polyline points="${coords}" fill="none" stroke="#ffe0a2" stroke-width="6" stroke-dasharray="14 5"/>`:"";
    const list=pts.filter(available).sort((a,b)=>Number(idx(a)===selected)-Number(idx(b)===selected));
    $("pins").innerHTML=list.map(p=>{
      const i=idx(p),sel=i===selected,step=route.indexOf(p);
      const boss=p.k==="Bosses",structure=["Turrets","Bases","Minions"].includes(p.k);
      const r=step>=0?27:boss?26:p.k==="Bases"?24:p.k==="Turrets"?14:p.n==="Lantern Ghost"?11:18;
      const color=sel?"#fff":step>=0||boss?"#ffd188":structure?p.side===1?"#67c2ff":"#ff777a":"#70e1c4";
      const label=step>=0?"":boss?(p.n.includes("Kraken")?"Kraken / Nen":"Sougenbi / Orochi"):sel?p.n:"";
      return `<g class="pin" transform="translate(${p.u*10} ${p.v*10})" role="button" aria-label="${p.n}, ${OA.sideName(p)}" tabindex="0" data-i="${i}">
        <title>${p.n} · ${OA.sideName(p)}</title>
        ${sel?`<circle r="${r+8}" stroke="white" fill="#ffffff38" stroke-width="3"/>`:""}
        <circle r="${r+3}" fill="#071325"/><circle r="${r}" fill="#142334" stroke="${color}" stroke-width="3"/>
        ${step>=0?`<text class="step" y="10">${step+1}</text>`:`<clipPath id="crop${i}"><circle r="${r-2}"/></clipPath><image clip-path="url(#crop${i})" href="${OA.mobImage(p)}" x="${2-r}" y="${2-r}" height="${r*2-4}" width="${r*2-4}"/>`}
        ${label?`<text y="${r+30}">${label}</text>`:""}</g>`;
    }).join("");
  }
  function list(){
    const q=$("pointQ").value.trim().toLowerCase();
    $("pointList").innerHTML=pts.filter(p=>(filter==="All"||p.k===filter)&&[p.n,types[p.k],OA.sideName(p),p.n.includes("Serpent")?"Orochi":""].join(" ").toLowerCase().includes(q)).map(p=>`<button data-i="${idx(p)}" aria-pressed="${selected===idx(p)}"><img alt="" src="${OA.mobImage(p)}"><span>${p.n}<small>${OA.sideName(p)}</small></span><small>${p.u} / ${p.v}</small></button>`).join("")||'<p class="note">Нет точек. Попробуй другую категорию.</p>';
  }
  function show(i,focus=false,entity=0){
    selected=i;
    const p=pts[i],e=p.entities[entity];
    if(!available(p))filter=p.k;
    $("layers").innerHTML=Object.entries(types).map(([v,k])=>`<button data-k="${v}" class="chip ${v===filter?"on":""}">${k}</button>`).join("");
    $("location").textContent=p.n;
    $("info").innerHTML=`<div class="point-name"><img src="${OA.mobImage(p,e)}" alt=""><div><small>${OA.sideName(p)}</small><h2>${p.k==="Bosses"?e.name:p.n}</h2></div></div>
      ${p.entities.length>1?`<div class="pit-tabs">${p.entities.map((v,j)=>`<button class="chip ${j===entity?"on":""}" data-entity="${j}">${v.name}</button>`).join("")}</div>`:""}
      ${e.team?e.team.map(m=>`<details><summary>${m.name}</summary>${OA.entityFacts(m)}</details>`).join(""):OA.entityFacts(e)}
      <div class="point-actions"><a href="${p.k==="Bosses"||p.k==="Jungle"?"jungle.html#"+encodeURIComponent(e.name):"planner.html"}">${p.k==="Bosses"||p.k==="Jungle"?"В справочник":"На доску"} ↗</a><a href="training.html?mode=map">Тренировка ↗</a></div>`;
    if(focus)center(p);
    draw();list();
  }
  $("layers").onclick=e=>{
    if(!e.target.dataset.k)return;
    filter=e.target.dataset.k;
    $("pointQ").value="";route=[];$("route").value="";$("pathSteps").innerHTML="";
    zoom(5);show(available(pts[selected])?selected:pts.findIndex(available));
  };
  $("pointQ").oninput=list;
  $("info").onclick=e=>{if(e.target.dataset.entity)show(selected,false,+e.target.dataset.entity);};
  function choose(e){
    const b=e.target.closest("[data-i]");if(!b)return;
    const onMap=svg.contains(b);
    if(onMap&&moved&&e.type!=="keydown"&&e.detail)return;
    show(+b.dataset.i,!onMap);
    if(e.type==="keydown")svg.querySelector(`[data-i="${selected}"]`).focus({preventScroll:true});
    if(innerWidth<820)(onMap?$("info"):svg).scrollIntoView({block:"nearest"});
  }
  svg.onclick=$("pointList").onclick=$("pathSteps").onclick=choose;
  svg.onkeydown=e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();choose(e);}};
  $("route").onchange=$("side").onchange=()=>{
    const r=OA.routes[+$("route").value-1];
    filter="All";route=r?OA.routePoints(r,+$("side").value):[];
    $("pathSteps").innerHTML=route.map((p,i)=>`<button class="chip" data-i="${idx(p)}">${i+1}. ${p.entities[0].name}</button>`).join("");
    zoom(5);show(r?idx(route[0]):selected);
  };
  $("gallery").innerHTML=OA_GALLERY.map((g,i)=>`<button data-photo="${i}"><img src="${g.s}" alt="" loading="lazy">${["Обзор арены","Синяя база","Красная база","Яма Orochi","Яма Kraken","Средняя линия"][i]}</button>`).join("");
  $("gallery").onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    $("photoImage").src=OA_GALLERY[b.dataset.photo].s;$("photoImage").alt=b.textContent;$("photo").showModal();
  };
  $("photo").onclick=()=>$("photo").close();
  apply();show(selected,false,pts[selected].entities[1]&&location.hash==="#late"?1:0);
})();
