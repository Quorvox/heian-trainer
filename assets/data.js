/* Onmyoji Arena Trainer — data.js
   Sources (checked 2026-12-23):
   - Official NetEase US site roles/lanes: https://www.onmyojiarena.us/
   - Shikigami Index (fan-made reference): https://onmyojiarena.co.in/
     shikigami list (142), map points/timers, items (163)
   - OnmyojiArena Wiki (Fandom): https://onmyojiarena.fandom.com/wiki/List_of_Shikigami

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

/* name|rarity|roles|lanes|id */
OA.SHIKI_RAW = [
 "Ubume|SR|Ninja|Top,Jungle|1001",
 "Samurai X|R|Tank,Support|Support|1002",
 "Ootengu|SSR|Mage|Mid|1003",
 "Ibaraki Doji|SSR|Samurai|Top,Jungle|1004",
 "Yoto Hime|SSR|Ninja,Samurai|Top,Jungle|1005",
 "Kuro Mujou|SR|Samurai|Top,Jungle|1006",
 "Hakuro|SR|Marksman|Bottom|1007",
 "Youko|SR|Marksman|Bottom|1008",
 "Ebisu|SR|Support|Support|1009",
 "Yamausagi|R|Support|Support|1010",
 "Shuten Doji|SSR|Samurai|Top,Jungle|1011",
 "Vampira|SR|Tank,Samurai|Top|1012",
 "Susabi|SSR|Mage|Mid|1013",
 "Momiji|SR|Mage|Mid|1014",
 "Yuki Onna|SR|Mage|Mid,Support|1015",
 "Hone Onna|SR|Ninja|Jungle|1016",
 "Yasha|SR|Ninja|Jungle|1017",
 "Futakuchi|SR|Marksman|Mid,Bottom|1018",
 "Kanko|R|Marksman|Bottom|1019",
 "Ichimokuren|SSR|Support|Support|1020",
 "Umibozu|SR|Tank,Support|Support|1021",
 "Hannya|SR|Samurai|Top|1022",
 "Karasu Tengu|R|Samurai,Tank|Top,Jungle|1023",
 "Enenra|SR|Mage|Mid|1024",
 "Hououga|SR|Tank,Support|Top,Support|1025",
 "Inugami|SR|Samurai|Top,Jungle|1026",
 "Kuro|SR|Tank|Top|1027",
 "Kubinashi|R|Marksman|Bottom|1028",
 "Jikikaeru|R|Marksman|Bottom|1029",
 "Kaguya|SSR|Support|Support|1030",
 "Kyonshi Imoto|R|Mage,Ninja|Mid,Jungle|1031",
 "Yamawaro|R|Tank,Support|Support,Jungle|1032",
 "Shishio|SSR|Samurai|Top,Jungle|1033",
 "Kiyohime|SR|Mage|Mid|1034",
 "Hangan|SR|Mage|Mid|1035",
 "Aoandon|SSR|Mage|Mid|1036",
 "Puppeteer|SR|Ninja,Samurai|Jungle|1037",
 "Mannendake|SR|Ninja|Top,Jungle|1038",
 "Chin|SR|Marksman|Bottom|1039",
 "Mouba|SR|Tank,Mage|Top,Jungle|1040",
 "Itsumade|SR|Ninja|Jungle|1041",
 "Satori|R|Samurai|Top|1042",
 "Tanuki|R|Tank|Top|1043",
 "Ryomen|SSR|Samurai,Tank|Top|1044",
 "Kingyo|SR|Mage|Mid|1045",
 "Maestro|SR|Mage|Mid|1046",
 "Shiro Mujou|SR|Mage|Mid|1047",
 "Jorogumo|SR|Samurai,Ninja|Top,Jungle|1048",
 "Kyuumei Neko|R|Ninja|Jungle|1049",
 "Kusa|R|Support|Support|1050",
 "Kyonshi Ani|SR|Tank,Mage|Top|1051",
 "Kamaitachi|SR|Samurai,Ninja|Jungle|1052",
 "Aobozu|SR|Samurai,Tank|Top,Jungle|1053",
 "Yumekui|SR|Tank|Jungle,Top|1054",
 "Komatsu|SR|Marksman|Bottom|1055",
 "Higanbana|SSR|Mage|Mid|1056",
 "Lord Arakawa|SSR|Mage|Top|1057",
 "Momo|SR|Support|Support|1058",
 "Yuki|SSR|Samurai|Top,Jungle|1059",
 "Tamamonomae|SSR|Mage|Mid|1060",
 "Miketsu|SSR|Marksman|Bottom|1061",
 "Hana|SSR|Support,Mage|Support,Mid|1062",
 "Enma|SSR|Marksman|Bottom|1063",
 "Kisei|SR|Mage|Mid|1064",
 "Yamakaze|SSR|Ninja|Jungle|1065",
 "Shiro|SR|Mage|Mid|1066",
 "Hiyoribou|SR|Support|Support|1067",
 "Oitsuki|SR|Mage|Mid|1068",
 "Shouzu|R|Support|Support|1069",
 "Kosodenote|R|Ninja,Samurai|Jungle|1070",
 "Inuyasha|SSR|Samurai|Top|1071",
 "Sesshomaru|SSR|Ninja|Jungle|1072",
 "Kikyo|SSR|Marksman|Bottom|1073",
 "Onikiri|SSR|Ninja|Jungle|1074",
 "Menreiki|SSR|Mage|Mid|1075",
 "Hakuzosu|SSR|Ninja|Jungle|1076",
 "Dodomeki|SR|Marksman|Bottom|1077",
 "Bukkuman|SR|Support,Mage|Support|1078",
 "Hako Shoujo|SR|Support|Support|1079",
 "Kaoru|SR|Marksman|Bottom|1080",
 "Nekomata|SR|Marksman|Bottom|1081",
 "Zashiki|SR|Tank,Samurai|Top|1082",
 "Mushishi|R|Support|Support|1083",
 "Orochi|SSR|Mage|Mid|1084",
 "Ittan-momen|SR|Ninja,Mage|Jungle|1085",
 "Jinmenju|SR|Tank|Top|1087",
 "Tesso|R|Marksman|Bottom|1088",
 "Shiranui|SSR|Mage,Ninja|Mid|1089",
 "Ootakemaru|SSR|Samurai|Top,Jungle|1090",
 "Kani Hime|SR|Tank|Top|1092",
 "Bakekujira|SR|Support|Support|1093",
 "Hoshiguma Doji|SR|Ninja,Mage|Jungle,Mid|1094",
 "Aori|SSR|Mage|Mid|1095",
 "Dai Shimei|SSR|Mage|Mid|1096",
 "Kainin|SR|Ninja|Jungle|1097",
 "Tenjo Kudari|R|Support|Support|1098",
 "Kujira|SR|Samurai|Top|1099",
 "Takiyasha Hime|SSR|Samurai|Top,Jungle|1100",
 "Tanjiro Kamado|SSR|Samurai|Top|1101",
 "Nezuko Kamado|SSR|Support,Tank|Support,Jungle|1102",
 "Furi|SR|Samurai,Ninja|Top,Jungle|1103",
 "Kamimai|SR|Ninja,Samurai|Jungle|1105",
 "Suzuka Gozen|SSR|Marksman|Bottom,Mid|1107",
 "Ichigo Kurosaki|SR|Samurai|Top|1108",
 "Rukia Kuchiki|SR|Ninja,Samurai|Jungle,Top|1109",
 "Kidomaru|SSR|Marksman,Ninja|Jungle,Bottom|1110",
 "Ungaikyo|SSR|Tank|Top|1111",
 "Enmusubi|SSR|Support|Support|1112",
 "Sasori|SR|Ninja|Jungle|1113",
 "Kinnara|SSR|Marksman|Bottom|1114",
 "Izaya|SSR|Mage|Mid|1115",
 "Senhime|SSR|Mage|Mid|1116",
 "Asura|SSR|Samurai|Top|1117",
 "Taishakuten|SSR|Mage|Mid|1118",
 "Anna Kyoyama|SSR|Mage|Mid|1119",
 "Yoh Asakura|SR|Samurai|Top|1120",
 "Akaname|R|Marksman,Support|Support|1121",
 "Zenitsu Agatsuma|SSR|Ninja,Samurai|Jungle,Top|1124",
 "Inosuke Hashibira|SSR|Samurai|Top,Jungle|1125",
 "Inryo|SSR|Mage|Top,Mid|1126",
 "Onigiri|SSR|Tank,Samurai|Top|1128",
 "Suzuhime|SSR|Mage|Mid|1129",
 "Nyuunai-suzume|SR|Ninja,Mage|Jungle|1130",
 "Wenren Yixuan|SSR|Samurai|Top,Jungle|1131",
 "Shentu Ziye|SSR|Mage|Mid|1132",
 "Wukong|SR|Samurai|Jungle,Top|1134",
 "Susanowo|SSR|Samurai|Jungle,Top|1135",
 "Yato no Kami|SSR|Samurai|Top,Jungle|1136",
 "Gintoki Sakata|SSR|Samurai|Top|1138",
 "Kagura|SSR|Marksman|Bottom|1139",
 "Lana|SSR|Mage|Mid|1140",
 "Mahamayuri|SSR|Marksman|Bottom|1141",
 "Amaterasu|SSR|Mage|Mid|1142",
 "Izanami|SSR|Mage|Mid|1145",
 "Mio|R|Ninja|Jungle,Mid|1146",
 "Sakura|SR|Marksman|Bottom|1149",
 "Young Ootengu|SP|Support|Support|1150",
 "Rei|SSR|Marksman|Bottom|1151",
 "Inaba Kaguya|SP|Mage|Mid|1153",
 "Kingyo of the Sea|SP|Support,Mage|Support|1154",
 "Jingwei|SSR|Marksman|Bottom|1155",
 "Xiliang|SSR|Ninja,Samurai|Jungle|1156"
];
OA.SHIKIGAMI = OA.SHIKI_RAW.map(function(s){
  var p = s.split("|");
  return { name:p[0], rarity:p[1], roles:p[2].split(","), lanes:p[3].split(","), id:p[4] };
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
  Jungle:"Первые лагеря появляются в 00:30. К 04:00 подготовься к Kraken или Sougenbi. В 10:00 приходит Serpent Priestess, в 18:00 — Nen.",
  Mid:"Мид первым стягивается в реку: без приоритета на средней линии босса забрать трудно.",
  Bottom:"Стрелок наказывает за ошибки в лейне и добивает цели в командных драках.",
  Support:"Саппорт двигается между линиями, ставит вижн и выбирает момент стяжки к объективу."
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
