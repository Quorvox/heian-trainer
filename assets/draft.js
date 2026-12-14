(function(){
  "use strict";
  /* Драфт как в игре: баны по очереди (3), потом пики змейкой, таймер 30 с на ход. */
  var LD = [{k:"top",label:"Top",lane:"Top"},{k:"jungle",label:"Jungle",lane:"Jungle"},{k:"mid",label:"Mid",lane:"Mid"},{k:"bottom",label:"Bottom · стрелок",lane:"Bottom"},{k:"support",label:"Support",lane:"Support"}];
  var SLOT_LANE = {Top:"top", Jungle:"jungle", Mid:"mid", Bottom:"bottom", Support:"support"};
  var PICK_ORDER = ["blue","red","red","blue","blue","red","red","blue","blue","red"];
  var BAN_ORDER = ["blue","red","blue","red","blue","red"];
  var draft = {slots:{blue:{top:null,jungle:null,mid:null,bottom:null,support:null}, red:{top:null,jungle:null,mid:null,bottom:null,support:null}}, bans:{blue:[null,null,null], red:[null,null,null]}};
  var turnState = null;
  function saveDraft(){ try{ localStorage.setItem("oa_draft_v1", JSON.stringify(draft)); }catch(e){} }
  (function loadDraft(){
    try {
      var raw = localStorage.getItem("oa_draft_v1");
      if (raw){ var d = JSON.parse(raw); if (d && d.slots && d.bans) draft = d; }
    } catch(e){}
  })();
  function usedNames(){
    var u = [];
    ["blue","red"].forEach(function(t){
      Object.keys(draft.slots[t]).forEach(function(k){ if (draft.slots[t][k]) u.push(draft.slots[t][k]); });
      draft.bans[t].forEach(function(x){ if (x) u.push(x); });
    });
    return u;
  }
  function curTeam(){ return (turnState && turnState.phase!=="done") ? turnState.order[turnState.idx] : null; }
  function stopTimer(){ if (turnState && turnState.timer){ clearInterval(turnState.timer); turnState.timer = null; } }
  function startTurnTimer(){
    stopTimer();
    var el = OA_el("draftTimerText"), bar = OA_el("draftTimerBar");
    if (!turnState || turnState.phase==="done"){ if (el) el.textContent = "—"; if (bar) bar.style.width = "0%"; return; }
    turnState.deadline = Date.now() + 30000;
    turnState.timer = setInterval(function(){
      var left = Math.max(0, turnState.deadline - Date.now());
      if (el) el.textContent = Math.ceil(left/1000);
      if (bar) bar.style.width = (left/30000*100) + "%";
      if (left <= 0){ stopTimer(); timeoutTurn(); }
    }, 200);
  }
  function timeoutTurn(){
    var team = curTeam(); if (!team) return;
    if (turnState.phase === "ban"){ applyTurnPick(team, null); return; }
    var rest = OA.SHIKIGAMI.filter(function(s){ return usedNames().indexOf(s.name) < 0; });
    applyTurnPick(team, rest.length ? rest[Math.floor(Math.random()*rest.length)].name : null);
  }
  function applyTurnPick(team, name){
    if (turnState.phase === "ban"){
      draft.bans[team][turnState.bansDone[team]++] = name;
    } else if (name) {
      var sh = OA.byName(name), laneKey = null;
      if (sh){ for (var i=0;i<sh.lanes.length;i++){ var lk = SLOT_LANE[sh.lanes[i]]; if (lk && !draft.slots[team][lk]){ laneKey = lk; break; } } }
      if (!laneKey){ var fe = LD.find(function(l){ return !draft.slots[team][l.k]; }); if (fe) laneKey = fe.k; }
      if (laneKey) draft.slots[team][laneKey] = name;
    }
    turnState.idx++;
    if (turnState.phase === "ban" && turnState.idx >= turnState.order.length){
      turnState.phase = "pick"; turnState.order = PICK_ORDER.slice(); turnState.idx = 0;
    }
    if (turnState.phase === "pick" && turnState.idx >= turnState.order.length){
      turnState.phase = "done"; stopTimer();
    }
    saveDraft(); renderDraft(); startTurnTimer();
  }
  function poolPick(name){
    var team = curTeam();
    if (!team){ OA_showToast("Нажми «Начать драфт» — дальше ходы идут по очереди, как в игре"); return; }
    if (usedNames().indexOf(name) >= 0){ OA_showToast("Этот шикигами уже выбран"); return; }
    applyTurnPick(team, name);
  }
  function portraitOf(name){ return (window.OA_PORTRAITS && name) ? OA_PORTRAITS[name] : null; }
  function teamCol(team, title){
    var glow = curTeam() === team;
    var h = '<div class="teamcol '+team+'"'+(glow?' style="box-shadow:0 0 0 3px rgba(200,164,92,.75)"':'')+'>';
    h += '<div style="display:flex;justify-content:space-between;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px"><h3 style="margin:2px 0">'+title+(glow?' · сейчас ход':'')+'</h3><div><div class="note" style="margin-bottom:6px;text-align:right">БАНЫ</div><div class="draft-banrow" style="margin:0;justify-content:flex-end">';
    draft.bans[team].forEach(function(b,i){
      var img = portraitOf(b);
      h += '<div class="draft-ban'+(b?" banned":"")+'">'+(img ? '<img src="'+img+'" alt="'+OA_esc(b)+'"><span class="ban-stamp">БАН</span>' : '<span style="display:grid;place-items:center;height:100%;color:var(--dim);font-weight:700;font-size:13px">'+(i+1)+'</span>')+'</div>';
    });
    h += '</div></div></div>';
    h += '<div class="draft-picks-row">';
    LD.forEach(function(l){
      var v = draft.slots[team][l.k];
      var sh = v ? OA.byName(v) : null;
      var img = portraitOf(v);
      var laneIcon = (window.OA_LANE_ICONS || {})[l.lane];
      if (v) {
        h += '<div class="draft-slot-card">' +
          (img ? '<img class="draft-slot-img" src="'+img+'" alt="'+OA_esc(v)+'">' : '<div class="draft-slot-empty av-'+(sh?sh.roles[0]:"Support")+'"><span style="font-family:var(--serif);font-size:34px;font-weight:800;color:#fff">'+OA_esc(OA.initials(v))+'</span></div>') +
          '<span class="draft-rarity">'+(sh?sh.rarity:"")+'</span>' +
          (laneIcon ? '<img class="draft-slot-laneicon" src="'+laneIcon+'" alt="'+OA_esc(l.lane)+'">' : '') +
          '<div class="draft-slot-name">'+OA_esc(v)+'<div class="note" style="font-weight:700">'+OA_esc(l.label)+'</div></div>' +
          '<button class="xbtn draft-slot-clear" data-clear-team="'+team+'" data-clear-key="'+l.k+'" aria-label="Убрать">×</button>' +
          '</div>';
      } else {
        h += '<div class="draft-slot-card"><div class="draft-slot-empty">' +
          (laneIcon ? '<img src="'+laneIcon+'" alt="'+OA_esc(l.lane)+'">' : '') +
          '<span>'+OA_esc(l.label)+'</span></div></div>';
      }
    });
    h += '</div></div>';
    return h;
  }
  var poolState = {q:"", lane:"All", role:"All"};
  function renderPool(){
    var used = usedNames();
    var bannedNames = draft.bans.blue.concat(draft.bans.red).filter(Boolean);
    var q = poolState.q.trim().toLowerCase();
    var list = OA.SHIKIGAMI.filter(function(s){
      if (poolState.lane!=="All" && s.lanes.indexOf(poolState.lane)<0) return false;
      if (poolState.role!=="All" && s.roles.indexOf(poolState.role)<0) return false;
      if (q && s.name.toLowerCase().indexOf(q)<0) return false;
      return true;
    });
    OA_el("draftPool").innerHTML = list.length ? list.map(function(s){
      var u = used.indexOf(s.name) >= 0;
      var img = portraitOf(s.name);
      var stamp = bannedNames.indexOf(s.name)>=0 ? '<span class="pool-stamp">БАН</span>' : (u ? '<span class="pool-stamp picked">ВЫБРАН</span>' : '');
      return '<button class="draft-hero-card" data-pname="'+OA_esc(s.name)+'"'+(u?" disabled":"")+'>' +
        '<span class="pool-ava">' + (img ? '<img src="'+img+'" alt="'+OA_esc(s.name)+'">' : '<span class="draft-hero-fallback av-'+s.roles[0]+'" style="border-radius:50%;width:76px;height:76px;display:grid;place-items:center;font-family:var(--serif);font-size:26px;font-weight:800;color:#fff">'+OA_esc(OA.initials(s.name))+'</span>') + stamp + '</span>' +
        '<span>'+OA_esc(s.name)+'</span></button>';
    }).join("") : '<p class="note">Никого не нашлось — измени поиск или фильтры.</p>';
    OA_el("draftPool").querySelectorAll("[data-pname]").forEach(function(btn){
      btn.addEventListener("click", function(){ poolPick(btn.getAttribute("data-pname")); });
    });
    var lc = OA_el("poolLaneChips"), rc = OA_el("poolRoleChips"), cnt = OA_el("poolCount");
    if (lc) lc.innerHTML = ["All"].concat(OA.LANES).map(function(v){ return '<button class="chip'+(poolState.lane===v?" on":"")+'" data-plane="'+v+'">'+(v==="All"?"Все линии":v)+'</button>'; }).join("");
    if (rc) rc.innerHTML = ["All"].concat(OA.ROLES).map(function(v){ return '<button class="chip'+(poolState.role===v?" on":"")+'" data-prole="'+v+'">'+(v==="All"?"Все роли":v)+'</button>'; }).join("");
    if (lc) lc.querySelectorAll("[data-plane]").forEach(function(b){ b.addEventListener("click", function(){ poolState.lane=b.getAttribute("data-plane"); renderPool(); }); });
    if (rc) rc.querySelectorAll("[data-prole]").forEach(function(b){ b.addEventListener("click", function(){ poolState.role=b.getAttribute("data-prole"); renderPool(); }); });
    if (cnt) cnt.textContent = "Показано " + list.length + " из 123";
  }
  var poolSearchEl = OA_el("poolSearch");
  if (poolSearchEl) poolSearchEl.addEventListener("input", function(){ poolState.q = poolSearchEl.value; renderPool(); });

  function renderDraft(){
    OA_el("draftBlue").innerHTML = teamCol("blue", "Синяя команда");
    OA_el("draftRed").innerHTML = teamCol("red", "Красная команда");
    var phaseEl = OA_el("draftPhaseText"), turnEl = OA_el("draftTurnText"), hintEl = OA_el("draftHint");
    var ct = curTeam();
    if (turnState && turnState.phase === "done"){
      phaseEl.textContent = "ДРАФТ ЗАВЕРШЁН";
      turnEl.textContent = "Команды собраны";
      hintEl.textContent = "Дальше — на тактическую доску: расставь фишки и распиши ротации.";
    } else if (ct) {
      phaseEl.textContent = turnState.phase === "ban" ? "ФАЗА БАНОВ" : "ФАЗА ПИКОВ";
      turnEl.textContent = ct === "blue" ? "Ход синих" : "Ход красных";
      hintEl.textContent = "Выбери героя из пула ниже — он уйдёт " + (turnState.phase === "ban" ? "в бан" : "в команду") + ".";
    } else {
      phaseEl.textContent = "ГОТОВО К ДРАФТУ";
      turnEl.textContent = "Нажми «Начать драфт»";
      hintEl.textContent = "Баны идут по очереди: синие, красные, синие… Потом пики змейкой.";
    }
    function total(team, key){
      return LD.reduce(function(sum,l){ var n = draft.slots[team][l.k]; var st = n && window.OA_STATS ? OA_STATS[n] : null; return sum + (st ? parseFloat(st[key])||0 : 0); }, 0);
    }
    var CMPK = [["hp1","Здоровье"],["atk1","Атака"],["armor1","Броня"],["mr1","Сопр. магии"]];
    OA_el("cmpBars").innerHTML = '<h3 style="margin:0 0 6px">Сила команд по базовым статам</h3><p class="note">Суммы базовых статов 1 уровня по Shikigami Index. Полосы — относительно более сильной команды, цифры — реальные суммы.</p>' +
      CMPK.map(function(k){
        var b = total("blue",k[0]), r = total("red",k[0]);
        var mx = Math.max(b, r, 1);
        return '<div class="mrow" style="grid-template-columns:120px 1fr 86px"><span>'+k[1]+'</span><div><div class="meter" style="margin:0 0 3px"><i style="width:'+Math.round(b/mx*100)+'%;background:#4da3ff"></i></div><div class="meter" style="margin:0"><i style="width:'+Math.round(r/mx*100)+'%;background:#ff6b6b"></i></div></div><b>'+Math.round(b)+' / '+Math.round(r)+'</b></div>';
      }).join("");
    renderPool();
  }
  document.addEventListener("click", function(e){
    var clr = e.target.closest ? e.target.closest("[data-clear-team]") : null;
    if (!clr) return;
    e.preventDefault();
    if (curTeam()){ OA_showToast("Во время драфта слоты не меняются"); return; }
    draft.slots[clr.getAttribute("data-clear-team")][clr.getAttribute("data-clear-key")] = null;
    saveDraft(); renderDraft();
  });
  OA_el("startDraft").addEventListener("click", function(){
    stopTimer();
    draft = {slots:{blue:{top:null,jungle:null,mid:null,bottom:null,support:null},red:{top:null,jungle:null,mid:null,bottom:null,support:null}}, bans:{blue:[null,null,null],red:[null,null,null]}};
    turnState = {phase:"ban", order:BAN_ORDER.slice(), idx:0, bansDone:{blue:0,red:0}, deadline:0, timer:null};
    saveDraft(); renderDraft(); startTurnTimer();
    OA_showToast("Драфт начался: сначала баны по очереди");
  });
  OA_el("clearDraft").addEventListener("click", function(){
    stopTimer(); turnState = null;
    draft = {slots:{blue:{top:null,jungle:null,mid:null,bottom:null,support:null},red:{top:null,jungle:null,mid:null,bottom:null,support:null}}, bans:{blue:[null,null,null],red:[null,null,null]}};
    saveDraft(); renderDraft(); OA_showToast("Драфт сброшен");
  });
  OA_el("randomDraft").addEventListener("click", function(){
    stopTimer(); turnState = null;
    var pool = OA.SHIKIGAMI.map(function(s){return s.name;});
    for (var i=pool.length-1;i>0;i--){ var j = Math.floor(Math.random()*(i+1)); var t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
    var used = [];
    function take(preferLane){
      var idx = pool.findIndex(function(n){ return used.indexOf(n)<0 && (!preferLane || (OA.byName(n) && OA.byName(n).lanes.indexOf(preferLane)>=0)); });
      if (idx<0) idx = pool.findIndex(function(n){ return used.indexOf(n)<0; });
      var name = pool[idx]; used.push(name); return name;
    }
    ["blue","red"].forEach(function(team){
      LD.forEach(function(l){ draft.slots[team][l.k] = take(l.lane); });
      for (var b=0;b<3;b++) draft.bans[team][b] = take(null);
    });
    saveDraft(); renderDraft(); OA_showToast("Случайный драфт готов");
  });
  renderDraft();
})();
