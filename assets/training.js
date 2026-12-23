(function(){
  "use strict";
  const $=OA_el, key="heian_practice_v1",pts=OA.field;
  const modules={
    hero:["Узнай шикигами","Портреты и классы","01"],
    time:["Тайминги","Появление и возврат","02"],
    map:["Ориентация","Найди цель на карте","03"],
    route:["Путь лесника","Зачистка по шагам","04"],
    last:["Добивание","Момент для Subdue","05"]
  };
  const labels={Samurai:"Самурай",Mage:"Маг",Ninja:"Ниндзя",Marksman:"Стрелок",Tank:"Танк",Support:"Поддержка"};
  let mode=new URLSearchParams(location.search).get("mode");
  if(!Object.hasOwn(modules,mode))mode="hero";
  let questions,step,correct,locked,side=1,routeIndex=0,frame,records=[],mistakes=[];
  const bosses=pts.filter(p=>p.k==="Bosses").flatMap(p=>p.entities);
  const camps=pts.filter(p=>p.k==="Jungle"&&p.side===1);
  const targets=side=>pts.filter(p=>p.k==="Bosses"||p.k==="Jungle"&&p.side===side);
  function shuffle(arr){
    const a=arr.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function options(answer,pool){return shuffle([answer,...shuffle([...new Set(pool)].filter(x=>x!==answer)).slice(0,3)]);}
  function make(){
    if(mode==="hero")return shuffle(OA.SHIKIGAMI).slice(0,8).map(h=>({
      title:"Кто на портрете?",art:OA_PORTRAITS[h.name],value:h.name,
      choices:options(h.name,OA.SHIKIGAMI.map(v=>v.name)),note:h.roles.map(k=>labels[k]).join(" / ")+" · "+h.lanes.map(k=>OA.LANE_RU[k]).join(", "),href:"shikigami.html?hero="+encodeURIComponent(h.name)
    }));
    if(mode==="time"){
      const pool=[...bosses,...camps.slice(0,2).map(p=>p.entities[0]),pts.find(p=>p.n==="Red Daruma").entities[0],pts.find(p=>p.n==="Golden Daruma").entities[0]];
      const times=pool.flatMap(e=>[e.first,e.respawn,e.end]).filter(Boolean).map(OA_fmt);
      return shuffle(pool.flatMap(e=>["first","respawn","end"].filter(k=>e[k]).map(k=>{
        const title={first:`Когда впервые появляется ${e.name}?`,respawn:`Через сколько после убийства возвращается ${e.name}?`,end:`Когда ${e.name} уходит с карты?`}[k];
        const p=pts.find(p=>p.entities.includes(e));
        return {title,value:OA_fmt(e[k]),choices:options(OA_fmt(e[k]),times),icon:OA.mobImage(p,e),
          note:`${e.name} · появление ${OA_fmt(e.first)}, возврат через ${OA_fmt(e.respawn)}${e.end?", уход в "+OA_fmt(e.end):""}`,href:`map.html?point=${pts.indexOf(p)}${p.entities[1]===e?"#late":""}`};
      }))).slice(0,8);
    }
    if(mode==="last")return Array.from({length:5},()=>({title:"Добей цель при 800 HP или меньше",rate:720+Math.round(Math.random()*730)}));
    const route=mode==="route",path=route?OA.routePoints(OA.routes[routeIndex],side):shuffle(targets(side));
    return path.map(p=>({title:"Найди "+p.entities[0].name,target:p,value:p.entities[0].name,note:`${OA.sideName(p)} · появление ${OA_fmt(p.entities[0].first)}`,href:`map.html?point=${pts.indexOf(p)}`}));
  }
  function day(date){return [date.getFullYear(),date.getMonth()+1,date.getDate()].join("-");}
  function updateWeek(){
    const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d;});
    const week=records.filter(r=>days.some(d=>day(d)===r.day));
    const sum=k=>week.reduce((s,r)=>s+r[k],0);
    $("totals").textContent=`Серий ${week.length} · Верно ${sum("hits")} из ${sum("total")}`;
    $("days").innerHTML=days.map(d=>`<span class="${week.some(r=>r.day===day(d))?"done":""}">${d.toLocaleDateString("ru-RU",{weekday:"short"})}</span>`).join("");
  }
  try{
    const rows=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(rows))records=rows.filter(r=>r&&Number.isInteger(r.hits)&&Number.isInteger(r.total));
  }catch{}
  function start(retry){
    cancelAnimationFrame(frame);
    questions=retry||make();step=0;correct=0;mistakes=[];
    $("modules").innerHTML=Object.entries(modules).map(([v,[label,note,num]])=>`<button data-mode="${v}" aria-pressed="${v===mode}"><span>${num}</span><div><b>${label}</b><small>${note}</small></div></button>`).join("");
    render();
  }
  function board(q){
    const route=mode==="route",passed=route?questions.slice(0,step).map(x=>x.target):[];
    const path=passed.map(p=>`${p.u*10},${p.v*10}`).join(" ");
    return `<div class="settings"><select id="side" aria-label="Сторона"><option value="1">Синяя сторона</option><option value="2">Красная сторона</option></select>
      ${route?'<select id="route" aria-label="Цель маршрута"><option value="0">К Kraken</option><option value="1">К Sougenbi</option></select>':""}</div>
      <h2>${q.title}</h2><div class="practice-map"><img alt="Карта" src="${OA_REAL_MAP}">
      <svg viewBox="0 0 1000 1000"><polyline points="${path}" stroke="#f5ce85" stroke-width="8" fill="none"/></svg>
      ${targets(side).map((p,i)=>`<button aria-label="Точка ${i+1}" class="${passed.includes(p)?"passed":""}" data-answer="${pts.indexOf(p)}" style="left:${p.u}%;top:${p.v}%">${passed.includes(p)?"✓":i+1}</button>`).join("")}</div>`;
  }
  function render(){
    locked=false;
    const q=questions[step];
    $("next").disabled=true;
    $("next").textContent=step===questions.length-1?"Результат":"Дальше";
    $("feedback").innerHTML="";
    $("round").innerHTML=`<span>${step+1} из ${questions.length}</span><progress max="${questions.length}" value="${step}"></progress><span>Верно ${correct}</span>`;
    if(q.target){
      $("task").innerHTML=board(q);
      $("side").value=side;
      $("side").onchange=e=>{side=+e.target.value;start();};
      if($("route")){$("route").value=routeIndex;$("route").onchange=e=>{routeIndex=+e.target.value;start();};}
    }else if(q.rate){
      $("task").innerHTML=`<div class="reaction"><h2>${q.title}</h2><p>Учебная шкала. Урон Subdue задан для упражнения. Скорость потери здоровья меняется в каждом раунде.</p><strong id="hp">4 000 HP</strong><div class="health"><div id="healthBar"></div></div><button class="btn" id="hit">Запустить</button></div>`;
      $("hit").onclick=()=>runHit(q);
    }else{
      $("task").innerHTML=`${q.art?`<div class="guess"><img src="${q.art}" alt="Угадай героя"></div>`:`<img class="quiz-mob" src="${q.icon}" alt="">`}<h2>${q.title}</h2><div class="answers">${q.choices.map((v,i)=>`<button data-answer="${i}">${OA_esc(v)}</button>`).join("")}</div>`;
    }
  }
  function runHit(q){
    const begin=performance.now(),button=$("hit");
    button.textContent="Subdue";
    function tick(hit){
      const hp=Math.max(0,Math.ceil(4000-(performance.now()-begin)/1000*q.rate));
      $("hp").textContent=hp+" HP";$("healthBar").style.width=hp/40+"%";
      $("healthBar").classList.toggle("window-open",hp<=800);
      if(hit||!hp){
        button.disabled=true;
        finish(hp>0&&hp<=800,hp?`Удар при ${hp} HP.`:"Цель уже погибла.");
      }else frame=requestAnimationFrame(()=>tick(false));
    }
    button.onclick=()=>{cancelAnimationFrame(frame);tick(true);};
    tick(false);
  }
  function finish(ok,message){
    if(locked)return;
    locked=true;
    const q=questions[step];
    if(ok)correct++;else mistakes.push(q);
    $("round").lastElementChild.textContent="Верно "+correct;
    $("round").querySelector("progress").value=step+1;
    $("feedback").innerHTML=`<b class="${ok?"yes":"no"}">${ok?"Верно!":"Мимо."}</b> ${OA_esc(message)}${q.href?` <a href="${q.href}" target="_blank" rel="noopener">Подробнее ↗</a>`:""}`;
    $("next").disabled=false;
  }
  $("task").onclick=e=>{
    const button=e.target.closest("[data-answer]");if(!button||locked)return;
    const q=questions[step],value=q.target?pts.indexOf(q.target):q.choices.indexOf(q.value);
    const ok=+button.dataset.answer===value;
    $("task").querySelectorAll("[data-answer]").forEach(b=>{b.disabled=true;if(+b.dataset.answer===value)b.classList.add("yes");});
    if(!ok)button.classList.add("no");
    finish(ok,`${q.value}. ${q.note}`);
  };
  function result(){
    records.push({day:day(new Date()),mode,hits:correct,total:questions.length});records=records.slice(-500);
    try{localStorage.setItem(key,JSON.stringify(records));}catch{$("storage").textContent="Хранилище недоступно. Результат виден до закрытия страницы.";}
    updateWeek();
    $("round").innerHTML="Серия завершена";
    $("task").innerHTML=`<div class="result"><strong>${correct} / ${questions.length}</strong><h2>${modules[mode][0]}</h2>${mistakes.length?`<p>Стоит повторить</p>${[...new Set(mistakes.map(q=>q.rate?"Добивание при 1–800 HP":q.target?q.value:q.art?q.value:q.title+" "+q.value))].map(s=>`<div>${OA_esc(s)}</div>`).join("")}`:"<p>Все ответы верны</p>"}</div>`;
    $("feedback").innerHTML="";
    $("next").textContent=mistakes.length?"Повторить ошибки":"Новая серия";
  }
  $("next").onclick=()=>{
    if(step===questions.length){start(mistakes.length?mistakes:null);return;}
    step++;if(step===questions.length)result();else render();
  };
  $("restart").onclick=()=>start();
  $("modules").onclick=e=>{
    const b=e.target.closest("[data-mode]");if(!b)return;
    mode=b.dataset.mode;start();
    if(innerWidth<760)$("exercise").scrollIntoView({block:"start"});
  };
  updateWeek();start();
})();
