(function(){
  "use strict";
  const $=OA_el, esc=OA_esc, modal=$("profile"), heroes=OA.SHIKIGAMI, stats=OA_STATS;
  const roles={Samurai:"Самурай",Mage:"Маг",Marksman:"Стрелок",Ninja:"Ниндзя",Tank:"Танк",Support:"Поддержка"};
  const lanes={Top:"Верх",Mid:"Центр",Bottom:"Низ",Jungle:"Лес",Support:"Поддержка"};
  const symbols={
    Samurai:"M4 3l4 2 12 15M20 3l-4 2L4 20m0-7 6 6m4 0 6-6",
    Mage:"m12 2 6 9-6 10-6-10zM3 7l1 9 8 5 8-5 1-9",
    Marksman:"M4 20 20 4m-6 0h6v6M4 5q15-1 15 15L4 5ZM4 15v5h5",
    Ninja:"m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3zM12 11v2",
    Tank:"M12 2 3 6v5q1 7 9 11 8-4 9-11V6ZM12 6v11",
    Support:"M12 20Q2 14 2 5l7 3 3-5 3 5 7-3q0 9-10 15ZM9 13h6m-3-3v6",
    All:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"
  };
  function icon(key){return `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[key]}"/></svg>`;}
  let role="All",level=1,compare="",current,mode="rating";
  const option=(v,l)=>`<option value="${esc(v)}">${esc(l)}</option>`;
  $("lane").innerHTML=option("","Все линии")+OA.LANES.map(l=>option(l,lanes[l])).join("");
  $("roleChips").innerHTML=["All",...OA.ROLES].map(r=>`<button data-role="${r}" title="${r}">${icon(r)}${roles[r]||"Все"}</button>`).join("");
  const names=h=>h.lanes.map(k=>lanes[k]).join(" / ");
  function render(){
    document.querySelectorAll("[data-role]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.role===role));
    const q=$("q").value.toLowerCase().trim(),sort=$("sort").value;
    const list=heroes.filter(h=>(role==="All"||h.roles.includes(role))&&(!$("lane").value||h.lanes.includes($("lane").value))&&(!$("rarity").value||h.rarity===$("rarity").value)&&[h.name,stats[h.name].jp,...h.roles,...h.roles.map(k=>roles[k])].join(" ").toLowerCase().includes(q));
    list.sort((a,b)=>{
      const x=stats[a.name], y=stats[b.name];
      return (sort==="difficulty"?x.rating[5]-y.rating[5]:y[sort]-x[sort])||a.name.localeCompare(b.name);
    });
    $("count").textContent=list.length===heroes.length?list.length:`${list.length} из ${heroes.length}`;
    $("grid").innerHTML=list.map((h,i)=>{
      const r=h.roles[0],st=stats[h.name];
      return `<button class="hero-card ${r}" data-name="${esc(h.name)}" aria-label="${esc(h.name)}, ${roles[r]}, ${names(h)}">
        <img src="${OA_PORTRAITS[h.name]}" alt="" loading="${i<12?"eager":"lazy"}">
        <small class="grade ${h.rarity}">${h.rarity}</small>
        <span class="hero-cap"><b>${esc(h.name)}</b><span>${icon(r)}${roles[r]}</span>
        <span class="hero-vals"><span>HP <strong>${st.hp1}</strong></span><span>Атака <strong>${st.atk1}</strong></span></span></span>
      </button>`;
    }).join("")||'<div class="empty">Никого не нашли. <button id="reset" class="btn small ghost">Сбросить фильтры</button></div>';
  }
  const axes=["Урон","Выживание","Контроль","Поддержка","Мобильность","Сложность"];
  const fields=[["hp","Здоровье","HP"],["atk","Атака","Атака"],["armor","Броня","Броня"],["mr","Маг. защита","Маг. защита"],["mana","Мана","Мана"],["mspeed","Скорость бега","Скорость"]];
  const value=(st,k)=>Number(k==="mspeed"?st.mspeed:st[k+level]);
  const fmt=v=>Number.isFinite(v)?String(+v.toFixed(2)):"—";
  function radar(series){
    const labels=mode==="rating"?axes:fields.map(r=>r[2]);
    const max=mode==="rating"?labels.map(()=>5):fields.map(([k])=>Math.max(1,...Object.values(stats).map(s=>value(s,k)||0)));
    const values=series.map(s=>mode==="rating"?s.rating:fields.map(([k])=>value(s,k)));
    function xy(i,r){
      const angle=Math.PI*i/3;
      return [195+Math.sin(angle)*r,153-Math.cos(angle)*r];
    }
    const poly=(r)=>labels.map((_,i)=>xy(i,typeof r==="number"?r:r[i]).join(",")).join(" ");
    return `<svg viewBox="0 0 390 306" class="radar" role="img" aria-label="${esc(labels.map((label,i)=>label+" "+values.map(v=>fmt(v[i])).join(" и ")).join(", "))}">
      <g fill="none" stroke="#435571">${[1,2,3,4,5].map(i=>`<polygon points="${poly(i*21)}"/>`).join("")}
      ${labels.map((_,i)=>{const [x,y]=xy(i,105);return `<path d="M195 153L${x} ${y}"/>`;}).join("")}</g>
      ${values.map((vals,j)=>{
        const rr=vals.map((val,i)=>105*(val||0)/max[i]);
        return `<g fill="currentColor" color="${j?"#76dccf":"#f3c883"}"><polygon points="${poly(rr)}" fill-opacity=".2" stroke="currentColor" stroke-width="2.5" ${j?'stroke-dasharray="6 3"':""}/>${rr.map((r,i)=>{const [x,y]=xy(i,r);return `<circle cx="${x}" cy="${y}" r="4"/>`;}).join("")}</g>`;
      }).join("")}
      ${labels.map((label,i)=>{
        const [x,y]=xy(i,i%3?159:132);
        return `<text x="${x}" y="${y-3}" text-anchor="middle" fill="#e1e9f4" font-size="14">${label}</text><text x="${x}" y="${y+15}" text-anchor="middle" font-weight="700" font-size="14" fill="#f3c883">${fmt(values[0][i])}${compare?`<tspan fill="#76dccf"> / ${fmt(values[1][i])}</tspan>`:""}</text>`;
      }).join("")}</svg>`;
  }
  function analyze(){
    const series=[stats[current.name]];
    if(compare) series.push(stats[compare]);
    const row=(name,vals)=>`<tr><th>${name}</th>${vals.map(v=>`<td>${v}</td>`).join("")}</tr>`;
    $("analysis").innerHTML=`<div class="analysis-title">
      <div class="segment"><button data-mode="rating" aria-pressed="${mode==="rating"}">Умения</button><button data-mode="stats" aria-pressed="${mode==="stats"}">Статы</button></div>
      <select aria-label="Сравнить с героем" id="compare">${option("","Сравнить с…")+heroes.filter(h=>h!==current).sort((a,b)=>a.name.localeCompare(b.name)).map(h=>option(h.name,h.name)).join("")}</select></div>
      <div class="legend"><b>${esc(current.name)}</b>${compare?`<b>${esc(compare)}</b>`:""}</div>
      <div class="analysis-grid"><div>${radar(series)}<p class="note center">${mode==="rating"?"Оценки NetEase от 1 до 5. Чем выше сложность, тем труднее освоить героя.":`Доля от максимума в каталоге на ${level}-м уровне.`}</p></div>
      <div class="numbers"><div class="segment">${[1,18].map(l=>`<button data-level="${l}" aria-pressed="${level===l}">${l} уровень</button>`).join("")}</div>
      <table><tbody>${fields.map(([k,name])=>row(name,series.map(s=>fmt(value(s,k))))).join("")}
      ${row("Скорость атаки",series.map(s=>level===1?s.aspeed:(s.aspeed18||"—")))}
      ${row("Прирост за ур.",series.map(s=>s.asGrowth?"+"+s.asGrowth+"%":"—"))}</tbody></table>
      <p class="note">Без предметов. Прочерк означает, что источник не указал значение.</p></div></div>`;
    $("compare").value=compare;
    $("compare").onchange=e=>{compare=e.target.value;analyze();};
  }
  function show(h){
    current=h;compare="";level=1;mode="rating";
    const n=h.name,st=stats[n];
    const slot=["Passive","Skill 1","Skill 2","Skill 3","Ultimate"];
    const skillImg=i=>`<img width="46" height="46" alt="" src="assets/skills/${h.id}-${i}.png">`;
    const skills=st.skills.map(sk=>{
      const i=slot.indexOf(sk.k.split(" · ")[0]);
      const meta=sk.meta.replace("Cooldown","Откат").replace("Mana","Мана").replace("Max level","Макс. ур.");
      return `<details class="ability"><summary>${skillImg(i)}<span><small>${["Пассивное","Умение 1","Умение 2","Умение 3","Ульта"][i]}${sk.k.includes("Evolved")?" · Усиление":""}</small><b>${esc(sk.title)}</b></span><span class="effects">${sk.fx.join(" · ")}</span></summary>
        <div>${meta?`<strong>${esc(meta)}</strong>`:""}<p lang="en">${esc(sk.t)}</p></div></details>`;
    }).join("");
    const builds=OA_BUILDS[n].map(b=>`<div class="gear"><b>${esc(b.name)}</b> · ${esc(b.total)} золота<div>${b.items.map(it=>`<span>${OA_ITEM_ICONS[it]?`<img src="${OA_ITEM_ICONS[it]}" width="36" height="36" alt="">`:""}${esc(it)}</span>`).join("")}</div></div>`).join("");
    $("modalBody").innerHTML=`<section class="bio ${h.roles[0]}"><img class="bio-art" src="${OA_PORTRAITS[n]}" alt="${esc(n)}"><div><span class="grade ${h.rarity}">${h.rarity}</span><h2 id="heroName">${esc(n)}</h2><p>${h.roles.map(k=>roles[k]).join(" / ")} · ${names(h)}</p>
      <a class="btn ghost small" href="planner.html?hero=${encodeURIComponent(n)}">На доску</a></div></section>
      <div class="sheet"><div id="analysis"></div>
      <h3>Умения</h3><div class="learn">Первые пять уровней <div>${st.order.map(i=>`<span>${skillImg(i)}${i}</span>`).join("")}</div></div>
      ${skills}<h3>Сборки</h3>${builds}
      <h3>Задачи на линии</h3>${h.lanes.map(l=>`<p><b>${lanes[l]}</b> · ${esc(OA.LANE_NOTE[l])}</p>`).join("")}
      <p class="note"><a href="https://onmyojiarena.co.in/shikigami/${st.slug}/" target="_blank" rel="noopener">Shikigami Index</a> · Подробные описания умений на английском. Значения могут меняться с патчами.</p></div>`;
    analyze();
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  $("roleChips").onclick=e=>{const b=e.target.closest("button");if(b){role=b.dataset.role;render();}};
  for(const key of ["q","lane","rarity","sort"])$(key).addEventListener("input",render);
  $("grid").onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.id==="reset"){role="All";["lane","rarity","sort","q"].forEach(k=>$(k).value="");render();return;}
    show(OA.byName(b.dataset.name));
  };
  $("modalClose").onclick=()=>modal.close();
  modal.onclick=e=>{
    if(e.target===modal)modal.close();
    if(e.target.dataset.mode){mode=e.target.dataset.mode;analyze();}
    if(e.target.dataset.level){level=+e.target.dataset.level;analyze();}
  };
  render();
  const linked=OA.byName(new URLSearchParams(location.search).get("hero"));
  if(linked)show(linked);
})();
