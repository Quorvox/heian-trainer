(function(){
  "use strict";
  const D = OA_DRAFT;
  const $ = OA_el, esc = OA_esc;
  const form = $("draftSetup"), fields = form.elements;
  const params = new URLSearchParams(location.search);
  const laneLabels = {Top:"Топ", Jungle:"Лес", Mid:"Мид", Bottom:"Низ", Support:"Поддержка"};
  const roleLabels = {Samurai:"Самурай", Mage:"Маг", Marksman:"Стрелок", Ninja:"Ниндзя", Tank:"Танк", Support:"Поддержка"};
  const defaultNames = {blue:"Синие", red:"Красные"};
  const heroes = OA.SHIKIGAMI.slice().sort((a,b) => a.name.localeCompare(b.name));
  const heroMap = new Map(heroes.map(s => [s.name, s]));
  let game = D.read(), paused = false, focus = null;
  let timer = null, deadline = 0, remaining = Number(game?.remaining) || 0;

  function face(name,large = false){
    const src = (large ? window.OA_PORTRAITS?.[name] : window.OA_FACES?.[name]) || window.OA_PORTRAITS?.[name];
    return src ? '<img src="'+esc(src)+'" alt="">' : '<span>'+esc(OA.initials(name))+'</span>';
  }
  function teamName(team){
    return '<span class="df-'+team+' df-name">'+esc(game[team])+'</span>';
  }
  function turn(){
    return D.turns[game.moves.length];
  }
  function playing(){
    return !!turn() && !paused && D.isHuman(game,game.moves.length);
  }
  function persist(){
    game.remaining = remaining;
    $("draftSave").hidden = D.save(game);
  }
  function updateForm(){
    const duel = fields.mode.value === "duel", auto = fields.mode.value === "auto";
    $("draftSide").hidden = !duel;
    $("draftClock").hidden = auto;
    $("draftError").hidden = true;
    ["blue","red"].forEach(side => {
      fields[side].placeholder = duel ? (side === fields.side.value ? "Твоя команда" : "Соперник") : "Название команды";
    });
    $("draftRule").textContent = auto ? "Синие ходят первыми. Можно поставить на паузу или сразу посмотреть итог." :
      +fields.clock.value ? "Когда время выйдет, бан пропустится, а пик подберётся по линии." : "Первый ход у синей команды.";
  }
  function showSetup(){
    if (game) {
      stopClock();
      persist();
      ["blue","red","mode","side","clock"].forEach(key => { fields[key].value = game[key]; });
      $("resumeDraft").textContent = turn() ? "Продолжить драфт" : "Прошлый результат";
      $("resumeDraft").hidden = false;
    }
    $("draftLobby").hidden = false;
    $("draftMatch").hidden = true;
    updateForm();
  }
  function showMatch(resume){
    $("draftLobby").hidden = true;
    $("draftMatch").hidden = false;
    $("draftHistory").open = false;
    $("draftLevel").value = "1";
    paused = false;
    window.scrollTo({top:0,behavior:"instant"});
    next(resume);
  }

  const posterNames = ["Yoto Hime","Ibaraki Doji","Yuki Onna","Shiranui","Orochi"];
  $("draftPoster").innerHTML = posterNames.map(name => '<div>'+face(name,true)+'</div>').join("");
  showSetup();
  if (params.has("blue") || params.has("red")) {
    ["blue","red"].forEach(side => { fields[side].value = (params.get(side)||"").slice(0,24); });
  }
  form.addEventListener("input",updateForm);
  form.addEventListener("submit",e => {
    e.preventDefault();
    const blue = fields.blue.value.trim() || defaultNames.blue;
    const red = fields.red.value.trim() || defaultNames.red;
    if (blue.toLowerCase() === red.toLowerCase()) {
      $("draftError").textContent = "У команд должны быть разные названия.";
      $("draftError").hidden = false;
      fields.red.focus();
      return;
    }
    game = {blue,red,mode:fields.mode.value,side:fields.side.value,clock:+fields.clock.value,moves:[]};
    showMatch(false);
  });
  $("resumeDraft").onclick = () => showMatch(true);
  $("clearDraft").onclick = showSetup;
  $("againDraft").onclick = () => { game.moves = []; showMatch(false); };

  // All turn transitions go through these functions, including timer and undo.
  function stopClock(){
    if (timer !== null) {
      remaining = Math.max(1,deadline-Date.now());
      clearInterval(timer);
      timer = null;
    }
  }
  function duration(){
    if (!turn()) return 0;
    return D.isHuman(game,game.moves.length) ? game.clock*1000 : 1800;
  }
  function tick(){
    remaining = Math.max(0,deadline-Date.now());
    if (remaining === 0) {
      commit(playing() && turn().ban ? null : D.choose(game.moves));
      return;
    }
    if (playing()) $("draftTimerText").textContent = Math.ceil(remaining/1000)+" с";
    $("draftTimerBar").style.width = remaining / duration() * 100 + "%";
  }
  function startClock(){
    if (!remaining || paused || !turn()) return;
    deadline = Date.now()+remaining;
    timer = setInterval(tick,100);
    tick();
  }
  function next(resume){
    stopClock();
    focus = null;
    const full = duration();
    remaining = resume && game.remaining > 0 ? Math.min(game.remaining,full) : full;
    $("poolSearch").value = $("poolRole").value = $("poolLane").value = "";
    $("draftPool").scrollTop = 0;
    persist();
    render();
    startClock();
  }
  function commit(name){
    if (!turn() || paused || (name === null ? !turn().ban : !heroMap.has(name) || game.moves.includes(name))) return;
    stopClock();
    game.moves.push(name);
    next(false);
  }
  function pause(state){
    if (!turn()) return;
    stopClock();
    paused = state;
    persist();
    render();
    startClock();
  }
  $("pauseDraft").onclick = () => pause(!paused);
  $("undoDraft").onclick = () => {
    const index = D.previous(game);
    if (index < 0) return;
    stopClock();
    game.moves.length = index;
    paused = game.mode === "auto" || paused;
    next(false);
  };
  $("finishDraft").onclick = () => {
    if (game.mode !== "auto") return;
    stopClock();
    paused = false;
    while (turn()) game.moves.push(D.choose(game.moves));
    next(false);
  };
  document.addEventListener("visibilitychange",() => {
    if (document.hidden && !$("draftMatch").hidden && timer !== null) pause(true);
  });

  function teamMarkup(side){
    const team = D.roster(game.moves,side);
    const bans = [0,1,2].map(i => {
      const name = team.bans[i];
      const label = name || (name === null ? "Пропуск" : "Бан "+(i+1));
      return '<div class="df-ban'+(name ? ' is-banned' : '')+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+
        (name ? face(name) : name === null ? "—" : i+1)+'</div>';
    }).join("");
    const slots = OA.LANES.map(lane => {
      const name = team.slots[lane];
      const mismatch = name && !heroMap.get(name).lanes.includes(lane);
      const label = laneLabels[lane]+(mismatch ? " · вне линии" : "");
      const icon = window.OA_LANE_ICONS?.[lane];
      return '<div class="df-slot'+(name ? ' has-hero' : '')+'" title="'+esc((name ? name+" · " : "")+label)+'">'+
        '<div class="df-avatar">'+(name ? face(name) : icon ? '<img src="'+icon+'" alt="">' : "")+'</div>'+
        '<div><small'+(mismatch ? ' class="df-warn"' : '')+'>'+label+'</small>'+(name ? '<b>'+esc(name)+'</b>' : '')+'</div></div>';
    }).join("");
    return '<h2>'+esc(game[side])+'</h2><div class="df-bans"><span>Баны</span>'+bans+'</div><div class="df-slots">'+slots+'</div>';
  }
  function renderStatus(){
    const t = turn(), count = game.moves.length;
    $("draftStatus").innerHTML = !t ? '<strong>Драфт завершён</strong>' :
      '<strong>'+(paused ? 'Пауза' : t.ban ? 'Бан' : 'Пик')+' · '+teamName(t.team)+'</strong>'+
      '<span>Ход '+(count+1)+' / '+D.turns.length+'</span><b id="draftTimerText"></b>';
    $("draftTrack").innerHTML = D.turns.map((step,i) =>
      '<i class="df-'+step.team+(i < count ? ' done' : i === count ? ' active' : '')+'">'+
      (i === count ? '<span id="draftTimerBar"></span>' : '')+'</i>').join("");
    $("pauseDraft").hidden = !t;
    $("pauseDraft").textContent = paused ? "Продолжить" : "Пауза";
    $("undoDraft").disabled = D.previous(game) < 0;
    $("finishDraft").hidden = !t || game.mode !== "auto";
    $("clearDraft").textContent = t ? "Настройки" : "Новый драфт";
    $("draftHistory").hidden = !count;
    $("draftLog").innerHTML = game.moves.map((name,i) => {
      const action = D.turns[i];
      return '<li>'+teamName(action.team)+' · '+(action.ban ? 'Бан' : 'Пик')+' · <b>'+esc(name || "Пропуск")+'</b></li>';
    }).join("");
  }
  function renderReveal(){
    const index = game.moves.length-1, prev = D.turns[index], name = game.moves[index];
    let html = "";
    if (prev) {
      if (name) html += '<div class="df-reveal-face">'+face(name,true)+'</div>';
      html += '<h2>'+esc(name || "Пропуск")+'</h2><p>'+(prev.ban ? "Бан" : "Пик")+' · '+teamName(prev.team)+'</p>';
    }
    html += '<div class="df-current">'+(paused ? 'Драфт на паузе' :
      teamName(turn().team)+(turn().ban ? ' выбирают бан…' : ' выбирают шикигами…'))+'</div>';
    $("draftReveal").innerHTML = html;
  }

  // Build the large image grid once. Keep its scroll and keyboard focus while selecting.
  function options(id,labels){
    Object.entries(labels).forEach(([value,text]) => $(id).add(new Option(text,value)));
    $(id).onchange = renderPool;
  }
  options("poolLane",laneLabels);
  options("poolRole",roleLabels);
  $("poolSearch").oninput = renderPool;
  $("draftPool").innerHTML = heroes.map(s =>
    '<button class="df-hero" data-pname="'+esc(s.name)+'" title="'+esc(s.name+" · "+s.lanes.map(k=>laneLabels[k]).join(", "))+'">'+
    '<span class="df-thumb">'+face(s.name)+'<small></small></span><b>'+esc(s.name)+'</b></button>'
  ).join("")+'<p id="draftNoResults" hidden>Никого не нашли. Измени имя или фильтры.</p>';
  const buttons = Array.from($("draftPool").querySelectorAll("button"));
  function renderPool(){
    const q = $("poolSearch").value.trim().toLowerCase();
    const lane = $("poolLane").value, role = $("poolRole").value;
    let visible = 0;
    buttons.forEach((button,i) => {
      const hero = heroes[i], index = game.moves.indexOf(hero.name);
      button.hidden = !hero.name.toLowerCase().includes(q) || !!lane && !hero.lanes.includes(lane) || !!role && !hero.roles.includes(role);
      if (!button.hidden) visible++;
      button.disabled = index >= 0;
      button.querySelector("small").textContent = index >= 0 ? (D.turns[index].ban ? "Бан" : "Пик") : "";
      if (button.hidden && focus === hero.name) focus = null;
    });
    $("draftNoResults").hidden = !!visible;
    renderFocus();
  }
  function renderFocus(){
    const selected = heroMap.get(focus);
    buttons.forEach(b => b.setAttribute("aria-pressed",String(b.dataset.pname === focus)));
    $("draftFocus").innerHTML = selected ? '<b>'+esc(focus)+'</b><small>'+selected.lanes.map(k=>laneLabels[k]).join(" / ")+'</small>' : "Выбери шикигами";
    $("confirmDraft").disabled = !selected;
    $("confirmDraft").textContent = turn().ban ? "Забанить" : "Выбрать";
    $("skipDraft").hidden = !turn().ban;
  }
  $("draftPool").onclick = e => {
    const button = e.target.closest("[data-pname]");
    if (!button || button.disabled || !playing()) return;
    focus = button.dataset.pname;
    renderFocus();
  };
  $("confirmDraft").onclick = () => { if (playing() && focus) commit(focus); };
  $("skipDraft").onclick = () => { if (playing() && turn().ban) commit(null); };

  function renderStats(){
    const level = $("draftLevel").value;
    const values = side => D.totals(D.roster(game.moves,side).picks,level);
    const blue = values("blue"), red = values("red");
    const fmt = n => n == null ? "—" : n.toLocaleString("ru-RU");
    $("cmpBars").innerHTML = '<div class="df-team-names">'+teamName("blue")+teamName("red")+'</div>'+
      ["Здоровье","Атака","Броня","Маг. защита"].map((label,i) => {
        const a = blue[i], b = red[i], share = a && b ? a / (a + b) * 100 : null;
        return '<div class="df-stat"><b class="df-blue">'+fmt(a)+'</b>'+label+'<b class="df-red">'+fmt(b)+'</b></div>'+
          '<div class="df-bar">'+(share === null ? "" : '<i style="width:'+share+'%"></i><i style="width:'+(100-share)+'%"></i>')+'</div>';
      }).join("");
  }
  $("draftLevel").onchange = renderStats;

  function render(){
    renderStatus();
    $("draftMatch").classList.toggle("df-finished",!turn());
    ["blue","red"].forEach(side => {
      const el = $(side === "blue" ? "draftBlue" : "draftRed");
      el.classList.toggle("is-turn",turn()?.team === side);
      el.innerHTML = teamMarkup(side);
    });
    $("draftSummary").hidden = !!turn();
    $("draftSelection").hidden = !playing();
    $("draftReveal").hidden = !turn() || playing();
    if (!turn()) renderStats();
    else if (playing()) renderPool();
    else renderReveal();
  }
})();
