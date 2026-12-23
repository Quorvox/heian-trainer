(function(){
  "use strict";
  const icons={
    "Kraken":"kraken","Nen":"nen","Sougenbi":"serpent","Serpent Priestess":"serpent",
    "Wind Kirin":"Wind Kirin / Water Kirin","Water Kirin":"Wind Kirin / Water Kirin",
    "Red Daruma":"Red Daruma / Golden Daruma","Golden Daruma":"Red Daruma / Golden Daruma"
  };
  OA.effects={
    Kraken:"Каждый заряд даёт команде 5% к атаке и силе умений. Следующая обычная атака наносит дополнительный магический урон.",
    Nen:"Даёт 100 брони и сопротивления магии, а атаки поджигают врагов чистым уроном. Зелье позволяет один раз возродиться.",
    Sougenbi:"Восстанавливает 1,5% потерянного здоровья в секунду и наносит дополнительный чистый урон башням. Бонус к скорости движения 20% снижается в бою.",
    "Serpent Priestess":"С каждым уровнем физический и магический урон босса увеличивается на 1%. Сначала проверь подходы к яме и позицию вражеского лесника.",
    "Wind Kirin":"Ускоряет передвижение. Атаки наносят дополнительный урон и замедляют. Урон по монстрам выше на 10%, удары по ним восстанавливают ману.",
    "Water Kirin":"Восстанавливает здоровье вне боя. Первая атака лечит, а избыток лечения превращает в щит. Урон по монстрам выше на 10%, удары по ним восстанавливают ману.",
    "Lantern Ghost":"Появляется один раз. Время и запас здоровья зависят от позиции на карте.",
    "Red Daruma":"Удобная точка для проверки подхода к боссу со стороны реки.",
    "Golden Daruma":"Сверь время с соседним лагерем и запланируй выход к реке.",
    "Parasite":"Перед заходом проверь, где вражеский лесник. Рядом есть выход к боковой линии.",
    "Red Imp":"Из центра леса удобно сместиться на среднюю линию или помочь на реке.",
    "Large Nurikabe":"Заранее реши, успеваешь ли ты зачистить лагерь до драки за речную цель.",
    "Umbrella":"Сравни путь до ближайшего Кирина и до линии, где нужна помощь."
  };
  OA.mobImage=(p,e=p.entities[0])=>OA_MOB_ICONS[({Turrets:"Turret",Bases:"Base",Minions:"Minion"})[p.k]||icons[e.name]||e.name];
  OA.sideName=p=>["Общая зона","Синяя сторона","Красная сторона"][p.side];
  OA.entityFacts=e=>{
    const row=(k,v)=>`<div class="kv"><span>${k}</span><b>${v}</b></div>`;
    const range=x=>x.fixed??(x.min!=null?(x.min===x.max?x.min:`${x.min}–${x.max}`):`${x.lv1}${x.per_lv?` (+${x.per_lv} за ур.)`:""}`);
    return (e.first!=null?row("Появление",OA_fmt(e.first))+row("Возврат",e.respawn?OA_fmt(e.respawn):"Однократно"):"")+
      (e.end?row("Уходит",OA_fmt(e.end)):"")+
      [["hp","Здоровье"],["atk","Атака"],["gold","Золото"],["exp","Опыт"]].map(([key,title])=>e[key]?row(title,range(e[key])):"").join("")+
      (OA.effects[e.name]?`<p>${OA.effects[e.name]}</p>`:"");
  };
  OA.routes=[
    {name:"К Kraken",steps:["Wind Kirin","Large Nurikabe","Red Imp","Kraken"]},
    {name:"К Sougenbi",steps:["Water Kirin","Umbrella","Parasite","Sougenbi"]}
  ];
  OA.routePoints=(route,side)=>route.steps.map(name=>OA.field.find(p=>(p.side===side||p.k==="Bosses")&&p.entities[0].name===name));
})();
