/* Training format. The move list is the only mutable source of the line-ups. */
(function(){
  "use strict";
  const sides = ["blue", "red"];
  const turns = [
    "blue","red","blue","red","blue","red",
    "blue","red","red","blue","blue","red","red","blue","blue","red"
  ].map((team,i) => ({team, ban:i < 6}));
  const heroes = new Map(OA.SHIKIGAMI.map(hero => [hero.name,hero]));
  const keys = ["hp", "atk", "armor", "mr"];
  const storageKey = "oa_draft_v2";

  // Try all lane assignments (at most 5!). A flexible pick can change lane later.
  function lineup(picks){
    const slots = {};
    let best = {}, maxScore = -1;
    function assign(i, score){
      if (i === picks.length) {
        if (score > maxScore) { best = {...slots}; maxScore = score; }
        return;
      }
      const name = picks[i], hero = heroes.get(name);
      OA.LANES.forEach(lane => {
        if (slots[lane]) return;
        const priority = hero.lanes.indexOf(lane);
        slots[lane] = name;
        assign(i+1, score + (priority < 0 ? 0 : 10 - priority));
        delete slots[lane];
      });
    }
    assign(0,0);
    return best;
  }

  function roster(moves, side){
    const picks = [], bans = [];
    moves.forEach((name,i) => {
      if (turns[i].team === side) (turns[i].ban ? bans : picks).push(name);
    });
    return {picks, bans, slots:lineup(picks)};
  }

  function choose(moves){
    const turn = turns[moves.length];
    const available = OA.SHIKIGAMI.filter(hero => !moves.includes(hero.name));
    const {picks, slots} = roster(moves,turn.team);
    const roles = new Set(picks.flatMap(name => heroes.get(name).roles));
    const enemy = roster(moves,turn.team === "blue" ? "red" : "blue");
    const options = available.map(hero => {
      // Prefer flexible bans in different lanes, not a hard-coded tier list.
      let score = Math.random() * 4;
      if (turn.ban) {
        score += hero.lanes.length * .8;
        if (moves.some(name => name && heroes.get(name).lanes[0] === hero.lanes[0])) score -= 2;
      } else {
        const open = hero.lanes.filter(lane => !slots[lane]);
        if (open.length) score += 12;
        if (open.some(lane => !enemy.slots[lane])) score += 1;
        if (hero.roles.some(role => !roles.has(role))) score += 1.5;
        if (!roles.has("Tank") && hero.roles.includes("Tank")) score += 1;
      }
      return {name:hero.name, score};
    });
    return options.reduce((a,b) => a.score > b.score ? a : b).name;
  }

  function isHuman(game,index){
    const turn = turns[index];
    return !!turn && (game.mode === "manual" || (game.mode === "duel" && turn.team === game.side));
  }

  // In a duel, undo all replies up to the player's last decision.
  function previous(game){
    let i = game.moves.length - 1;
    if (game.mode === "duel") while (i >= 0 && !isHuman(game,i)) i--;
    return i;
  }

  function totals(picks, level){
    return keys.map(key => {
      const values = picks.map(name => parseFloat(window.OA_STATS?.[name]?.[key+level]));
      if (!values.length || values.some(v => !Number.isFinite(v))) return null;
      return Math.round(values.reduce((sum,v) => sum + v, 0) * 10) / 10;
    });
  }

  function read(){
    try {
      const game = JSON.parse(localStorage.getItem(storageKey));
      if (!game || !["manual","duel","auto"].includes(game.mode) || !sides.includes(game.side) ||
          !sides.every(t => typeof game[t] === "string" && game[t].length <= 24) ||
          ![0,30,60].includes(game.clock) || !Array.isArray(game.moves) ||
          game.moves.length > turns.length || !game.moves.every((name,i,list) =>
            name === null ? turns[i].ban : heroes.has(name) && list.indexOf(name) === i)) return null;
      return game;
    } catch(e) { return null; }
  }

  function save(game){
    try { localStorage.setItem(storageKey,JSON.stringify(game)); return true; }
    catch (e) { return false; }
  }

  window.OA_DRAFT = {turns, roster, choose, isHuman, previous, totals, read, save};
})();
