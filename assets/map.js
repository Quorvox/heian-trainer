(function(){
  "use strict";
  var svg = OA_el("mapSvg"), markersG = null, filter = "All", selected = -1;
  var points = OA.MAP_POINTS.slice();
  OA.TURRETS.forEach(function(t, i){
    points.push({k:"Turrets", n:(Math.abs(t[0]-21.95)<0.01&&Math.abs(t[1]-21.95)<0.01)||(Math.abs(t[0]-78.05)<0.01&&Math.abs(t[1]-78.05)<0.01) ? "Башня-ингибитор" : "Башня", u:t[0], v:t[1], side:t[2], turret:i});
  });

  function color(p){
    if (p.k==="Bosses") return "#ff5d8f";
    if (p.k==="Jungle") return p.side===1 ? "#3fd4c0" : (p.side===2 ? "#3fd4c0" : "#d9b26a");
    if (p.k==="Bases") return p.side===1 ? "#4da3ff" : "#ff6b6b";
    return p.side===1 ? "#4da3ff" : "#ff6b6b"; /* turrets */
  }
  function radius(p){ return p.k==="Bosses" ? 20 : (p.k==="Bases" ? 18 : (p.k==="Turrets" ? 10 : 12)); }

  function renderMarkers(){
    var html = "";
    points.forEach(function(p, i){
      if (filter!=="All" && p.k!==filter) return;
      var x = p.u*10, y = p.v*10, c = color(p), sel = (i===selected) ? ' stroke="#fff" stroke-width="4"' : ' stroke="#0a0e1a" stroke-width="3"';
      var rr = Math.max(radius(p), p.k==="Turrets" ? 13 : 16);
      var icon = null;
      if (window.OA_MOB_ICONS) {
        if (p.k==="Bosses") icon = OA_MOB_ICONS[p.boss] || OA_MOB_ICONS.kraken;
        else if (p.k==="Turrets") icon = OA_MOB_ICONS.Turret;
        else if (p.k==="Bases") icon = OA_MOB_ICONS.Base;
        else if (p.k==="Jungle") { var cc = campFor(p); if (cc) icon = OA_MOB_ICONS[cc.n]; }
      }
      var label = (p.k==="Bosses" || i===selected) ? '<text x="'+x+'" y="'+(y+rr+18)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff" stroke="#0a0e1a" stroke-width="4" paint-order="stroke">'+OA_esc(p.n)+'</text>' : "";
      var pulse = p.k==="Bosses" ? '<circle cx="'+x+'" cy="'+y+'" r="30" fill="none" stroke="'+c+'" stroke-width="2" opacity=".55"><animate attributeName="r" values="24;38;24" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;.05;.55" dur="2.2s" repeatCount="indefinite"/></circle>' : "";
      var clipId = "mkcp" + i;
      html += '<g class="marker'+(i===selected?" sel":"")+'" data-i="'+i+'" tabindex="0" role="button" aria-label="'+OA_esc(p.n)+'">'+pulse+
        '<circle class="core" cx="'+x+'" cy="'+y+'" r="'+rr+'" fill="'+c+'" fill-opacity=".92"'+sel+'/>'+
        (icon ? '<clipPath id="'+clipId+'"><circle cx="'+x+'" cy="'+y+'" r="'+(rr-2)+'"/></clipPath><image href="'+icon+'" x="'+(x-rr+2)+'" y="'+(y-rr+2)+'" width="'+((rr-2)*2)+'" height="'+((rr-2)*2)+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+clipId+')"/>' : '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#0a0e1a"/>')+label+'</g>';
    });
    markersG.innerHTML = html;
    markersG.querySelectorAll(".marker").forEach(function(g){
      var i = parseInt(g.getAttribute("data-i"),10);
      g.addEventListener("click", function(){ select(i, false); });
      g.addEventListener("keydown", function(e){ if (e.key==="Enter"||e.key===" "){ e.preventDefault(); select(i, false); } });
    });
  }

  function sideName(p){ return p.side===1 ? "сторона Базы 1 (верх-лево)" : (p.side===2 ? "сторона Базы 2 (низ-право)" : "общая / река"); }
  function campFor(p){
    return OA.CAMPS.find(function(c){
      var names = p.n.split("/").map(function(x){return x.trim().toLowerCase();});
      return names.some(function(n){ return c.n.toLowerCase().indexOf(n)>=0 || n.indexOf(c.n.toLowerCase().split(" ")[0])>=0; });
    });
  }
  function kv(k,v){ return '<div class="kv"><span>'+k+'</span><b>'+v+'</b></div>'; }

  function select(i, scrollTop){
    selected = i;
    var p = points[i]; if (!p) return;
    var h = '<span class="tag pink">'+OA_esc(p.k)+'</span><h3 style="margin:10px 0 4px;font-size:26px">'+OA_esc(p.n)+'</h3>';
    var infoIcon = null;
    if (p.k==="Bosses" && window.OA_MOB_ICONS) infoIcon = OA_MOB_ICONS[p.boss] || OA_MOB_ICONS.kraken;
    if (p.k==="Jungle" && window.OA_MOB_ICONS) { var cc0 = campFor(p); if (cc0) infoIcon = OA_MOB_ICONS[cc0.n]; }
    if (infoIcon) h += '<img class="map-info-img" src="'+infoIcon+'" alt="'+OA_esc(p.n)+'">';
    h += kv("Сторона", sideName(p)) + kv("Координаты на схеме", p.u+"% / "+p.v+"%");
    if (p.k==="Bosses"){
      var b = OA.BOSSES.find(function(x){ return x.id===p.boss; });
      if (b){
        h += kv("Первый спавн", b.first) + kv("Респаун", b.respawn) + (b.extra?kv("Дополнительно", b.extra):"") + kv("HP босса", b.hp);
        h += "<p class='mt'>"+b.fx.map(function(x){return "• "+OA_esc(x);}).join("<br>")+"</p>";
        h += "<p><b>Тренерская подсказка:</b> "+OA_esc(b.tip)+"</p>";
      }
    } else if (p.k==="Jungle"){
      var c = campFor(p);
      if (c){
        h += kv("Точка леса", c.pt) + kv("Когда появляется", c.when) + kv("HP лагеря", c.hp);
        h += "<p class='mt'>"+OA_esc(c.fx)+"</p>";
      }
      h += "<p class='note'>Лагерь зеркален на обеих половинах карты, кроме общих речных точек (Lantern Ghost, Daruma).</p>";
    } else if (p.k==="Turrets"){
      h += kv("Тип", p.n.indexOf("ингибитор")>-1 ? "Ингибиторный ряд" : "Линейная башня");
      h += "<p class='mt'>Башни стоят на трёх линиях: две боковые идут от каждой базы вокруг карты, третья — диагональная мид-линия. Всего на карте 20 точек башен.</p>";
    } else if (p.k==="Bases"){
      h += "<p class='mt'>Точка возрождения и фонтан команды. Отсюда стартуют все маршруты лесника: ближайшие лагеря — Umbrella и Кирины своей половины.</p>";
    }
    h += '<p class="mt"><a href="jungle.html">Подробнее про лес и боссов →</a> · <a href="planner.html">Отметить на тактической доске →</a></p>';
    OA_el("info").innerHTML = h;
    renderMarkers(); renderListActive();
    if (scrollTop) OA_el("info").scrollIntoView({behavior:"smooth", block:"nearest"});
  }

  function renderList(){
    var rows = points.map(function(p,i){
      return '<tr data-row="'+i+'" style="cursor:pointer"><td>'+OA_esc(p.k)+'</td><td><b>'+OA_esc(p.n)+'</b></td><td>'+sideName(p)+'</td><td>'+p.u+'% / '+p.v+'%</td></tr>';
    }).join("");
    OA_el("pointList").innerHTML = '<table class="list"><tr><th>Тип</th><th>Точка</th><th>Сторона</th><th>Координаты</th></tr>'+rows+'</table>';
    OA_el("pointList").querySelectorAll("[data-row]").forEach(function(tr){
      tr.addEventListener("click", function(){ select(parseInt(tr.getAttribute("data-row"),10), true); });
    });
  }
  function renderListActive(){
    OA_el("pointList").querySelectorAll("tr").forEach(function(tr){
      var on = parseInt(tr.getAttribute("data-row"),10)===selected;
      tr.style.background = on ? "rgba(255,93,143,.12)" : "";
    });
  }

  svg.innerHTML = OA_mapBG() + '<g id="markers"></g>';
  /* zoom карты: колёсико к курсору + кнопки */
  var mapView = {x:0, y:0, w:1000};
  function applyMapView(){ svg.setAttribute("viewBox", mapView.x+" "+mapView.y+" "+mapView.w+" "+mapView.w); }
  function zoomMap(factor, cx, cy){
    var nw = Math.max(200, Math.min(1000, mapView.w*factor));
    var ratio = nw/mapView.w;
    mapView.x = cx - (cx-mapView.x)*ratio;
    mapView.y = cy - (cy-mapView.y)*ratio;
    mapView.w = nw;
    mapView.x = Math.max(0, Math.min(1000-mapView.w, mapView.x));
    mapView.y = Math.max(0, Math.min(1000-mapView.w, mapView.y));
    applyMapView();
  }
  function svgPt(evt){ var pt=svg.createSVGPoint(); pt.x=evt.clientX; pt.y=evt.clientY; var m=svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : {x:500,y:500}; }
  svg.addEventListener("wheel", function(e){ e.preventDefault(); var p=svgPt(e); zoomMap(e.deltaY>0?1.18:0.85, p.x, p.y); }, {passive:false});
  var mzin = OA_el("mapZoomIn"), mzout = OA_el("mapZoomOut"), mzrst = OA_el("mapZoomReset");
  if (mzin) mzin.addEventListener("click", function(){ zoomMap(0.75, mapView.x+mapView.w/2, mapView.y+mapView.w/2); });
  if (mzout) mzout.addEventListener("click", function(){ zoomMap(1.33, mapView.x+mapView.w/2, mapView.y+mapView.w/2); });
  if (mzrst) mzrst.addEventListener("click", function(){ mapView = {x:0,y:0,w:1000}; applyMapView(); });
  var panM = null;
  svg.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  svg.addEventListener("pointerdown", function(e){
    if (e.button !== 2 && e.button !== 1) return;
    panM = {cx:e.clientX, cy:e.clientY, vx:mapView.x, vy:mapView.y, w:mapView.w, rectW:svg.getBoundingClientRect().width};
  });
  svg.addEventListener("pointermove", function(e){
    if (!panM) return;
    var scM = panM.w / panM.rectW;
    mapView.x = Math.max(0, Math.min(1000-mapView.w, panM.vx - (e.clientX-panM.cx)*scM));
    mapView.y = Math.max(0, Math.min(1000-mapView.w, panM.vy - (e.clientY-panM.cy)*scM));
    applyMapView();
  });
  ["pointerup","pointercancel"].forEach(function(ev){ svg.addEventListener(ev, function(){ panM = null; }); });
  markersG = svg.querySelector("#markers");
  OA_el("filters").querySelectorAll("button").forEach(function(b){
    b.addEventListener("click", function(){
      filter = b.getAttribute("data-f");
      OA_el("filters").querySelectorAll("button").forEach(function(x){ x.classList.toggle("on", x===b); });
      renderMarkers();
    });
  });
  renderList();
  var galBox = OA_el("gallery"), lb = OA_el("lightbox"), lbImg = OA_el("lightboxImg");
  if (galBox && window.OA_GALLERY) {
    galBox.innerHTML = OA_GALLERY.map(function(g,i){ return '<figure style="margin:0;cursor:zoom-in" data-gal="'+i+'"><img class="gallery-img" src="'+g.s+'" alt="'+OA_esc(g.t)+'"><figcaption class="note" style="margin-top:6px">'+OA_esc(g.t)+'</figcaption></figure>'; }).join("");
    galBox.querySelectorAll("[data-gal]").forEach(function(f){
      f.addEventListener("click", function(){ var g = OA_GALLERY[parseInt(f.getAttribute("data-gal"),10)]; if (lb && lbImg){ lbImg.src = g.s; lbImg.alt = g.t; lb.classList.add("open"); } });
    });
  }
  if (lb) lb.addEventListener("click", function(){ lb.classList.remove("open"); });
  var krakenIdx = points.findIndex(function(p){ return p.boss==="kraken"; });
  select(krakenIdx>=0?krakenIdx:0, false);
})();
