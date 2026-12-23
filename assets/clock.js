(function(){
  "use strict";
  const $=OA_el, host=$("timers");
  const objectives=OA.field.filter(p=>p.k==="Bosses").flatMap(p=>p.entities).sort((a,b)=>a.first-b.first);
  const icons={"Kraken":"kraken","Serpent Priestess":"serpent","Sougenbi":"serpent","Nen":"nen"};
  const events=[[30,"Первые лагеря"],[60,"Golden Daruma"],[120,"Red Daruma"],[240,"Kraken и Sougenbi"],[590,"Уход Sougenbi"],[600,"Serpent Priestess"],[1070,"Уход Kraken"],[1080,"Nen"]];
  let elapsed=0,running=false,anchor=0,start=0,kills={};
  host.innerHTML=`<div class="page-heading"><h2 class="title">Часы матча</h2><span id="upcoming"></span></div>
    <div class="time-controls"><b id="clock">00:00</b><button class="btn" id="btnStart">Начать</button><button class="btn ghost" id="btnReset">Сбросить</button>
    <select aria-label="Скорость времени" id="speed">${[1,4,20,60].map(s=>`<option value="${s}">×${s}</option>`).join("")}</select><input id="seek" type="range" min="0" max="1800" value="0" step="1" aria-label="Время матча в секундах"></div>
    <div class="time-steps">${events.map(([n,s])=>`<button data-seek="${n}"><b>${OA_fmt(n)}</b>${s}</button>`).join("")}</div>
    <div class="time-boss">${objectives.map((e,i)=>`<article><div><img src="${OA_MOB_ICONS[icons[e.name]]}" alt=""><div><b>${e.name}</b><span id="status${i}"></span></div></div><button class="btn small ghost" data-kill="${i}" disabled>Отметить убийство</button></article>`).join("")}</div>
    <p class="note">Выбери событие, чтобы перейти к нему. Перемотка назад отменяет более поздние убийства. Время указано для стандартной карты 5 на 5.</p>`;
  function draw(){
    const now=Math.floor(elapsed);
    $("clock").textContent=OA_fmt(now);
    $("seek").max=Math.max(1800,now);
    $("seek").value=now;
    const next=events.find(e=>e[0]>now);
    $("upcoming").textContent=next?`${next[1]} через ${OA_fmt(next[0]-now)}`:"Поздняя игра";
    host.querySelectorAll("[data-seek]").forEach(b=>b.classList.toggle("past",now>=+b.dataset.seek));
    objectives.forEach((e,i)=>{
      const status=$("status"+i),button=host.querySelector(`[data-kill="${i}"]`);
      const last=(kills[i]||[]).at(-1);
      const ready=last==null?e.first:last+e.respawn;
      const expired=now>=e.end;
      const available=now>=ready&&!expired;
      status.textContent=expired?"Ушёл с карты":ready>=e.end?"Больше не появится":available?"На карте":(last==null?"Через ":"Возврат через ")+OA_fmt(ready-now);
      status.className=available?"ready":"";
      button.disabled=!available;
      button.textContent=available?"Отметить убийство":`Респаун ${OA_fmt(e.respawn)}`;
    });
  }
  function rebase(){anchor=performance.now();start=elapsed;}
  function jump(n){
    for(const k in kills)kills[k]=kills[k].filter(t=>t<=n);
    elapsed=n;rebase();draw();
  }
  function tick(){
    if(!running)return;
    const prev=Math.floor(elapsed);
    elapsed=start+(performance.now()-anchor)/1000*Number($("speed").value);
    if(Math.floor(elapsed)!==prev)draw();
  }
  $("btnStart").onclick=()=>{
    tick();running=!running;rebase();$("btnStart").textContent=running?"Пауза":"Продолжить";
  };
  $("speed").onchange=rebase;
  $("btnReset").onclick=()=>{running=false;kills={};jump(0);$("btnStart").textContent="Начать";};
  $("seek").oninput=e=>jump(+e.target.value);
  host.onclick=e=>{
    const b=e.target.closest("button");if(!b||b.disabled)return;
    if(b.dataset.seek)jump(+b.dataset.seek);
    if(b.dataset.kill){
      const k=b.dataset.kill;
      (kills[k]||=[]).push(Math.floor(elapsed));
      draw();
    }
  };
  setInterval(tick,120);
  draw();
})();
