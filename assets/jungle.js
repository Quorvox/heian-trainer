(function(){
  "use strict";
  OA_el("bosses").innerHTML = OA.BOSSES.map(function(b){
    var bIcon = (window.OA_BOSS_BANNERS || {})[b.id] || (window.OA_MOB_ICONS || {})[b.id] || (window.OA_MOB_ICONS || {}).kraken;
    return '<article class="card rv" style="border-top:5px solid var(--pink)">'+
      (bIcon ? '<img class="mob-banner" src="'+bIcon+'" alt="'+OA_esc(b.name)+'">' : '')+
      '<span class="tag pink">'+OA_esc(b.sub)+'</span><h3 style="font-size:26px;margin-top:10px">'+OA_esc(b.name)+'</h3>'+
      '<div class="kv"><span>Первый спавн</span><b>'+OA_esc(b.first)+'</b></div>'+
      '<div class="kv"><span>Респаун</span><b>'+OA_esc(b.respawn)+'</b></div>'+
      (b.extra ? '<div class="kv"><span>Окно жизни</span><b>'+OA_esc(b.extra)+'</b></div>' : "")+
      '<div class="kv"><span>Здоровье босса</span><b>'+OA_esc(b.hp)+'</b></div>'+
      '<p class="mt">'+b.fx.map(function(x){return "• "+OA_esc(x);}).join("<br>")+'</p>'+
      '<p><b>Как играть:</b> '+OA_esc(b.tip)+'</p>'+
      '<a class="btn small ghost" href="map.html">Точка на карте →</a> <a class="btn small ghost" href="planner.html">План на доске →</a></article>';
  }).join("");

  OA_el("camps").innerHTML = OA.CAMPS.map(function(c){
    var cIcon = (window.OA_MOB_ICONS || {})[c.n];
    return '<article class="card rv">' +
      '<div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">' + (cIcon ? '<img src="'+cIcon+'" alt="'+OA_esc(c.n)+'" style="width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid var(--gold);flex:none;background:#0d0d0f">' : '') +
      '<div><span class="tag teal">'+OA_esc(c.side)+'</span><h3 style="margin:4px 0 0">'+OA_esc(c.n)+'</h3></div></div>'+
      '<div class="kv"><span>Точка</span><b>'+OA_esc(c.pt)+'</b></div>'+
      '<div class="kv"><span>Появление</span><b>'+OA_esc(c.when)+'</b></div>'+
      '<div class="kv"><span>HP</span><b>'+OA_esc(c.hp)+'</b></div>'+
      '<p class="mt">'+OA_esc(c.fx)+'</p></article>';
  }).join("");

  OA_el("timeline2").innerHTML = OA.TIMELINE.map(function(e){
    return '<div class="kv"><span><b style="color:var(--gold)">'+e.t+'</b> — '+OA_esc(e.label)+'</span></div>';
  }).join("");

  var KEY = "oa_jungle_checklist_v1", boxes = Array.prototype.slice.call(document.querySelectorAll(".chk"));
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    boxes.forEach(function(b,i){ b.checked = !!saved[i]; });
  } catch(e){}
  function upd(){
    var done = boxes.filter(function(b){return b.checked;}).length;
    OA_el("chkStatus").textContent = "Готово к боссу: "+done+" из "+boxes.length+(done===boxes.length ? " — можно начинать драку за пит!" : "");
    try { localStorage.setItem(KEY, JSON.stringify(boxes.map(function(b){return b.checked;}))); } catch(e){}
  }
  boxes.forEach(function(b){ b.addEventListener("change", upd); });
  upd();
})();
