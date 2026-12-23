(function(){
  "use strict";
  var COLORS = ["#ff5d8f","#d9b26a","#3fd4c0","#4da3ff","#ff6b6b","#ffffff","#5ee08a"];
  var TEAM_COLOR = {blue:"#2f7fe0", red:"#e04545"};
  var MARKERS = {"Вижн":"◎","Куст / засада":"▲","Босс":"★","Цель":"●","Опасность":"!"};
  var mode = "select", spawnTeam = "blue", spawnName = "Ubume", colorIdx = 0, thick = 6;
  var phase = "early", selectedId = null, history = [];
  var drag = null, drawTmp = null, preSnap = null;

  function uid(){ return "id"+Date.now().toString(36)+Math.floor(Math.random()*9999); }
  function emptyPhase(){ return {tokens:[], draws:[], markers:[], note:""}; }
  var phases = {early:emptyPhase(), mid:emptyPhase(), late:emptyPhase()};
  function cur(){ return phases[phase]; }
  function persist(){ try{ localStorage.setItem("oa_board_v1", JSON.stringify(phases)); }catch(e){} }
  function snapshot(){ return JSON.stringify(phases); }
  function pushHistory(){ history.push(snapshot()); if (history.length>40) history.shift(); }
  function restore(snapBefore){
    if (snapBefore){ phases = JSON.parse(snapBefore); }
  }

  function findByLane(lane, used){
    var m = OA.SHIKIGAMI.find(function(s){ return s.lanes.indexOf(lane)>=0 && used.indexOf(s.name)<0; });
    return m ? m.name : "Ubume";
  }
  function laneTokens(){
    var used = [], out = [];
    var bluePos = {Top:[462,180], Jungle:[304,470], Mid:[371,347], Bottom:[192,462], Support:[282,282]};
    var redPos = {Top:[538,820], Jungle:[696,530], Mid:[629,653], Bottom:[808,538], Support:[718,718]};
    var lanes = ["Top","Jungle","Mid","Bottom","Support"];
    lanes.forEach(function(l){ var n=findByLane(l,used); used.push(n); out.push({id:uid(),name:n,team:"blue",x:bluePos[l][0],y:bluePos[l][1],lane:l}); });
    lanes.forEach(function(l){ var n=findByLane(l,used); used.push(n); out.push({id:uid(),name:n,team:"red",x:redPos[l][0],y:redPos[l][1],lane:l}); });
    return out;
  }
  function scenario(kind){
    var blueNames = ["Ibaraki Doji","Yasha","Ootengu","Youko","Kaguya"];
    var redNames = ["Shuten Doji","Onikiri","Susabi","Hakuro","Ichimokuren"];
    var lanes = ["Top","Jungle","Mid","Bottom","Support"];
    var c = kind==="kraken" ? [611,388] : [374,626];
    var bPos = [[c[0]-90,c[1]-30],[c[0]-40,c[1]+70],[c[0]+30,c[1]-80],[c[0]+90,c[1]+40],[c[0]-120,c[1]+90]];
    var rPos = [[c[0]+120,c[1]-80],[c[0]+60,c[1]-120],[c[0]+140,c[1]+10],[c[0]+90,c[1]+110],[c[0]-30,c[1]-130]];
    var tokens = [];
    blueNames.forEach(function(n,i){ tokens.push({id:uid(),name:n,team:"blue",x:bPos[i][0],y:bPos[i][1],lane:lanes[i]}); });
    redNames.forEach(function(n,i){ tokens.push({id:uid(),name:n,team:"red",x:rPos[i][0],y:rPos[i][1],lane:lanes[i]}); });
    var draws = [
      {id:uid(),kind:"arrow",colorIdx:3,width:7,points:[[423,448],[c[0]-60,c[1]+10]]},
      {id:uid(),kind:"arrow",colorIdx:4,width:7,points:[[680,540],[c[0]+70,c[1]-30]]}
    ];
    var markers = [
      {id:uid(),type:"Вижн",x:c[0]-170,y:c[1]+110,colorIdx:2},
      {id:uid(),type:"Вижн",x:c[0]+170,y:Math.max(60,c[1]-130),colorIdx:2},
      {id:uid(),type:"Босс",x:c[0],y:c[1]-58,colorIdx:0}
    ];
    return {tokens:tokens, draws:draws, markers:markers, note:curNote(kind)};
  }
  function curNote(kind){
    return kind==="kraken"
      ? "03:30 — мид пушит и стягивается к Kraken-питу (04:00). Саппорт ставит вижн у входов, лесник не светится до подхода команды."
      : "09:30 — стяжка к Serpent Priestess (10:00): сначала две боковые волны, потом все в пит. Танки закрывают вход, стрелок бьёт с дальней дистанции.";
  }

  /* ---- init state from localStorage or defaults ---- */
  (function init(){
    var loaded = false;
    try {
      var raw = localStorage.getItem("oa_board_v1");
      if (raw){
        var p = JSON.parse(raw);
        if (p && p.early && p.mid && p.late){ phases = p; loaded = true; }
      }
    } catch(e){}
    if (!loaded){
      phases.early.tokens = laneTokens();
      phases.early.note = "Старт: команды стоят по линиям. Первый Kraken в 04:00 — мид и лесник заранее смотрят в сторону нижнего пита.";
      var sc = scenario("kraken"); phases.mid.tokens = sc.tokens; phases.mid.draws = sc.draws; phases.mid.markers = sc.markers; phases.mid.note = sc.note;
      phases.late.note = "Лейт: Serpent Priestess в 10:00 уже была, следующий цикл — Kraken до 17:50, потом Nen в 18:00. Играем от вижна у питов.";
      persist();
    }
  })();

  var tokenSize = 26;
  var svg = OA_el("board");
  function defs(){
    var d = '<defs>';
    COLORS.forEach(function(c,i){
      d += '<marker id="arr'+i+'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+c+'"/></marker>';
    });
    return d + '</defs>';
  }
  function render(){
    var s = cur(), html = defs() + OA_mapBG();
    html += '<g id="layerDraw">';
    s.draws.forEach(function(d){
      var col = COLORS[d.colorIdx] || COLORS[0];
      if (d.kind==="arrow"){
        var a=d.points[0], b=d.points[1];
        html += '<line data-kind="draw" data-id="'+d.id+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+col+'" stroke-width="'+d.width+'" stroke-linecap="round" marker-end="url(#arr'+d.colorIdx+')"/>';
      } else {
        var pts = d.points.map(function(p){return p[0]+","+p[1];}).join(" ");
        html += '<polyline data-kind="draw" data-id="'+d.id+'" points="'+pts+'" fill="none" stroke="'+col+'" stroke-width="'+d.width+'" stroke-linecap="round" stroke-linejoin="round"/>';
      }
    });
    html += '</g><g id="layerMarker">';
    s.markers.forEach(function(m){
      var col = COLORS[m.colorIdx] || COLORS[0];
      html += '<g data-kind="marker" data-id="'+m.id+'" transform="translate('+m.x+','+m.y+')">'+
        '<text text-anchor="middle" font-size="52" font-weight="800" fill="'+col+'" stroke="#0a0e1a" stroke-width="7" paint-order="stroke">'+OA_esc(MARKERS[m.type]||"●")+'</text>'+
        '<text y="36" text-anchor="middle" font-size="19" font-weight="700" fill="#ffffff" stroke="#0a0e1a" stroke-width="4" paint-order="stroke">'+OA_esc(m.type)+'</text></g>';
    });
    html += '</g><g id="layerMobs">';
    var showMobsPl = OA_el("plannerMobs");
    if ((!showMobsPl || showMobsPl.checked) && window.OA_MOB_ICONS && window.OA && OA.MAP_POINTS) {
      OA.MAP_POINTS.filter(function(p){ return (p.k==="Jungle" || p.k==="Bosses") && p.n!=="Lantern Ghost"; }).forEach(function(p){
        var key = null;
        if (p.k==="Bosses") key = p.boss==="serpent" ? "serpent" : "kraken";
        else if (p.n.indexOf("Wind / Lightning")>=0) key = "Lightning Kirin";
        else if (p.n.indexOf("Water / Fire")>=0) key = "Fire Kirin";
        else key = p.n;
        var icon = OA_MOB_ICONS[key];
        var shortN = p.n.replace("Wind / Lightning Kirin","Кирин").replace("Water / Fire Kirin","Кирин").replace("Sougenbi / Serpent Priestess","Serpent").replace("Kraken / Nen","Kraken").replace("Large Nurikabe","Nurikabe").replace("Red Daruma","Daruma").replace("Golden Daruma","Daruma");
        var mx = Math.round(p.u*10), my = Math.round(p.v*10);
        html += '<g transform="translate('+(p.u*10)+','+(p.v*10)+')"><circle r="17" fill="rgba(10,14,26,.88)" stroke="'+(p.k==="Bosses"?"#ff5d8f":"#3fd4c0")+'" stroke-width="3"/>' +
          (icon ? '<clipPath id="mobcp'+mx+'_'+my+'"><circle r="15"/></clipPath><image href="'+icon+'" x="-15" y="-15" width="30" height="30" preserveAspectRatio="xMidYMid slice" clip-path="url(#mobcp'+mx+'_'+my+')"/>' : '') +
          (p.k==="Bosses" || p.n.indexOf("Kirin")>=0 || p.n==="Parasite" ? '<text y="34" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff" stroke="#0a0e1a" stroke-width="4" paint-order="stroke">'+OA_esc(shortN)+'</text>' : '')+'</g>';
      });
    }
    html += '</g><g id="layerToken">';
    s.tokens.forEach(function(t){
      var col = TEAM_COLOR[t.team] || TEAM_COLOR.blue;
      var sel = t.id===selectedId;
      var portrait = window.OA_FACES && OA_FACES[t.name];
      var tr = tokenSize;
      html += '<g class="token'+(sel?" sel":"")+'" data-kind="token" data-id="'+t.id+'" transform="translate('+t.x+','+t.y+')">'+
        '<circle class="body" r="'+tr+'" fill="'+col+'" stroke="'+(sel?"#ffffff":"#0a0e1a")+'" stroke-width="'+(sel?6:3)+'"/>'+
        (portrait ? '<clipPath id="tokclip'+t.id+'"><circle r="'+tr+'"/></clipPath><image href="'+portrait+'" x="'+(-tr)+'" y="'+(-tr)+'" width="'+(tr*2)+'" height="'+(tr*2)+'" preserveAspectRatio="xMidYMin slice" clip-path="url(#tokclip'+t.id+')"/>' : '<text y="'+Math.round(tr*0.35)+'" text-anchor="middle" font-size="'+Math.round(tr*0.68)+'" font-weight="800" fill="#ffffff">'+OA_esc(OA.initials(t.name))+'</text>')+
        '<text y="'+(tr+24)+'" text-anchor="middle" font-size="20" font-weight="800" fill="#ffffff" stroke="#0a0e1a" stroke-width="5" paint-order="stroke">'+OA_esc(t.name)+'</text>'+
        '<text y="'+(tr+45)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#d9b26a" stroke="#0a0e1a" stroke-width="4" paint-order="stroke">'+OA_esc(t.lane||"")+'</text></g>';
    });
    html += '</g>';
    svg.innerHTML = html;
    renderTokenInfo();
  }
  function renderTokenInfo(){
    var box = OA_el("tokenInfo");
    var t = cur().tokens.find(function(x){return x.id===selectedId;});
    if (!t){ box.innerHTML = '<p class="note">Кликни токен инструментом «Выбор», чтобы увидеть карточку: можно сменить команду или удалить.</p>'; return; }
    var sh = OA.byName(t.name);
    box.innerHTML = '<div class="kv"><span>Шикигами</span><b>'+OA_esc(t.name)+'</b></div>'+
      '<div class="kv"><span>Команда</span><b>'+(t.team==="blue"?"Синие":"Красные")+'</b></div>'+
      '<div class="kv"><span>Линия</span><b>'+OA_esc(t.lane||"—")+'</b></div>'+
      (sh ? '<div class="kv"><span>Роль</span><b>'+OA_esc(sh.roles.join(" / "))+'</b></div>' : "")+
      '<button class="btn small ghost mt" id="flipToken">Сменить команду</button> <button class="btn small ghost" id="delToken">Удалить</button>';
    OA_el("flipToken").addEventListener("click", function(){ pushHistory(); t.team = t.team==="blue"?"red":"blue"; persist(); render(); });
    OA_el("delToken").addEventListener("click", function(){ pushHistory(); cur().tokens = cur().tokens.filter(function(x){return x.id!==t.id;}); selectedId=null; persist(); render(); });
  }

  function svgPoint(e){
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var m = svg.getScreenCTM(); if (!m) return cl({x:0,y:0});
    return pt.matrixTransform(m.inverse());
  }
  function cl(p){ return {x:Math.max(30,Math.min(970,p.x)), y:Math.max(30,Math.min(970,p.y))}; }
  function kindEl(e){ var g = e.target.closest ? e.target.closest("[data-kind]") : null; return g ? {kind:g.getAttribute("data-kind"), id:g.getAttribute("data-id")} : null; }

  svg.addEventListener("pointerdown", function(e){
    if (e.button === 2 || e.button === 1) return;
    var p = cl(svgPoint(e)), k = kindEl(e);
    svg.setPointerCapture && e.pointerId!=null && svg.setPointerCapture(e.pointerId);
    if (mode==="erase" && k){
      pushHistory();
      if (k.kind==="token") cur().tokens = cur().tokens.filter(function(x){return x.id!==k.id;});
      if (k.kind==="draw") cur().draws = cur().draws.filter(function(x){return x.id!==k.id;});
      if (k.kind==="marker") cur().markers = cur().markers.filter(function(x){return x.id!==k.id;});
      if (selectedId===k.id) selectedId = null;
      persist(); render(); return;
    }
    if (mode==="spawn"){
      if (k && k.kind==="token") return;
      pushHistory();
      var laneGuess = spawnName && OA.byName(spawnName) ? OA.byName(spawnName).lanes[0] : "";
      cur().tokens.push({id:uid(), name:spawnName, team:spawnTeam, x:p.x, y:p.y, lane:laneGuess});
      persist(); render(); return;
    }
    if (mode==="marker"){
      pushHistory();
      cur().markers.push({id:uid(), type:OA_el("markerType").value, x:p.x, y:p.y, colorIdx:colorIdx});
      persist(); render(); return;
    }
    if (mode==="draw"){
      drag = {type:"draw", points:[[p.x,p.y]]}; preSnap = snapshot();
      var layer = svg.querySelector("#layerDraw");
      drawTmp = document.createElementNS("http://www.w3.org/2000/svg","polyline");
      drawTmp.setAttribute("points", p.x+","+p.y);
      drawTmp.setAttribute("fill","none"); drawTmp.setAttribute("stroke",COLORS[colorIdx]);
      drawTmp.setAttribute("stroke-width",thick); drawTmp.setAttribute("stroke-linecap","round"); drawTmp.setAttribute("stroke-linejoin","round");
      layer.appendChild(drawTmp); return;
    }
    if (mode==="arrow"){
      drag = {type:"arrow", start:[p.x,p.y]}; preSnap = snapshot();
      var layer2 = svg.querySelector("#layerDraw");
      drawTmp = document.createElementNS("http://www.w3.org/2000/svg","line");
      drawTmp.setAttribute("x1",p.x); drawTmp.setAttribute("y1",p.y); drawTmp.setAttribute("x2",p.x); drawTmp.setAttribute("y2",p.y);
      drawTmp.setAttribute("stroke",COLORS[colorIdx]); drawTmp.setAttribute("stroke-width",thick); drawTmp.setAttribute("stroke-linecap","round");
      drawTmp.setAttribute("marker-end","url(#arr"+colorIdx+")");
      layer2.appendChild(drawTmp); return;
    }
    /* select mode */
    if (k && k.kind==="token"){
      selectedId = k.id;
      var t = cur().tokens.find(function(x){return x.id===k.id;});
      drag = {type:"token", id:k.id, offX:t.x-p.x, offY:t.y-p.y, moved:false};
      preSnap = snapshot();
      render(); return;
    }
    selectedId = null; render();
  });
  svg.addEventListener("pointermove", function(e){
    if (!drag) return;
    var p = cl(svgPoint(e));
    if (drag.type==="token"){
      var t = cur().tokens.find(function(x){return x.id===drag.id;});
      if (!t) return;
      t.x = Math.max(30,Math.min(970,p.x+drag.offX)); t.y = Math.max(30,Math.min(970,p.y+drag.offY));
      drag.moved = true;
      var g = svg.querySelector('[data-id="'+drag.id+'"]');
      if (g) g.setAttribute("transform","translate("+t.x+","+t.y+")");
    } else if (drag.type==="draw"){
      var last = drag.points[drag.points.length-1];
      if (Math.hypot(p.x-last[0], p.y-last[1]) > 3){
        drag.points.push([p.x,p.y]);
        if (drawTmp) drawTmp.setAttribute("points", drag.points.map(function(q){return q[0]+","+q[1];}).join(" "));
      }
    } else if (drag.type==="arrow" && drawTmp){
      drawTmp.setAttribute("x2",p.x); drawTmp.setAttribute("y2",p.y);
    }
  });
  function endPointer(){
    if (!drag) return;
    if (drag.type==="draw" && drag.points.length>=2){
      restore(preSnap); cur().draws.push({id:uid(),kind:"path",colorIdx:colorIdx,width:thick,points:drag.points});
      persist();
    } else if (drag.type==="arrow" && drawTmp){
      var x2 = parseFloat(drawTmp.getAttribute("x2")), y2 = parseFloat(drawTmp.getAttribute("y2"));
      restore(preSnap); cur().draws.push({id:uid(),kind:"arrow",colorIdx:colorIdx,width:thick,points:[drag.start,[x2,y2]]});
      persist();
    } else if (drag.type==="token" && drag.moved){
      var live = cur().tokens.find(function(x){return x.id===drag.id;});
      var fx = live ? live.x : 0, fy = live ? live.y : 0, fid = drag.id;
      restore(preSnap);
      history.push(preSnap);
      var t = cur().tokens.find(function(x){return x.id===fid;});
      if (t){ t.x = fx; t.y = fy; persist(); }
    }
    drag = null; drawTmp = null; preSnap = null; render();
  }
  svg.addEventListener("pointerup", endPointer);
  svg.addEventListener("pointercancel", endPointer);
  svg.addEventListener("dblclick", function(e){
    var k = kindEl(e);
    if (mode==="select" && k && k.kind==="token"){
      pushHistory();
      cur().tokens = cur().tokens.filter(function(x){return x.id!==k.id;});
      if (selectedId===k.id) selectedId = null;
      persist(); render(); OA_showToast("Токен удалён");
    }
  });

  /* ---- tools UI ---- */
  var HINTS = {
    select:"Режим выбора: таскай токены мышью или пальцем. Двойной клик по токену — удалить.",
    spawn:"Спавн: кликай по карте — туда встанет выбранный шикигами выбранной команды.",
    draw:"Рисование: веди линию от руки — маршруты ганков, обходы кустов, пути к боссу.",
    arrow:"Стрелка: нажми в начальной точке и отпусти в конечной — прямая ротация.",
    marker:"Маркер: клик ставит выбранный знак (вижн, куст, босс, цель, опасность).",
    erase:"Ластик: кликай по линиям, маркерам и токенам, чтобы убрать их."
  };
  function setMode(m){
    mode = m;
    document.querySelectorAll("[data-mode]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-mode")===m); });
    OA_el("hint").textContent = HINTS[m] || "";
    svg.style.cursor = (m==="select") ? "default" : (m==="erase" ? "not-allowed" : "crosshair");
  }
  document.querySelectorAll("[data-mode]").forEach(function(b){
    b.addEventListener("click", function(){ const value=b.getAttribute("data-mode");
      setMode(value);
      OA_el("heroMenu").open=value==="spawn";
      OA_el("drawMenu").open=["marker","draw","arrow"].includes(value); });
  });
  function setTeam(t){
    spawnTeam = t;
    OA_el("teamBlue").classList.toggle("on", t==="blue");
    OA_el("teamRed").classList.toggle("on", t==="red");
  }
  OA_el("teamBlue").addEventListener("click", function(){ setTeam("blue"); });
  OA_el("teamRed").addEventListener("click", function(){ setTeam("red"); });

  function renderPool(){
    var q = (OA_el("poolQ").value||"").toLowerCase();
    var list = OA.SHIKIGAMI.filter(function(s){ return s.name.toLowerCase().indexOf(q)>=0; });
    OA_el("pool").innerHTML = list.map(function(s){
      return '<button data-name="'+OA_esc(s.name)+'" class="'+(s.name===spawnName?"on":"")+'">'+((window.OA_FACES && OA_FACES[s.name]) ? '<img loading="lazy" src="'+OA_FACES[s.name]+'" alt="">' : '')+OA_esc(s.name)+'</button>';
    }).join("");
    OA_el("pool").querySelectorAll("button").forEach(function(b){
      b.addEventListener("click", function(){
        spawnName = b.getAttribute("data-name");
        OA_el("selShiki").textContent = spawnName;
        renderPool(); setMode("spawn");
        if (innerWidth<=1180) OA_el("heroMenu").open=false;
      });
    });
  }
  OA_el("poolQ").addEventListener("input", renderPool);

  OA_el("colors").innerHTML = COLORS.map(function(c,i){
    return '<button class="swatch'+(i===colorIdx?" on":"")+'" data-i="'+i+'" style="background:'+c+'" aria-label="Цвет '+(i+1)+'"></button>';
  }).join("");
  OA_el("colors").querySelectorAll(".swatch").forEach(function(b){
    b.addEventListener("click", function(){
      colorIdx = parseInt(b.getAttribute("data-i"),10);
      OA_el("colors").querySelectorAll(".swatch").forEach(function(x){ x.classList.toggle("on", x===b); });
    });
  });
  OA_el("thick").addEventListener("input", function(){ thick = parseInt(this.value,10); });

  OA_el("presetTeams").addEventListener("click", function(){
    pushHistory(); cur().tokens = laneTokens(); persist(); render(); OA_showToast("Команды расставлены по линиям");
  });
  function applyScenario(kind){
    pushHistory();
    var sc = scenario(kind);
    cur().tokens = sc.tokens; cur().draws = sc.draws; cur().markers = sc.markers;
    if (!cur().note) cur().note = sc.note;
    persist(); render(); OA_showToast("Сценарий загружен");
  }
  OA_el("presetKraken").addEventListener("click", function(){ applyScenario("kraken"); });
  OA_el("presetSerpent").addEventListener("click", function(){ applyScenario("serpent"); });
  OA_el("clearTokens").addEventListener("click", function(){ pushHistory(); cur().tokens=[]; selectedId=null; persist(); render(); });
  OA_el("clearDraw").addEventListener("click", function(){ pushHistory(); cur().draws=[]; cur().markers=[]; persist(); render(); });

  /* phases */
  function setPhase(ph){
    phase = ph; selectedId = null;
    document.querySelectorAll("#phasebar [data-phase]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-phase")===ph); });
    render();
  }
  document.querySelectorAll("#phasebar [data-phase]").forEach(function(b){
    b.addEventListener("click", function(){ setPhase(b.getAttribute("data-phase")); });
  });

  OA_el("undoBtn").addEventListener("click", function(){
    var prev = history.pop();
    if (!prev){ OA_showToast("Нечего отменять"); return; }
    phases = JSON.parse(prev); persist(); selectedId = null;
    render(); OA_showToast("Отменено");
  });

  /* templates */
  var TPL = {
    kraken:"Первый Kraken (04:00):\n1) 03:30 мид пушит волну и уходит в реку.\n2) Саппорт ставит вижн у входа в пит.\n3) Лесник + мид забирают лагеря рядом, стяжка в пит.\n4) После босса — пуш линии, куда удобнее.",
    serpent:"Serpent Priestess (10:00):\n1) 09:30 обе боковые линии пушим одновременно.\n2) Танк закрывает вход в пит, стрелок — сзади.\n3) Ворвёмся только когда вражеский лесник виден или мёртв.\n4) После босса не расходимся — сразу пуш.",
    nen:"Nen и эндгейм (18:00):\n1) Kraken уже ушёл в 17:50 — играем вокруг Nen.\n2) Зелье возрождения отдаём самому ценному союзнику.\n3) Не делимся на линии: все рядом с питом.\n4) После Nen — одна сильная волна пуша.",
    pickoff:"Пик-офф в реке:\n1) Один виден на линии, остальные прячутся в кустах у реки.\n2) Стреляем по самому неподвижному врагу.\n3) После килла — сразу объектив, не гонимся дальше."
  };
  document.querySelectorAll("[data-tpl]").forEach(function(b){
    b.addEventListener("click", function(){
      cur().note = (cur().note ? cur().note.replace(/\s+$/,"")+"\n\n" : "") + TPL[b.getAttribute("data-tpl")];
      persist(); OA_showToast("Шаблон добавлен в план фазы");
    });
  });

  /* ---- export / import ---- */
  function download(blob, name){
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
  }
  OA_el("exportJson").addEventListener("click", function(){
    download(new Blob([JSON.stringify({phases:phases, exportedPhase:phase}, null, 2)], {type:"application/json"}), "oa-tactic-"+phase+".json");
    OA_showToast("JSON сохранён");
  });
  OA_el("exportPng").addEventListener("click", async function(){
    try {
      var clone = svg.cloneNode(true);
      clone.setAttribute("xmlns","http://www.w3.org/2000/svg");
      clone.setAttribute("width","1200"); clone.setAttribute("height","1200");
      await Promise.all(Array.from(clone.querySelectorAll("image"), async function(node){
          const src=node.getAttribute("href");
          if(!src || !/^assets\/faces\/\d+\.png$/.test(src)) return;
          const image=new Image();
          image.src=src;
          await image.decode();
          const avatar=document.createElement("canvas");
          avatar.width=image.width;
          avatar.height=image.height;
          avatar.getContext("2d").drawImage(image,0,0);
          node.setAttribute("href",avatar.toDataURL());
        }));
      var str = new XMLSerializer().serializeToString(clone);
      var url = URL.createObjectURL(new Blob([str], {type:"image/svg+xml;charset=utf-8"}));
      var img = new Image();
      img.onload = function(){
        var c = document.createElement("canvas"); c.width = 1400; c.height = 1400;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#0e1730"; ctx.fillRect(0,0,1400,1400);
        ctx.drawImage(img,0,0,1400,1400);
        URL.revokeObjectURL(url);
        c.toBlob(function(bl){ if (bl){ download(bl, "oa-board-"+phase+".png"); OA_showToast("PNG сохранён"); } }, "image/png");
      };
      img.onerror = function(){ OA_showToast("Не удалось сделать PNG в этом браузере — скачай JSON"); };
      img.src = url;
    } catch(e){ OA_showToast("Не удалось сделать PNG — скачай JSON"); }
  });
  OA_el("importFile").addEventListener("change", function(){
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function(){
      try {
        var data = JSON.parse(r.result);
        var p = data.phases || data;
        if (p && p.early && p.mid && p.late){
          phases = p; history = []; selectedId = null; persist(); setPhase("early");
          OA_showToast("Доска импортирована");
        } else OA_showToast("Формат файла не подходит");
      } catch(e){ OA_showToast("Не получилось прочитать JSON"); }
    };
    r.readAsText(f); this.value = "";
  });

  /* zoom карты планнера (viewBox) */
  var planView = {x:0, y:0, w:1000};
  function applyPlanView(){ svg.setAttribute("viewBox", planView.x+" "+planView.y+" "+planView.w+" "+planView.w); }
  function zoomPlan(factor, cx, cy){
    var nw = Math.max(220, Math.min(1000, planView.w*factor));
    var ratio = nw/planView.w;
    planView.x = cx - (cx-planView.x)*ratio;
    planView.y = cy - (cy-planView.y)*ratio;
    planView.w = nw;
    planView.x = Math.max(0, Math.min(1000-planView.w, planView.x));
    planView.y = Math.max(0, Math.min(1000-planView.w, planView.y));
    applyPlanView();
  }
  svg.addEventListener("wheel", function(e){ e.preventDefault(); var p = svgPoint(e); zoomPlan(e.deltaY>0?1.18:0.85, p.x, p.y); }, {passive:false});
  var pzi = OA_el("zoomInP"), pzo = OA_el("zoomOutP"), pzr = OA_el("zoomResetP");
  if (pzi) pzi.addEventListener("click", function(){ zoomPlan(0.75, planView.x+planView.w/2, planView.y+planView.w/2); });
  if (pzo) pzo.addEventListener("click", function(){ zoomPlan(1.33, planView.x+planView.w/2, planView.y+planView.w/2); });
  if (pzr) pzr.addEventListener("click", function(){ planView = {x:0,y:0,w:1000}; applyPlanView(); });
  var fsP = OA_el("fsPlanner");
  if (fsP) fsP.addEventListener("click", function(){ var box = svg.closest(".map-box") || svg; if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen(); });
  var panPl = null;
  svg.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  svg.addEventListener("pointerdown", function(e){
    if (e.button !== 2 && e.button !== 1) return;
    panPl = {cx:e.clientX, cy:e.clientY, vx:planView.x, vy:planView.y, w:planView.w, rectW:svg.getBoundingClientRect().width};
  });
  svg.addEventListener("pointermove", function(e){
    if (!panPl) return;
    var scP = panPl.w / panPl.rectW;
    planView.x = Math.max(0, Math.min(1000-planView.w, panPl.vx - (e.clientX-panPl.cx)*scP));
    planView.y = Math.max(0, Math.min(1000-planView.w, panPl.vy - (e.clientY-panPl.cy)*scP));
    applyPlanView();
  });
  ["pointerup","pointercancel"].forEach(function(ev){ svg.addEventListener(ev, function(){ panPl = null; }); });
  var tsr = OA_el("tokenSizeRange");
  if (tsr) tsr.addEventListener("input", function(){ tokenSize = parseInt(tsr.value,10); render(); });
  document.addEventListener("keydown", function(e){
    var tag = (e.target && e.target.tagName) || "";
    if (tag==="INPUT" || tag==="TEXTAREA" || tag==="SELECT") return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z"){ e.preventDefault(); var ub = OA_el("undoBtn"); if (ub) ub.click(); return; }
    var k = e.key;
    if (k === "1") setMode("select");
    else if (k === "2") setMode("spawn");
    else if (k === "3") setMode("draw");
    else if (k === "4") setMode("arrow");
    else if (k === "5") setMode("marker");
    else if (k === "6") setMode("erase");
    else if (k === "+" || k === "=") zoomPlan(0.8, planView.x+planView.w/2, planView.y+planView.w/2);
    else if (k === "-" || k === "_") zoomPlan(1.25, planView.x+planView.w/2, planView.y+planView.w/2);
    else if (k === "0"){ planView = {x:0,y:0,w:1000}; applyPlanView(); }
    else if (k === "f" || k === "F" || k === "а" || k === "А"){ var fb = OA_el("fsPlanner"); if (fb) fb.click(); }
    else if ((k === "Delete" || k === "Backspace") && selectedId){
      pushHistory();
      cur().tokens = cur().tokens.filter(function(x){ return x.id !== selectedId; });
      selectedId = null; persist(); render();
    }
  });
  var pmobs = OA_el("plannerMobs");
  if (pmobs) pmobs.addEventListener("change", function(){ render(); });

  /* ---- boot ---- */
  const heroParam = new URLSearchParams(location.search).get("hero");
  if (heroParam && OA.byName(heroParam)) spawnName = heroParam;
  OA_el("selShiki").textContent = spawnName;
  OA_el("heroMenu").open=innerWidth>1180;
  renderPool();
  setMode(OA.byName(heroParam) ? "spawn" : "select");
  setPhase("early");
})();
