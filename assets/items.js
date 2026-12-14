(function(){
  "use strict";
  var state = {type:"All", q:"", sort:"name"};
  var types = ["All"];
  OA.ITEMS.forEach(function(i){ if (types.indexOf(i.t)<0) types.push(i.t); });
  function renderChips(){
    OA_el("typeChips").innerHTML = types.map(function(t){
      return '<button class="chip'+(state.type===t?" on":"")+'" data-t="'+OA_esc(t)+'">'+OA_esc(t==="All"?"Все типы":t)+'</button>';
    }).join("");
    OA_el("typeChips").querySelectorAll("button").forEach(function(b){
      b.addEventListener("click", function(){ state.type=b.getAttribute("data-t"); renderChips(); render(); });
    });
  }
  function render(){
    var q = state.q.trim().toLowerCase();
    var list = OA.ITEMS.filter(function(i){
      if (state.type!=="All" && i.t!==state.type) return false;
      if (q && (i.n+" "+i.t+" "+i.tier).toLowerCase().indexOf(q)<0) return false;
      return true;
    });
    if (state.sort==="name") list.sort(function(a,b){return a.n.localeCompare(b.n);});
    if (state.sort==="cheap") list.sort(function(a,b){return a.price-b.price;});
    if (state.sort==="exp") list.sort(function(a,b){return b.price-a.price;});
    OA_el("count").textContent = "Показано "+list.length+" из "+OA.ITEMS.length+" (полный магазин источника — 163)";
    OA_el("grid").innerHTML = list.length ? list.map(function(i){
      return '<article class="card rv in"><span class="tag gold">'+i.price+' монет</span><span class="tag">'+OA_esc(i.t)+'</span><span class="tag gray">'+OA_esc(i.tier)+'</span>'+
        '<div class="item-head">' + ((window.OA_ITEM_ICONS && OA_ITEM_ICONS[i.n]) ? '<img class="item-img" src="'+OA_ITEM_ICONS[i.n]+'" alt="'+OA_esc(i.n)+'">' : '') + '<h3>'+OA_esc(i.n)+'</h3></div>'+
        i.stats.map(function(s){ return '<div class="kv"><span>Стат</span><b>'+OA_esc(s)+'</b></div>'; }).join("")+
        (i.fx ? '<p class="mt">'+OA_esc(i.fx)+'</p>' : "")+'</article>';
    }).join("") : '<div class="card"><h3>Ничего не нашлось</h3><p>Попробуй другой запрос или тип предмета.</p></div>';
  }
  OA_el("q").addEventListener("input", function(){ state.q=this.value; render(); });
  OA_el("sort").addEventListener("change", function(){ state.sort=this.value; render(); });
  renderChips(); render();
})();
