/* Onmyoji Arena Trainer — data.js
   Sources (checked 2026-12-14):
   - Official NetEase US site roles/lanes: https://www.onmyojiarena.us/
   - Shikigami Index (fan-made reference): https://onmyojiarena.co.in/
     shikigami list (142), map points/timers, items (163)
   - OnmyojiArena Wiki (Fandom): https://onmyojiarena.fandom.com/wiki/List_of_Shikigami
   Trainer ratings below are DEMO estimates for practice boards, not official stats.
*/
window.OA = window.OA || {};
OA.SOURCES = {
  official: "https://www.onmyojiarena.us/",
  index: "https://onmyojiarena.co.in/",
  shikigami: "https://onmyojiarena.co.in/shikigami/",
  map: "https://onmyojiarena.co.in/map/",
  items: "https://onmyojiarena.co.in/items/",
  wiki: "https://onmyojiarena.fandom.com/wiki/List_of_Shikigami"
};

/* name|rarity|roles|lanes  — from Shikigami Index list (core catalog). Full roster: 142 at source. */
OA.SHIKI_RAW = [
"Ubume|SR|Ninja|Top,Jungle","Samurai X|R|Tank,Support|Support","Ootengu|SSR|Mage|Mid",
"Ibaraki Doji|SSR|Samurai|Top,Jungle","Yoto Hime|SSR|Ninja,Samurai|Top,Jungle",
"Kuro Mujou|SR|Samurai|Top,Jungle","Hakuro|SR|Marksman|Bottom","Youko|SR|Marksman|Bottom",
"Ebisu|SR|Support|Support","Yamausagi|R|Support|Support","Shuten Doji|SSR|Samurai|Top,Jungle",
"Vampira|SSR|Tank,Samurai|Top","Susabi|SSR|Mage|Mid","Momiji|SR|Mage|Mid",
"Yuki Onna|SR|Mage|Mid,Support","Hone Onna|SR|Ninja|Jungle","Yasha|SR|Ninja|Jungle",
"Futakuchi|SR|Marksman|Mid,Bottom","Kanko|R|Marksman|Bottom","Ichimokuren|SR|Support|Support",
"Umibozu|SR|Tank,Support|Support","Hannya|SR|Samurai|Top","Karasu Tengu|R|Samurai,Tank|Top,Jungle",
"Enenra|SR|Mage|Mid","Hououga|SR|Tank,Support|Top,Support","Inugami|SR|Samurai|Top,Jungle",
"Kuro|SR|Tank|Top","Kubinashi|R|Marksman|Bottom","Jikikaeru|R|Marksman|Bottom",
"Kaguya|SSR|Support|Support","Kyonshi Imoto|SR|Mage,Ninja|Mid,Jungle",
"Yamawaro|R|Tank,Support|Support,Jungle","Shishio|SR|Samurai|Top,Jungle","Kiyohime|SR|Mage|Mid",
"Hangan|SR|Mage|Mid","Aoandon|SSR|Mage|Mid","Puppeteer|SR|Ninja,Samurai|Jungle",
"Mannendake|SR|Ninja|Top,Jungle","Chin|SR|Marksman|Bottom","Mouba|SR|Tank,Mage|Top,Jungle",
"Itsumade|SR|Ninja|Jungle","Satori|R|Samurai|Top","Tanuki|R|Tank|Top","Ryomen|SSR|Samurai,Tank|Top",
"Kingyo|SR|Mage|Mid","Maestro|SR|Mage|Mid","Shiro Mujou|SR|Mage|Mid","Jorogumo|SR|Samurai,Ninja|Top,Jungle",
"Kyuumei Neko|R|Ninja|Jungle","Kusa|SR|Support|Support","Kyonshi Ani|SR|Tank,Mage|Top",
"Kamaitachi|SR|Samurai,Ninja|Jungle","Aobozu|SR|Samurai,Tank|Top,Jungle","Yumekui|SR|Tank|Jungle,Top",
"Komatsu|SR|Marksman|Bottom","Higanbana|SSR|Mage|Mid","Lord Arakawa|SSR|Mage|Top",
"Momo|SR|Support|Support","Yuki|SR|Samurai|Top,Jungle","Tamamonomae|SSR|Mage|Mid",
"Miketsu|SSR|Marksman|Bottom","Hana|SSR|Support,Mage|Support,Mid","Enma|SSR|Marksman|Bottom",
"Kisei|SR|Mage|Mid","Yamakaze|SR|Ninja|Jungle","Shiro|SR|Mage|Mid","Hiyoribou|SR|Support|Support",
"Oitsuki|SR|Mage|Mid","Shouzu|R|Support|Support","Kosodenote|R|Ninja,Samurai|Jungle",
"Inuyasha|SSR|Samurai|Top","Sesshomaru|SSR|Ninja|Jungle","Kikyo|SSR|Marksman|Bottom",
"Onikiri|SSR|Ninja|Jungle","Menreiki|SSR|Mage|Mid","Hakuzosu|SR|Ninja|Jungle",
"Dodomeki|SR|Marksman|Bottom","Bukkuman|SR|Support,Mage|Support","Hako Shoujo|SR|Support|Support",
"Kaoru|SR|Marksman|Bottom","Nekomata|SR|Marksman|Bottom","Zashiki|SR|Tank,Samurai|Top",
"Mushishi|R|Support|Support","Orochi|SSR|Mage|Mid","Ittan-momen|SR|Ninja,Mage|Jungle",
"Jinmenju|SR|Tank|Top","Tesso|R|Marksman|Bottom","Shiranui|SSR|Mage,Ninja|Mid",
"Ootakemaru|SSR|Samurai|Top","Kani Hime|SSR|Tank|Top","Bakekujira|SR|Support|Support",
"Hoshiguma Doji|SR|Ninja,Mage|Jungle,Mid","Aori|SSR|Mage|Mid","Dai Shimei|SSR|Mage|Mid",
"Kainin|SR|Ninja|Jungle","Tenjo Kudari|R|Support|Support","Kujira|SR|Samurai|Top",
"Takiyasha Hime|SSR|Samurai|Top,Jungle","Furi|SR|Samurai,Ninja|Top,Jungle",
"Kamimai|SR|Ninja,Samurai|Jungle","Suzuka Gozen|SSR|Marksman|Bottom,Mid",
"Kidomaru|SSR|Marksman,Ninja|Jungle,Bottom","Sasori|SSR|Ninja|Jungle","Kinnara|SSR|Marksman|Bottom",
"Izaya|SR|Mage|Mid","Senhime|SR|Mage|Mid","Asura|SSR|Samurai|Top","Taishakuten|SSR|Mage|Mid",
"Inryo|SSR|Mage|Top,Mid","Onigiri|SSR|Tank,Samurai|Top","Suzuhime|SR|Mage|Mid",
"Wukong|SSR|Samurai|Jungle,Top","Susanowo|SSR|Samurai|Jungle,Top","Yato no Kami|SSR|Samurai|Top,Jungle",
"Kagura|SSR|Marksman|Bottom","Lana|SR|Mage|Mid","Mahamayuri|SSR|Marksman|Bottom",
"Amaterasu|SSR|Mage|Mid","Izanami|SSR|Mage|Mid","Mio|R|Ninja|Jungle,Mid","Sakura|SR|Marksman|Bottom",
"Rei|SSR|Marksman|Bottom","Jingwei|SSR|Marksman|Bottom"
];
OA.SHIKIGAMI = OA.SHIKI_RAW.map(function(s){
  var p = s.split("|");
  return { name:p[0], rarity:p[1], roles:p[2].split(","), lanes:p[3].split(",") };
});

OA.ROLES = ["Samurai","Mage","Marksman","Ninja","Tank","Support"];
OA.LANES = ["Top","Jungle","Mid","Bottom","Support"];
OA.LANE_RU = {Top:"Верхняя линия", Jungle:"Лесник", Mid:"Мид", Bottom:"Нижняя линия (Marksman)", Support:"Поддержка"};
OA.ROLE_NOTE = {
  Samurai:"Дерётся в упор, выигрывает за счёт темпа и контроля точки. В драфте — костяк верхней линии или второй прыжок в лес.",
  Mage:"Бьёт способностями с дистанции, ломает порядок в реке и перед боссом. Сила команды зависит от позиционки мида.",
  Marksman:"Чистый урон с автоатак на средней/поздней стадии. Нужна защита саппорта и пространство у целей.",
  Ninja:"Подловить одного, забрать цель и выйти. Опасен в речных стычках и при игре вокруг питов боссов.",
  Tank:"Принимает урон на себя, открывает драку и держит фронт. Без танка команде тяжело стоять перед Kraken и Orochi.",
  Support:"Вижн, инициация или спасение союзников. Решает, кто первым увидит врага в реке и в лесу."
};
OA.LANE_NOTE = {
  Top:"Топер держит линию против оппонента и первым приходит на речные цели своей половины.",
  Jungle:"Лесник задаёт темп: первые лагеря 0:30, первый Kraken в 4:00, дальше — Serpent Priestess в 10:00 и Nen в 18:00.",
  Mid:"Мид первым стягивается в реку: без приоритета на средней линии босса забрать трудно.",
  Bottom:"Стрелок наказывает за ошибки в лейне и добивает цели в командных драках.",
  Support:"Саппорт двигается между линиями, ставит вижн и выбирает момент стяжки к объективу."
};

/* DEMO trainer ratings (1-100), deterministic by role + name hash. Not official. */
OA.ROLE_BASE = {
  Samurai:{early:66,team:80,pick:70,push:76,util:50,surv:66},
  Mage:{early:71,team:86,pick:66,push:71,util:66,surv:46},
  Marksman:{early:60,team:81,pick:56,push:86,util:41,surv:41},
  Ninja:{early:76,team:61,pick:91,push:61,util:56,surv:51},
  Tank:{early:61,team:85,pick:55,push:61,util:81,surv:95},
  Support:{early:66,team:81,pick:71,push:46,util:95,surv:71}
};
OA.RATING_KEYS = [["early","Ранняя игра"],["team","Тимфайт"],["pick","Пик-офф"],["push","Пуш"],["util","Утилити"],["surv","Живучесть"]];
OA.ratings = function(sh){
  var base = OA.ROLE_BASE[sh.roles[0]] || OA.ROLE_BASE.Samurai, out = {}, h = 0;
  for (var i=0;i<sh.name.length;i++) h = (h*31 + sh.name.charCodeAt(i)) % 997;
  OA.RATING_KEYS.forEach(function(k,idx){
    var v = base[k[0]] + (((h >> idx*2) % 13) - 6);
    out[k[0]] = Math.max(35, Math.min(98, v));
  });
  return out;
};
OA.initials = function(name){
  var w = name.replace(/[^A-Za-z ]/g,"").split(" ").filter(Boolean);
  if (w.length >= 2) return (w[0][0]+w[1][0]).toUpperCase();
  return name.slice(0,2).toUpperCase();
};
OA.byName = function(name){ return OA.SHIKIGAMI.find(function(x){return x.name===name;}); };

/* Items — stats/prices from Shikigami Index items page (163 total there); core selection. */
OA.ITEMS = [
 {n:"Shuriken",t:"Weapon",tier:"Basic",price:225,stats:["+15% скорость атаки"]},
 {n:"Tachi",t:"Weapon",tier:"Basic",price:230,stats:["+15 атаки"]},
 {n:"Katar",t:"Weapon",tier:"Basic",price:265,stats:["+10% шанс крита"]},
 {n:"Genji Longbow",t:"Weapon",tier:"Intermediate",price:450,stats:["+30% скорость атаки"]},
 {n:"Dragon Gun",t:"Weapon",tier:"Intermediate",price:480,stats:["+20 атаки"],fx:"Thunder: автоатаки раз в 6 с наносят +40 магического урона, может критовать; каждая автоатака срезает 2 с КД эффекта."},
 {n:"Hateful Tachi",t:"Weapon",tier:"Intermediate",price:650,stats:["+30% скорость атаки"],fx:"Suppression: физ. урон снижает лечение врагам на 20% на 2 с."},
 {n:"Feather Bow",t:"Weapon",tier:"Intermediate",price:700,stats:["+20% скорости атаки","+10% крита","+5% скорости бега"]},
 {n:"Hawk Bow",t:"Weapon",tier:"Advanced",price:1750,stats:["+25 атаки","+25% скорости атаки","+25% крита","+5% скорости бега"],fx:"Rising Wind: автоатаки дальних шикигами бьют до 3 целей сразу (-15% урона за каждую). Whistling Leaves: +25 (+7% AD) физ. урона."},
 {n:"Amanozako's Bow",t:"Weapon",tier:"Advanced",price:1900,stats:["+30 атаки","+30% скорости атаки","+25% крита","+7% скорости бега"],fx:"Suppression: -35% лечения врагам на 4 с. Brake: автоатаки замедляют цель."},
 {n:"Kusarigama",t:"Weapon",tier:"Advanced",price:1950,stats:["+80 атаки","+10% КД","+15 пробоя брони"],fx:"Extreme Heart: набирает скорость бега; следующая атака/скилл мили-шикигами — замедление 99% на 1.5 с."},
 {n:"Nature's Glory",t:"Weapon",tier:"Advanced",price:1950,stats:["+80 атаки","+10% КД","+15 пробоя брони"],fx:"Watcher: атаки по врагу с HP ниже 30% наносят доп. физ. урон (КД 10 с)."},
 {n:"Heaven's Thunder",t:"Weapon",tier:"Advanced",price:2000,stats:["+45 атаки","+30% скорости атаки","+25% крита","+5% скорости бега"],fx:"Thunder: цепная молния по 5 целям раз в 9 с; автоатаки по шикигами/монстрам срезают КД."},
 {n:"Tsurumaru",t:"Weapon",tier:"Advanced",price:2100,stats:["+80 атаки","+45% пробоя брони"]},
 {n:"Grass-cutting Sword",t:"Weapon",tier:"Advanced",price:2150,stats:["+50 атаки","+40% скорости атаки","+300 HP","+25% КД","+5% скорости бега"],fx:"Cursed Scar: после скилла следующая автоатака +20 (+90% AD) физ. урона, раз в 2 с."},
 {n:"Onimaru",t:"Weapon",tier:"Advanced",price:2250,stats:["+95 атаки","+16% вампиризма","+8% атаки"],fx:"Himeidori: +10% базового HP после убийства/ассиста по вражескому шикигами."},
 {n:"Ravening Zither",t:"Weapon / Magic",tier:"Advanced",price:1950,stats:["+80 основных статов","+80 брони","+10% КД"],fx:"Актив — Flash: неуязвимость и нельзя стать целью 2.5 с (КД 90 с)."},
 {n:"Raja Warhammer",t:"Weapon / Magic",tier:"Advanced",price:2000,stats:["+75 основных статов","+450 HP","+10% КД"],fx:"Актив — Rakshasa: снимает контроль и даёт иммунитет к контролю на 2 с (КД 90 с)."},
 {n:"Jade Pendant",t:"Magic",tier:"Basic",price:230,stats:["+250 маны"]},
 {n:"History Parchment",t:"Magic",tier:"Basic",price:290,stats:["+30 силы способностей"]},
 {n:"Kojiki Scroll",t:"Magic",tier:"Intermediate",price:600,stats:["+45 силы способностей","+10% КД"]},
 {n:"Naraku Staff",t:"Magic",tier:"Intermediate",price:850,stats:["+90 силы способностей"]},
 {n:"Mandala Sutra",t:"Magic",tier:"Advanced",price:1900,stats:["+120 силы способностей","+250 маны","+100% регена маны","+20% КД"],fx:"Harpy: +25% маны после убийства/ассиста. Mandala: скиллы наносят доп. магический урон шикигами и монстрам (раз в 15 с по цели)."},
 {n:"Frosty Moonlight",t:"Magic",tier:"Advanced",price:1900,stats:["+100 силы способностей","+250 маны","+100% регена маны","+25% КД"],fx:"Freeze: попадание скиллом создаёт морозное поле и замедляет врагов на 40% (КД 10 с)."},
 {n:"Eight Trigrams",t:"Magic",tier:"Advanced",price:2000,stats:["+135 силы способностей","+45% магического пробоя"]},
 {n:"Izanami's Scepter",t:"Magic",tier:"Advanced",price:2000,stats:["+130 силы способностей","+20 маг. пробоя"],fx:"Divine Will: добивает врага с HP ниже 5% и лечит тебя на 8% недостающего HP."},
 {n:"Tale of Izumo",t:"Magic",tier:"Advanced",price:2350,stats:["+180 силы способностей"],fx:"Izumo: сила способностей растёт от уровня — +3.5% +1.2% за уровень, максимум +25%."},
 {n:"Bloodberry",t:"Defense",tier:"Basic",price:100,stats:["+50% регена HP"]},
 {n:"Hermit Kariginu",t:"Defense",tier:"Basic",price:200,stats:["+30 брони"]},
 {n:"Straw Hat",t:"Defense",tier:"Basic",price:210,stats:["+35 сопротивления магии"]},
 {n:"Bronze Scale",t:"Defense",tier:"Basic",price:265,stats:["+225 HP"]},
 {n:"Hunting Knife",t:"Jungle",tier:"Basic",price:300,stats:["Предмет лесника"],fx:"Hunt: атаки по монстрам — DoT и меньше входящего урона от монстров; доп. EXP с монстров, реген HP/MP; в реке и лесу — реген маны. До 270 с: если ты лидер команды по золоту — золото за линии режется на 70%. До 480 с: EXP/золото миньонов не делится."},
 {n:"Blank Lance",t:"Jungle",tier:"Intermediate",price:1650,stats:["+90 атаки","+10% КД"],fx:"Demonbane: улучшает Subdue до Ice Subdue. Дальше — ветка Ice Jungle Knife."},
 {n:"Fire King Lance",t:"Jungle",tier:"Intermediate",price:1650,stats:["+500 HP","+45 брони","+30 сопротивления магии"],fx:"Skyfire: сжигает врагов рядом магическим уроном; по монстрам урон x3, по миньонам x1.5."},
 {n:"Imperial Lance",t:"Jungle",tier:"Intermediate",price:1650,stats:["+100 силы способностей","+10% КД"],fx:"Divine Will: скиллы наносят доп. магический урон шикигами и монстрам (раз в 3 с по цели), по монстрам x2.4."},
 {n:"Unholy Halberd",t:"Jungle",tier:"Intermediate",price:1650,stats:["+50% скорости атаки","+15 атаки"],fx:"Demonbane: улучшает Subdue до Ice Subdue."},
 {n:"Ice Jungle Knife",t:"Jungle",tier:"Advanced",price:250,stats:["Ice Subdue"],fx:"После 10 убитых монстров Subdue само улучшается до Ice Subdue (чистый урон + кража скорости бега) и нож перестаёт занимать слот."},
 {n:"Collapsed Jungle Knife",t:"Jungle",tier:"Advanced",price:250,stats:["Earth Subdue"],fx:"После 10 монстров — Collapsed Subdue: снижает урон цели, лечит тебя и даёт снижение урона."},
 {n:"Demonic Jungle Knife",t:"Jungle",tier:"Advanced",price:250,stats:["Righteous Subdue"],fx:"После 10 монстров — Evil Suppression Subdue: Heal Down на цели + непрерывный чистый урон, продлевается твоим уроном."}
];

/* Jungle bosses & camps — from Shikigami Index map data (match timers) + marked community notes. */
OA.BOSSES = [
 {id:"kraken", name:"Kraken / Nen", sub:"Пит нижней реки на схеме — Kraken, позже Nen",
  first:"04:00", respawn:"04:30 после убийства Kraken", extra:"Kraken уходит в 17:50 · Nen: первый в 18:00, респ 05:00",
  hp:"Kraken: 5 700 HP на 1 ур. (+300/ур., кап 13 200)",
  fx:["Каждый слой баффа Kraken: +5% к атаке и силе способностей.","Следующая базовая атака наносит бонусный магический урон.","Nen: +100 брони и сопротивления магии; атаки поджигают врагов чистым уроном.","Nen даёт зелье возрождения — один союзник сможет подняться один раз."],
  tip:"До 17:50 играем вокруг Kraken слоями. После 18:00 Nen — главный объектив эндгейма: сначала сметаем врагов с пита, потом бьём."},
 {id:"serpent", name:"Serpent Priestess (Orochi) / Sougenbi", sub:"Пит змеи — второй босс-пит на схеме",
  first:"10:00", respawn:"05:00 после убийства Serpent Priestess",
  hp:"Serpent Priestess: 6 600 HP на 1 ур. (+600/ур.)",
  fx:["Каждый уровень босса: +1% к его физическому и магическому урону.","Золото за убийство по источнику: 200."],
  tip:"Комьюнити-источники пишут про командный бафф и Demon Parade после убийства Orochi — в текущем патче сверяйся с официальным описанием в игре. До 10:00 в пите — Sougenbi (респ. по комьюнити ~3–4 мин)."},
 {id:"namazu", name:"Namazu и Shinkiro", sub:"Мини-боссы того же пита, что и Kraken",
  first:"—", respawn:"—", hp:"—",
  fx:["В описании предметов мини-боссами названы Kraken, Shinkiro и Namazu.","Комьюнити-перевод изменений леса: в партии спавнится один тип из трёх — Kraken (осьминог), Namazu (рыба) или Shinkiro (краб)."],
  tip:"Не заучивай только Kraken: перед матчем смотри, кто именно стоит в пите в этой партии, и играй от него."}
];

OA.CAMPS = [
 {n:"Lightning Kirin", side:"Обе половины", pt:"46.7 / 30.6 и 69.8 / 53.1",
  when:"Первый в 00:30 · респ. 02:00 · в 08:00 лагеря меняются",
  hp:"Кирины: 3 067 HP на 1 ур. (+150/ур.)",
  fx:"Lightning Drum: 4-я подряд автоатака по одной цели slows цель и врагов рядом + магический урон (КД 6 с). Урон по монстрам +10%, реген маны в секунду."},
 {n:"Fire Kirin", side:"Обе половины", pt:"30.5 / 47.0 и 53.3 / 69.2",
  when:"Первый в 00:30 · респ. 02:00 · в 08:00 лагеря меняются",
  hp:"3 067 HP на 1 ур. (+150/ур.)",
  fx:"Fire Wheel: урон скиллами поджигает цель — режет броню и сопротивление магии на 2 с и наносит постепенный урон; по шикигами первый удар — магический урон."},
 {n:"Wind Kirin / Water Kirin", side:"Обе половины", pt:"Те же точки, что Lightning/Fire",
  when:"Первый в 00:30 · респ. 02:00 · в 08:00 лагеря меняются",
  hp:"3 067 HP на 1 ур. (+150/ур.)",
  fx:"Стихийные варианты Кирина в тех же точках. Подтверждённые эффекты Lightning и Fire — выше; эффект Wind/Water сверяйся в мете, не выдумываем."},
 {n:"Large Nurikabe", side:"Обе половины", pt:"51.7 / 24.4 и 48.4 / 75.6",
  when:"Первый в 00:30 · респ. 02:00 · в 08:00 лагеря меняются",
  hp:"2 789 HP на 1 ур.",
  fx:"Azure Carp Power: вне боя непрерывно лечится; первая атака восстанавливает HP, излишек превращается в щит. +10% урона по монстрам и реген маны от урона монстрам."},
 {n:"Umbrella", side:"Обе половины", pt:"29.6 / 38.4 и 70.4 / 61.9",
  when:"Первый в 00:30 · респ. 02:00 · в 08:00 лагеря меняются",
  hp:"2 789 HP на 1 ур.",
  fx:"Тот же бафф-тип, что у Large Nurikabe по источнику: Azure Carp — реген вне боя, первая атака лечит / даёт щит."},
 {n:"Parasite", side:"Обе половины", pt:"25.0 / 51.3 и 75.0 / 48.6",
  when:"Первый в 04:00 · респ. 04:00 · уходит в 09:50",
  hp:"2 789 HP на 1 ур. (+136/ур.)",
  fx:"Каждую секунду восстанавливает 1.5% потерянного HP себе; наносит чистый урон башням; +20% скорости бега (режется в бою)."}, 
 {n:"Red Imp", side:"Обе половины", pt:"47.6 / 38.7 и 52.4 / 61.3",
  when:"Малый лагерь у центра леса",
  hp:"См. карту источника",
  fx:"Точка малого лагеря на карте источника. Эффект в открытом фрагменте не расписан — не выдумываем, смотри в мете патча."},
 {n:"Lantern Ghost", side:"Река и лес", pt:"12 точек по карте",
  when:"Малые лагеря вдоль реки",
  hp:"См. карту источника",
  fx:"Мелкие лагеря для добора золота/опыта на ротациях между линиями. Основные точки — на интерактивной карте."},
 {n:"Red Daruma / Golden Daruma", side:"У питов боссов", pt:"39.9 / 59.7 · 64.0 / 36.6 · Golden 31.8 / 67.9",
  when:"Лагеря рядом с питами боссов",
  hp:"См. карту источника",
  fx:"Лагеря у входов в питы. Удобны, чтобы добрать уровень прямо перед боем за Kraken или Serpent Priestess."}
];

/* Map points (u,v in % of source map; side: 1 = top-left base side, 2 = bottom-right, 0 = shared) */
OA.MAP_POINTS = [
 {k:"Bases",n:"База (Seimei Well)",u:14.45,v:14.45,side:1},{k:"Bases",n:"База (Seimei Well)",u:85.55,v:85.55,side:2},
 {k:"Bosses",n:"Sougenbi / Serpent Priestess",u:37.4,v:62.62,side:0,boss:"serpent"},
 {k:"Bosses",n:"Kraken / Nen",u:61.16,v:38.84,side:0,boss:"kraken"},
 {k:"Jungle",n:"Wind / Lightning Kirin",u:46.71,v:30.61,side:1},{k:"Jungle",n:"Large Nurikabe",u:51.65,v:24.39,side:1},
 {k:"Jungle",n:"Water / Fire Kirin",u:30.49,v:46.95,side:1},{k:"Jungle",n:"Parasite",u:25,v:51.28,side:1},
 {k:"Jungle",n:"Umbrella",u:29.57,v:38.41,side:1},{k:"Jungle",n:"Red Imp",u:47.56,v:38.72,side:1},
 {k:"Jungle",n:"Parasite",u:75,v:48.6,side:2},{k:"Jungle",n:"Wind / Lightning Kirin",u:69.82,v:53.05,side:2},
 {k:"Jungle",n:"Umbrella",u:70.43,v:61.89,side:2},{k:"Jungle",n:"Water / Fire Kirin",u:53.29,v:69.21,side:2},
 {k:"Jungle",n:"Red Imp",u:52.44,v:61.28,side:2},{k:"Jungle",n:"Large Nurikabe",u:48.35,v:75.61,side:2},
 {k:"Jungle",n:"Lantern Ghost",u:33.66,v:25.51,side:0},{k:"Jungle",n:"Lantern Ghost",u:25.17,v:33.98,side:0},
 {k:"Jungle",n:"Lantern Ghost",u:66.18,v:74.57,side:0},{k:"Jungle",n:"Lantern Ghost",u:74.47,v:66.23,side:0},
 {k:"Jungle",n:"Lantern Ghost",u:35.61,v:50.67,side:0},{k:"Jungle",n:"Lantern Ghost",u:50.12,v:37.07,side:0},
 {k:"Jungle",n:"Lantern Ghost",u:49.82,v:62.93,side:0},{k:"Jungle",n:"Lantern Ghost",u:64.27,v:49.15,side:0},
 {k:"Jungle",n:"Lantern Ghost",u:52.42,v:32.57,side:0},{k:"Jungle",n:"Lantern Ghost",u:33.26,v:52.3,side:0},
 {k:"Jungle",n:"Lantern Ghost",u:66.74,v:47.7,side:0},{k:"Jungle",n:"Lantern Ghost",u:48.04,v:67.07,side:0},
 {k:"Jungle",n:"Red Daruma",u:39.94,v:59.7,side:0},{k:"Jungle",n:"Red Daruma",u:63.96,v:36.59,side:0},
 {k:"Jungle",n:"Golden Daruma",u:31.77,v:67.88,side:0}
];
OA.TURRETS = [
 [19.21,32.8,1],[17.99,46.16,1],[19.21,65.37,1],[34.63,80.49,2],[53.84,82.01,2],[67.2,80.79,2],
 [21.95,21.95,1],[32.8,19.21,1],[46.16,17.99,1],[65.43,19.51,1],[80.79,34.57,2],[82.01,53.84,2],
 [80.79,67.2,2],[78.05,78.05,2],[28.23,28.23,1],[37.13,34.7,1],[42.32,44.76,1],
 [57.68,55.24,2],[62.87,65.3,2],[71.77,71.77,2]
];
OA.TIMELINE = [
 {t:"00:30",sec:30,label:"Первые лагеря леса (Кирины, Umbrella, Nurikabe)"},
 {t:"04:00",sec:240,label:"Первый Kraken в пите · Parasite"},
 {t:"08:00",sec:480,label:"Лагеря Киринов и Umbrella/Nurikabe меняются"},
 {t:"09:50",sec:590,label:"Parasite уходит с карты"},
 {t:"10:00",sec:600,label:"Serpent Priestess (Orochi) — первый спавн"},
 {t:"17:50",sec:1070,label:"Kraken уходит с карты"},
 {t:"18:00",sec:1080,label:"Nen — первый спавн (зелье возрождения)"}
];
OA.RESPAWN = {kraken:270, serpent:300, nen:300, camps:120, parasite:240};
