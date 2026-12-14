(function(){
  "use strict";
  /* falling sakura petals in hero */
  var box = OA_el("petals");
  if (box){
    for (var i=0;i<14;i++){
      var p = document.createElement("span"); p.className = "petal";
      p.style.left = (5 + Math.random()*90) + "%";
      p.style.top = (-20 - Math.random()*80) + "px";
      p.style.animationDuration = (7 + Math.random()*8) + "s";
      p.style.animationDelay = (-Math.random()*10) + "s";
      var s = 8 + Math.random()*8; p.style.width = s+"px"; p.style.height = (s*1.3)+"px";
      box.appendChild(p);
    }
  }
  OA_el("statShiki").textContent = OA.SHIKIGAMI.length + "+";
  OA_el("statItems").textContent = OA.ITEMS.length;
  OA_el("statCamps").textContent = OA.CAMPS.length + OA.BOSSES.length;

  /* preview shikigami */
  var names = ["Ubume","Ootengu","Yasha","Kaguya","Tamamonomae","Onikiri"];
  OA_el("preview").innerHTML = names.map(function(n){
    var s = OA.byName(n); if (!s) return "";
    var st = (window.OA_STATS || {})[s.name];
    var portrait = window.OA_PORTRAITS && OA_PORTRAITS[s.name];
    var banner = portrait ? '<img class="shiki-banner" src="'+portrait+'" alt="'+OA_esc(s.name)+'">' : '<div class="shiki-banner-fallback av-'+s.roles[0]+'">'+OA_esc(OA.initials(s.name))+'</div>';
    var chips = st ? '<div class="stat-chips"><span class="stat-chip">HP <b>'+st.hp1+'</b></span><span class="stat-chip">Атака <b>'+st.atk1+'</b></span><span class="stat-chip">Броня <b>'+st.armor1+'</b></span></div>' : '';
    return '<article class="card shiki-card2 rv">' + banner +
      '<div class="shiki-card-body"><h3 style="margin:0 0 6px">'+OA_esc(s.name)+'</h3><span class="tag gold">'+s.rarity+'</span><span class="tag">'+OA_esc(s.roles.join(" / "))+'</span>' +
      s.lanes.map(function(x){return '<span class="tag pink">'+OA_esc(x)+'</span>';}).join("")+
      '<p style="margin-top:10px">'+OA_esc(OA.ROLE_NOTE[s.roles[0]])+'</p>'+ chips +
      '<a class="btn small ghost" href="shikigami.html">Все шикигами →</a></div></article>';
  }).join("");

  /* ---- match clock / boss timers ---- */
  var elapsed = 0, running = false, lastTs = 0, killed = {}; /* killed: key -> elapsed at kill */
  var clockEl = OA_el("clock"), evBox = OA_el("events"), speedEl = OA_el("speed");
  var EV = OA.TIMELINE.map(function(e,i){
    var key = i===1 ? "kraken" : (i===4 ? "serpent" : (i===6 ? "nen" : null));
    return {t:e.t, sec:e.sec, label:e.label, key:key, dur: key ? OA.RESPAWN[key] : 0};
  });
  function render(){
    clockEl.textContent = OA_fmt(elapsed);
    evBox.innerHTML = EV.map(function(e){
      var left = e.sec - elapsed, cls = "", state = "";
      if (left <= 0){
        state = '<span class="tag teal">на карте</span>';
        if (e.key && killed[e.key] != null){
          var rl = killed[e.key] + e.dur - elapsed;
          state = rl > 0 ? '<span class="tag red pulse">респ. через '+OA_fmt(rl)+'</span>' : '<span class="tag teal">снова на карте</span>';
          if (rl <= 0) delete killed[e.key];
        }
      } else if (left <= 30){ cls = " soon"; state = '<span class="tag pink pulse">через '+OA_fmt(left)+'</span>'; }
      else state = '<span class="tag gray">через '+OA_fmt(left)+'</span>';
      var btn = (e.key && left <= 0) ? '<button class="btn small ghost" data-kill="'+e.key+'">Убит — стартовать респ.</button>' : "";
      return '<div class="tcard'+cls+'"><div class="note">'+e.t+'</div><div class="big" style="font-size:24px;margin:4px 0 8px">'+OA_esc(e.label)+'</div>'+state+'<div class="mt">'+btn+'</div></div>';
    }).join("");
    evBox.querySelectorAll("[data-kill]").forEach(function(b){
      b.addEventListener("click", function(){
        killed[b.getAttribute("data-kill")] = elapsed;
        OA_showToast("Таймер респауна запущен");
        render();
      });
    });
  }
  function tick(ts){
    if (!running) return;
    if (lastTs) elapsed += ((ts-lastTs)/1000) * parseFloat(speedEl.value);
    lastTs = ts; render();
    requestAnimationFrame(tick);
  }
  OA_el("btnStart").addEventListener("click", function(){
    running = !running; lastTs = 0;
    this.textContent = running ? "Пауза" : "Старт матча";
    this.classList.toggle("teal", running);
    if (running) requestAnimationFrame(tick);
  });
  OA_el("btnReset").addEventListener("click", function(){
    elapsed = 0; killed = {}; render(); OA_showToast("Часы матча сброшены");
  });
  speedEl.addEventListener("change", function(){ lastTs = 0; });
  render();

  /* timeline table */
  OA_el("timeline").innerHTML =
    '<table class="list"><tr><th>Время матча</th><th>Что появляется</th><th>Респаун</th></tr>' +
    OA.TIMELINE.map(function(e){
      var resp = "—";
      if (e.label.indexOf("Kraken в пите") > -1) resp = "4:30 (Kraken)";
      if (e.label.indexOf("Serpent") > -1) resp = "5:00";
      if (e.label.indexOf("Nen") > -1) resp = "5:00";
      if (e.label.indexOf("лагеря") > -1 && e.t === "00:30") resp = "2:00";
      if (e.label.indexOf("Parasite") > -1 && e.t === "04:00") resp = "4:00";
      return "<tr><td><b>"+e.t+"</b></td><td>"+OA_esc(e.label)+"</td><td>"+resp+"</td></tr>";
    }).join("") + "</table>";
})();
