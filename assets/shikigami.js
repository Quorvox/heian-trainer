(function(){
  "use strict";
  var state = {role:"All", lane:"All", rarity:"All", q:"", sort:"name"};
  function chips(elId, values, key){
    var el = OA_el(elId);
    el.innerHTML = values.map(function(v){
      var on = state[key]===v ? " on" : "";
      return '<button class="chip'+on+'" data-k="'+key+'" data-v="'+OA_esc(v)+'">'+OA_esc(v==="All"?"Все":v)+'</button>';
    }).join("");
    el.querySelectorAll("button").forEach(function(b){
      b.addEventListener("click", function(){ state[key]=b.getAttribute("data-v"); renderChips(); render(); });
    });
  }
  function renderChips(){
    chips("roleChips", ["All"].concat(OA.ROLES), "role");
    chips("laneChips", ["All"].concat(OA.LANES), "lane");
    chips("rarityChips", ["All","SSR","SR","R","SP"], "rarity");
  }
  function filtered(){
    var q = state.q.trim().toLowerCase();
    var list = OA.SHIKIGAMI.filter(function(s){
      if (state.role!=="All" && s.roles.indexOf(state.role)<0) return false;
      if (state.lane!=="All" && s.lanes.indexOf(state.lane)<0) return false;
      if (state.rarity!=="All" && s.rarity!==state.rarity) return false;
      if (q && s.name.toLowerCase().indexOf(q)<0) return false;
      return true;
    });
    if (state.sort==="name") list.sort(function(a,b){ return a.name.localeCompare(b.name); });
    else list.sort(function(a,b){ var A=(window.OA_STATS||{})[a.name], B=(window.OA_STATS||{})[b.name]; return ((B&&parseFloat(B[state.sort]))||0) - ((A&&parseFloat(A[state.sort]))||0); });
    return list;
  }
  function meters(r, keys){
    return keys.map(function(k){
      var label = OA.RATING_KEYS.filter(function(x){return x[0]===k;})[0][1];
      return '<div class="mrow"><span>'+label+'</span><div class="meter"><i style="width:'+r[k]+'%"></i></div><b>'+r[k]+'</b></div>';
    }).join("");
  }
  function render(){
    var list = filtered();
    OA_el("count").textContent = "Показано "+list.length+" из "+OA.SHIKIGAMI.length+" (в источнике 142)";
    if (!list.length){
      OA_el("grid").innerHTML = '<div class="card"><h3>Никого не нашлось</h3><p>Сбрось фильтры или измени поиск — например, роль Ninja и линию Jungle.</p></div>';
      return;
    }
    OA_el("grid").innerHTML = list.map(function(s, i){
      var st = (window.OA_STATS || {})[s.name];
      var portrait = window.OA_PORTRAITS && OA_PORTRAITS[s.name];
      var banner = portrait ? '<img class="shiki-banner" src="'+portrait+'" alt="'+OA_esc(s.name)+'">' : '<div class="shiki-banner-fallback av-'+s.roles[0]+'">'+OA_esc(OA.initials(s.name))+'</div>';
      var chips = st ? '<div class="stat-chips"><span class="stat-chip">HP <b>'+st.hp1+'</b></span><span class="stat-chip">Атака <b>'+st.atk1+'</b></span><span class="stat-chip">Броня <b>'+st.armor1+'</b></span><span class="stat-chip">Скорость <b>'+st.mspeed+'</b></span></div>' : '';
      return '<article class="card shiki-card2 rv in" data-open="'+i+'" title="Открыть подробную информацию">'+ banner +
        '<div class="shiki-card-body"><h3 style="margin:0 0 6px">'+OA_esc(s.name)+'</h3>' +
        '<span class="tag gold">'+s.rarity+'</span>'+s.roles.map(function(x){return '<span class="tag">'+OA_esc(x)+'</span>';}).join("")+
        s.lanes.map(function(x){return '<span class="tag pink">'+OA_esc(x)+'</span>';}).join("")+
        '<p style="margin-top:10px">'+OA_esc(OA.ROLE_NOTE[s.roles[0]])+'</p>'+ chips +
        '<span class="btn small ghost mt">Подробнее →</span></div></article>';
    }).join("");
    OA_el("grid").querySelectorAll("[data-open]").forEach(function(b){
      b.addEventListener("click", function(){ openModal(list[parseInt(b.getAttribute("data-open"),10)]); });
    });
  }
  function radarSVG(st){
    var maxes = {hp1:0,atk1:0,armor1:0,mr1:0,mana1:0,mspeed:0};
    Object.keys(window.OA_STATS || {}).forEach(function(k){
      var x = OA_STATS[k];
      Object.keys(maxes).forEach(function(mk){ var v = parseFloat(x[mk])||0; if (v > maxes[mk]) maxes[mk] = v; });
    });
    var axes = [["hp1","HP"],["atk1","Атака"],["armor1","Броня"],["mr1","М.защита"],["mana1","Мана"],["mspeed","Скорость"]];
    var cx = 170, cy = 145, R = 100, n = axes.length;
    function pt(i, f){ var a = -Math.PI/2 + i*2*Math.PI/n; return [ (cx+Math.cos(a)*R*f).toFixed(1), (cy+Math.sin(a)*R*f).toFixed(1) ]; }
    var grid = "";
    [0.25,0.5,0.75,1].forEach(function(f){ grid += '<polygon points="'+axes.map(function(_,i){return pt(i,f).join(",");}).join(" ")+'" fill="none" stroke="#263257" stroke-width="1"/>'; });
    var spokes = axes.map(function(a,i){ var p=pt(i,1), lab=pt(i,1.24); return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'" stroke="#263257"/><text x="'+lab[0]+'" y="'+lab[1]+'" text-anchor="middle" font-size="11" fill="#9aa7c7">'+a[1]+'</text>'; }).join("");
    var poly = axes.map(function(a,i){ var v=(parseFloat(st[a[0]])||0)/(maxes[a[0]]||1); return pt(i,Math.min(1,v)).join(","); }).join(" ");
    var dots = axes.map(function(a,i){ var v=(parseFloat(st[a[0]])||0)/(maxes[a[0]]||1); var p=pt(i,Math.min(1,v)); return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" fill="#ff5d8f"/>'; }).join("");
    return '<svg viewBox="0 0 340 300" style="width:100%;max-width:360px;display:block;margin:10px auto 2px" role="img" aria-label="Паутинка базовых статов">'+grid+spokes+'<polygon points="'+poly+'" fill="rgba(255,93,143,.30)" stroke="#ff5d8f" stroke-width="2"/>'+dots+'</svg><p class="note center">Паутинка статов 1 уровня относительно лучших в ростере</p>';
  }
  function openModal(s){
    var st = (window.OA_STATS || {})[s.name];
    var laneNotes = s.lanes.map(function(l){ return "<p><b>"+OA_esc(l)+":</b> "+OA_esc(OA.LANE_NOTE[l]||"")+"</p>"; }).join("");
    var portrait = window.OA_PORTRAITS && OA_PORTRAITS[s.name];
    var statRows = st ? (radarSVG(st) + [
      ["Здоровье", st.hp1, st.hp18], ["Мана", st.mana1, st.mana18], ["Атака", st.atk1, st.atk18],
      ["Скорость атаки", st.aspeed, st.aspeed18], ["Броня", st.armor1, st.armor18],
      ["Сопр. магии", st.mr1, st.mr18], ["Скорость бега", st.mspeed, st.mspeed]
    ].map(function(r){ return '<div class="kv"><span>'+r[0]+'</span><b>'+r[1]+' → '+r[2]+'</b></div>'; }).join("")) : '<p class="note">Статы уточняются по источнику.</p>';
    var skillsHtml = st && st.skills && st.skills.length ? '<h4 style="margin:20px 0 4px">Умения — названия, описания и цифры с Shikigami Index</h4>' + st.skills.map(function(sk){ return '<div class="skill-line"><div class="skill-key2">'+OA_esc(sk.k)+'</div><p style="margin:0">'+OA_esc(sk.t)+'</p></div>'; }).join("") : '';
    var buildsHtml = "";
    var bsets = (window.OA_BUILDS || {})[s.name];
    if (bsets && bsets.length) {
      buildsHtml = '<h4 style="margin:20px 0 8px">Рекомендуемые сборки — предметы для покупки</h4>' + bsets.map(function(b){
        return '<div style="margin-bottom:14px"><div class="kv"><span>'+OA_esc(b.name)+'</span><b>'+b.total+' золота</b></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' + b.items.map(function(it){
          var ic = (window.OA_ITEM_ICONS || {})[it];
          return '<span class="stat-chip" style="display:inline-flex;align-items:center;gap:7px;padding:5px 10px 5px 6px">' + (ic ? '<img src="'+ic+'" alt="" style="width:26px;height:26px;border-radius:7px;object-fit:cover">' : '') + OA_esc(it) + '</span>';
        }).join("") + '</div></div>';
      }).join("");
    }
    OA_el("modalBody").innerHTML =
      (portrait ? '<img class="modal-portrait-wide" src="'+portrait+'" alt="'+OA_esc(s.name)+'">' : '') +
      '<h3 style="margin:0 0 6px">'+OA_esc(s.name)+'</h3>' +
      '<span class="tag gold">'+s.rarity+'</span>'+s.roles.map(function(x){return '<span class="tag">'+OA_esc(x)+'</span>';}).join("")+s.lanes.map(function(x){return '<span class="tag pink">'+OA_esc(x)+'</span>';}).join("")+
      '<p class="mt">'+OA_esc(OA.ROLE_NOTE[s.roles[0]])+'</p>'+ laneNotes +
      '<h4 style="margin:18px 0 6px">Базовые статы · уровень 1 → 18</h4>' + statRows + skillsHtml + buildsHtml +
      '<p class="note mt">Статы, умения и цифры — Shikigami Index (фанатский справочник), роли и линии — официальный сайт NetEase. Сверяй с текущим патчем в игре.</p>'+
      '<p><a href="https://onmyojiarena.co.in/shikigami/" target="_blank" rel="noopener">Открыть шикигами в Shikigami Index →</a> · '+
      '<a href="planner.html">Поставить на тактическую доску →</a></p>';
    OA_el("modalBack").classList.add("open");
  }
  OA_el("q").addEventListener("input", function(){ state.q=this.value; render(); });
  OA_el("sort").addEventListener("change", function(){ state.sort=this.value; render(); });
  OA_el("modalClose").addEventListener("click", function(){ OA_el("modalBack").classList.remove("open"); });
  OA_el("modalBack").addEventListener("click", function(e){ if (e.target===this) this.classList.remove("open"); });
  document.addEventListener("keydown", function(e){ if (e.key==="Escape") OA_el("modalBack").classList.remove("open"); });
  renderChips(); render();
})();
