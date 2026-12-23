/* Common helpers: navigation, reveal animations, toast, shared SVG map background. */
(function(){
  "use strict";
  var path = location.pathname.replace(/\\/g,"/").split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(function(a){
    var href = a.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) a.classList.add("active");
  });
  var burger = document.querySelector(".burger"), nav = document.querySelector(".nav");
  if (burger && nav) {
    function menu(open){
      nav.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    }
    burger.addEventListener("click", function(){menu(!nav.classList.contains("open"));});
    document.addEventListener("click", function(e){if(!burger.contains(e.target)) menu(false);});
    document.addEventListener("keydown", function(e){
      if(e.key==="Escape" && nav.classList.contains("open")){menu(false);burger.focus();}
    });
    const current=nav.querySelector(".active");
    if (current) current.setAttribute("aria-current","page");
  }

  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  }, {threshold:.08}) : null;
  function watchRv(root){
    (root.querySelectorAll ? root.querySelectorAll(".rv") : []).forEach(function(el){ io ? io.observe(el) : el.classList.add("in"); });
    if (root.classList && root.classList.contains("rv")){ io ? io.observe(root) : root.classList.add("in"); }
  }
  watchRv(document);
  /* Cards injected by page scripts after this file loads must also animate in. */
  if (io && window.MutationObserver){
    new MutationObserver(function(muts){
      muts.forEach(function(m){ m.addedNodes.forEach(function(n){ if (n.nodeType===1) watchRv(n); }); });
    }).observe(document.body, {childList:true, subtree:true});
    setTimeout(function(){ document.querySelectorAll(".rv:not(.in)").forEach(function(el){ el.classList.add("in"); }); }, 900);
  }

  window.OA_showToast = function(msg){
    var t = document.querySelector(".toast");
    if (!t){ t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove("show"); }, 2600);
  };
  window.OA_fmt = function(sec){
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec/60), s = sec%60;
    return (m<10?"0":"")+m+":"+(s<10?"0":"")+s;
  };
  window.OA_el = function(id){ return document.getElementById(id); };
  window.OA_esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

  /* Shared stylised map background (own diagram, NOT a game screenshot).
     Marker coordinates come from OA.MAP_POINTS / OA.TURRETS (% of source map). */
  window.OA_mapBG = function(){
    var T = (window.OA && OA.TURRETS) || [];
    var tur = T.map(function(p){
      var c = p[2]===1 ? "#4da3ff" : "#ff6b6b";
      return '<circle cx="'+(p[0]*10)+'" cy="'+(p[1]*10)+'" r="9" fill="'+c+'" fill-opacity=".85" stroke="#0a0e1a" stroke-width="3"/>';
    }).join("");
    if (window.OA_REAL_MAP) {
      var lanes = '<path d="M145 145 L219 219 L328 192 L462 180 L654 195 L808 346 L820 538 L808 672 L780 780 L855 855" fill="none" stroke="#e8a33d" stroke-opacity=".5" stroke-width="5" stroke-dasharray="11 9" stroke-linejoin="round"/>'+
      '<path d="M145 145 L219 219 L192 328 L180 462 L192 654 L346 805 L538 820 L672 808 L780 780 L855 855" fill="none" stroke="#e8a33d" stroke-opacity=".5" stroke-width="5" stroke-dasharray="11 9" stroke-linejoin="round"/>'+
      '<path d="M145 145 L282 282 L371 347 L423 448 L577 552 L629 653 L718 718 L855 855" fill="none" stroke="#e8a33d" stroke-opacity=".5" stroke-width="5" stroke-dasharray="11 9" stroke-linejoin="round"/>';
      return '<image href="'+OA_REAL_MAP+'" x="0" y="0" width="1000" height="1000" preserveAspectRatio="none"/>'+lanes+tur;
    }
    return ''+
    '<rect x="0" y="0" width="1000" height="1000" fill="#0e1730"/>'+
    '<rect x="500" y="0" width="500" height="500" fill="#3fd4c0" fill-opacity=".05"/>'+
    '<rect x="0" y="500" width="500" height="500" fill="#3fd4c0" fill-opacity=".05"/>'+
    '<rect x="0" y="0" width="500" height="500" fill="#ff5d8f" fill-opacity=".045"/>'+
    '<rect x="500" y="500" width="500" height="500" fill="#ff5d8f" fill-opacity=".045"/>'+
    '<polygon points="230,770 770,230 890,350 350,890" fill="#2e9fd8" fill-opacity=".16" stroke="#3fd4c0" stroke-opacity=".45" stroke-width="3" stroke-dasharray="14 10"/>'+
    '<path d="M145 145 L219 219 L328 192 L462 180 L654 195 L808 346 L820 538 L808 672 L780 780 L855 855" fill="none" stroke="#9db4e8" stroke-opacity=".5" stroke-width="16" stroke-linejoin="round"/>'+
    '<path d="M145 145 L219 219 L192 328 L180 462 L192 654 L346 805 L538 820 L672 808 L780 780 L855 855" fill="none" stroke="#9db4e8" stroke-opacity=".5" stroke-width="16" stroke-linejoin="round"/>'+
    '<path d="M145 145 L282 282 L371 347 L423 448 L577 552 L629 653 L718 718 L855 855" fill="none" stroke="#d9b26a" stroke-opacity=".55" stroke-width="16" stroke-linejoin="round"/>'+
    tur+
    '<rect x="95" y="95" width="100" height="100" rx="16" transform="rotate(45 145 145)" fill="#4da3ff" fill-opacity=".28" stroke="#4da3ff" stroke-width="3"/>'+
    '<rect x="805" y="805" width="100" height="100" rx="16" transform="rotate(45 855 855)" fill="#ff6b6b" fill-opacity=".28" stroke="#ff6b6b" stroke-width="3"/>'+
    '<circle cx="611" cy="388" r="34" fill="#ff5d8f" fill-opacity=".22" stroke="#ff8fb0" stroke-width="3"/>'+
    '<circle cx="374" cy="626" r="34" fill="#ff5d8f" fill-opacity=".22" stroke="#ff8fb0" stroke-width="3"/>'+
    '<text x="500" y="58" text-anchor="middle" font-size="26" font-weight="700" fill="#7f93bd" letter-spacing="4">ВЕРХНЯЯ ЛИНИЯ · РЕКА · ЛЕС</text>'+
    '<text x="62" y="500" text-anchor="middle" font-size="24" font-weight="700" fill="#7f93bd" transform="rotate(-90 62 500)" letter-spacing="3">БОКОВАЯ ЛИНИЯ</text>'+
    '<text x="145" y="150" text-anchor="middle" font-size="22" font-weight="800" fill="#cfe4ff">БАЗА 1</text>'+
    '<text x="855" y="860" text-anchor="middle" font-size="22" font-weight="800" fill="#ffd9d9">БАЗА 2</text>'+
    '<text x="611" y="345" text-anchor="middle" font-size="21" font-weight="800" fill="#ffb3cc">KRAKEN / NEN</text>'+
    '<text x="374" y="583" text-anchor="middle" font-size="21" font-weight="800" fill="#ffb3cc">SERPENT</text>'+
    '<text x="500" y="508" text-anchor="middle" font-size="20" font-weight="700" fill="#d9b26a">МИД</text>';
  };
})();
