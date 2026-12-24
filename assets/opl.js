/* Spring 2023 registration cards and final regular standings. References in opl.html.
   The order in the published table resolves ties, including ODG / ESG. */
(function(){
  "use strict";
  var roles = ["Топ", "Лес", "Мид", "Стрелок · ADC", "Поддержка"];
  var icons = ["Top", "Jungle", "Mid", "Bottom", "Support"];
  var teams = [
    {name:"OMG",   wins:14, diff:25,  coach:"Xinye",    lineup:["yun", "2in", "kikyo", "Trophy", "GioGio"]},
    {name:"Aster", wins:13, diff:17,  coach:"Derek",    lineup:["J", "Er", "Muxi", "Yao", "Green"]},
    {name:"LNG.M", wins:13, diff:17,  coach:"End",      lineup:["Ymz", "Avenger", "White", "Yu", "JinY"]},
    {name:"LF",    wins:12, diff:19,  coach:"Charon",   lineup:[["x","xiaowei"], "cold", "hades", "Yelan", "MMT"]},
    {name:"ODG",   wins:12, diff:16,  coach:"NaNi",     lineup:["Morii", "Mumuu", "Kaizito", "99z", "Qing"]},
    {name:"ESG",   wins:12, diff:16,  coach:"ZHEN",     lineup:["katana", "ShuangFeng", "firework", "Phoenix", "mahiro"]},
    {name:"TK",    wins:7,  diff:-8,  coach:"F",        lineup:["Hen", "MDD", "Xue", "Essex", "Daodao"]},
    {name:"ZGDX",  wins:4,  diff:-30, coach:"Xiaoxuan", lineup:["22", "Unicorn", "mikey", "Soar", "baiye"]},
    {name:"LGD",   wins:2,  diff:-35, coach:"bmfs",     lineup:["Solomon", "Qiqi", "Milu", "yuxin", "XSui"]},
    {name:"TYG",   wins:1,  diff:-37, coach:"Magic",    lineup:["Qianxiao", "TheYu", "lie", "Achen", "NewE"]}
  ];
  var honors = {
    yun:"Сборная сезона", ShuangFeng:"MVP · Сборная сезона", Kaizito:"Сборная сезона",
    Yao:"Сборная сезона", mahiro:"Сборная сезона", Yelan:"MVP финала · 302 убийства",
    MMT:"577 содействий", J:"4 260 210 полученного урона"
  };
  var el = function(id){ return document.getElementById(id); };
  var standings = el("oplStandings"), squad = el("oplSquad");
  var search = el("oplSearch"), role = el("oplRole"), club = el("oplClub");
  // AVL has a community profile, separate from the spring 2023 standings.
  var avl = {name:"AVL"};
  var draftTeams = [avl].concat(teams);
  var players = [{team:avl, nick:"SqLen", role:3, honor:"MVP 2-й лиги"}];
  var current = teams[3], opponent = teams[2], fromArchivePlayer = false;

  function draftLink(link, blue, red){
    link.href="draft.html?blue="+encodeURIComponent(blue)+"&red="+encodeURIComponent(red);
    link.textContent="Драфт · "+blue+" vs "+red;
  }
  club.add(new Option(avl.name, avl.name));
  var avlOpponent = el("avlOpponent");
  teams.forEach(function(team){ avlOpponent.add(new Option(team.name,team.name)); });
  avlOpponent.value=current.name;
  function syncAvl(){ draftLink(el("avlDraft"), avl.name, avlOpponent.value); }
  avlOpponent.addEventListener("change",syncAvl);
  syncAvl();

  function roleIcon(i){
    var src = (window.OA_LANE_ICONS || {})[icons[i]];
    return src ? '<img alt="" width="28" height="28" src="'+src+'">' : '';
  }
  function rate(team){ return ((team.wins / 18) * 100).toFixed(1).replace(".", ",") + "%"; }

  teams.forEach(function(team, index){
    club.add(new Option(team.name, team.name));
    team.lineup.forEach(function(names, i){
      [].concat(names).forEach(function(nick){ players.push({team:team, nick:nick, role:i}); });
    });
    var row = standings.insertRow();
    row.innerHTML = '<td>'+(index+1)+'</td><th scope="row"><button type="button" aria-controls="oplSquad">'+team.name+'</button></th>'+
      '<td>'+team.wins+' – '+(18-team.wins)+'</td><td>'+(team.diff>0?"+":"")+team.diff+'</td>'+
      '<td><span class="opl-track"><i style="width:'+team.wins/18*100+'%"></i></span>'+rate(team)+'</td>';
    row.addEventListener("click", function(){ showTeam(team, true); });
  });
  roles.forEach(function(label,i){ role.add(new Option(label, i)); });
  el("oplPlayerTotal").textContent=players.length;

  function showTeam(team, moveToSquad){
    if (team===opponent) opponent=current;
    current=team;
    teams.forEach(function(entry,i){
      var row=standings.rows[i];
      row.classList.toggle("opl-selected", team===entry);
      row.querySelector("button").setAttribute("aria-pressed", String(team===entry));
    });
    squad.innerHTML='<div class="opl-club"><h2>'+team.name+'</h2><span>Тренер <b>'+team.coach+'</b></span></div>'+
      '<div class="opl-roster">'+team.lineup.map(function(names,i){
        return '<div>'+roleIcon(i)+'<span>'+roles[i]+'</span><b>'+[].concat(names).join(" / ")+'</b></div>';
      }).join("")+'</div>'+
      '<div class="opl-versus"><label for="oplOpponent">Соперник в драфте</label>'+
      '<select id="oplOpponent">'+draftTeams.filter(function(t){return t!==team;}).map(function(t){
        return '<option'+(opponent===t?' selected':'')+'>'+t.name+'</option>';
      }).join("")+'</select></div>'+
      '<a class="btn" id="oplDraft" href="draft.html">Открыть драфт</a>';
    function syncDraft(){
      opponent = draftTeams.find(function(t){return t.name===el("oplOpponent").value;});
      draftLink(el("oplDraft"),team.name,opponent.name);
    }
    el("oplOpponent").addEventListener("change", syncDraft);
    syncDraft();
    if (moveToSquad && window.matchMedia("(max-width: 860px)").matches) {
      squad.focus({preventScroll:true});
      squad.scrollIntoView({block:"start"});
    }
  }

  function showPlayers(){
    var q=search.value.trim().toLowerCase();
    var matches=players.filter(function(p){
      return (!club.value || p.team.name===club.value) && (!role.value || p.role===Number(role.value)) &&
        (p.team.name+"."+p.nick+" "+roles[p.role]+(p.role===3?" АДК":"")).toLowerCase().includes(q);
    });
    el("oplCount").textContent=matches.length+" из "+players.length;
    el("oplPlayers").innerHTML=matches.map(function(p){
      var honor=p.honor||honors[p.nick];
      return '<button type="button" data-club="'+p.team.name+'" class="opl-player">'+roleIcon(p.role)+
        '<span><b>'+p.nick+'</b><small>'+roles[p.role]+'</small></span><strong>'+p.team.name+'</strong>'+
        (honor?'<em>'+honor+'</em>':'')+'</button>';
    }).join("") || '<p>По этим фильтрам игроков нет. Сбрось фильтры или измени запрос.</p>';
  }
  search.addEventListener("input",showPlayers);
  club.addEventListener("change",showPlayers);
  role.addEventListener("change",showPlayers);
  el("oplReset").addEventListener("click",function(){
    search.value=role.value=club.value="";
    showPlayers();
    search.focus();
  });
  el("oplPlayers").addEventListener("click",function(event){
    var player=event.target.closest("[data-club]");
    if(!player) return;
    if(player.dataset.club===avl.name){
      location.hash="avl";
      return;
    }
    var team=teams.find(function(t){return t.name===player.dataset.club;});
    showTeam(team,false);
    fromArchivePlayer=true;
    location.hash="teams";
  });

  function setView(scroll){
    var id=location.hash.slice(1);
    if(!["teams","players","final"].includes(id)) id="teams";
    document.querySelectorAll(".opl-views a").forEach(function(link){
      var key=link.hash.slice(1), active=key===id;
      el(key).hidden=!active;
      if(active) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
    if (id==="players") showPlayers();
    if (location.hash==="#avl") {
      el("avl").focus({preventScroll:true});
      el("avl").scrollIntoView({block:"start"});
    } else if (scroll) {
      var target=id==="teams" && fromArchivePlayer ? squad : document.querySelector(".opl-views");
      target.scrollIntoView({block:"start"});
    }
    fromArchivePlayer=false;
  }
  showTeam(current,false);
  setView(false);
  window.addEventListener("hashchange",function(){setView(true);});
})();
