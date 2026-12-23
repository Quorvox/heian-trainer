(function(){
  "use strict";
  const tiles=[
    ["map","Карта",`${OA.field.length} точек`, "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17"],
    ["jungle","Лес и боссы","Таймеры и баффы","M12 2l6 8h-3l6 8H3l6-8H6zM12 18v4"],
    ["planner","Тактика","Расстановка и план","M4 20c1-8 8-2 8-10s6-6 9-6M16 1l5 3-3 5M3 4l5 5m0-5L3 9m12 6 5 5m0-5-5 5"],
    ["items","Предметы",`${OA.ITEMS.length} предметов`,"M3 9l4-6h10l4 6-9 12zM3 9h18M12 21 9 9l3-6 3 6-3 12"],
    ["opl","Лига OPL","Команды и матчи","M6 3h12v5a6 6 0 1 1-12 0zM6 5H2q0 7 6 7m10-7h4q0 7-6 7M12 14v6m-5 1h10"]
  ];
  OA_el("launch").innerHTML=tiles.map(([href,title,note,d])=>`<a href="${href}.html"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg><span><b>${title}</b><small>${note}</small></span></a>`).join("");
  const names=["Yoto Hime","Ootengu","Shiranui","Onikiri","Yasha","Kaguya"];
  OA_el("catalogLink").textContent=`Все ${OA.SHIKIGAMI.length} героев →`;
  OA_el("preview").innerHTML=names.map(n=>`<a href="shikigami.html?hero=${encodeURIComponent(n)}"><img src="${OA_PORTRAITS[n]}" alt=""><b>${n}</b></a>`).join("");
})();
