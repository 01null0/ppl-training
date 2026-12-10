"use strict";

globalThis.PPL_PLAN = (() => {
  const weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const groups = { push: "推", pull: "拉", legs: "腿", custom: "自定义" };
  const source = globalThis.TRAINING_PLAN;
  const defaultDay = (day) => ({
    id: day.id,
    weekday: weekdays.indexOf(day.weekday),
    name: day.name,
    focus: day.focus,
    cardio: { ...day.cardio },
    moves: day.moves.map(({ id, sets, reps }) => ({ id, sets, reps })),
  });
  const catalog = [
    ...source.days.flatMap((day) => day.moves.map((move) => ({ ...move, group: day.id }))),
    ...globalThis.EXTRA_EXERCISES,
  ];
  const builtins = new Map(catalog.map((move) => [move.id, move]));
  const safeId = (value) => typeof value === "string" && /^[a-z0-9-]{1,84}$/.test(value);
  const version = 1;
  const key = "ppl-training:weekly-plan:v1";
  const plain = (value) => typeof value === "string" ? value.trim() : "";
  const safeGif = (value) => typeof value === "string" && /^data:image\/gif;base64,R0lGOD[dl]/.test(value);
  const sortDays = (days) => days.sort((a, b) => a.weekday - b.weekday);
  const clone = (data) => JSON.parse(JSON.stringify(data));
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);

  function defaults() {
    return { version, days: source.days.map(defaultDay), custom: [] };
  }

  function newId(prefix) {
    const unique = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    return `${prefix}-${unique}`;
  }

  function find(state, id) {
    return builtins.get(id) ?? state.custom.find((move) => move.id === id);
  }

  function configuredMove(state, row) {
    const definition = find(state, row.id);
    return definition && { ...definition, sets: row.sets, reps: row.reps };
  }

  function read(raw) {
    try {
      const value = JSON.parse(raw);
      if (value?.version !== version || !Array.isArray(value.days)) return defaults();

      const state = { version, days: [], custom: [] };
      for (const move of Array.isArray(value.custom) ? value.custom : []) {
        if (!move || !safeId(move.id) || !move.id.startsWith("custom-") || find(state, move.id) || !plain(move.name)) continue;
        state.custom.push({
          id: move.id,
          group: "custom",
          name: plain(move.name),
          muscles: plain(move.muscles),
          equipment: plain(move.equipment),
          steps: (Array.isArray(move.steps) ? move.steps : []).map(plain).filter(Boolean),
          sets: Number.isInteger(move.sets) && move.sets > 0 ? move.sets : 3,
          reps: plain(move.reps) || "8–12 次",
          gif: safeGif(move.gif) ? move.gif : "",
        });
      }
      for (const day of value.days) {
        if (!day || !safeId(day.id) || !Number.isInteger(day.weekday) ||
            day.weekday < 0 || day.weekday >= weekdays.length ||
            state.days.some((entry) => entry.id === day.id || entry.weekday === day.weekday)) continue;
        const rows = Array.isArray(day.moves) ? day.moves : [];
        state.days.push({
          id: day.id,
          weekday: day.weekday,
          name: plain(day.name) || "训练",
          focus: plain(day.focus),
          cardio: {
            name: plain(day.cardio?.name),
            duration: plain(day.cardio?.duration),
            cue: plain(day.cardio?.cue),
          },
          moves: rows.flatMap((row) => {
            const move = row && find(state, row.id);
            return move ? [{
              id: move.id,
              sets: Number.isInteger(row.sets) && row.sets > 0 ? row.sets : move.sets,
              reps: plain(row.reps) || move.reps,
            }] : [];
          }),
        });
      }
      if (value.days.length && !state.days.length) return defaults();
      sortDays(state.days);
      return state;
    } catch {
      return defaults();
    }
  }

  function addDay(state, weekday) {
    const day = {
      id: newId("day"), weekday, name: "训练", focus: "",
      cardio: { name: "", duration: "", cue: "" }, moves: [],
    };
    state.days.push(day);
    sortDays(state.days);
    return day;
  }

  function moveDay(state, day, weekday) {
    const other = state.days.find((entry) => entry.weekday === weekday);
    if (other) other.weekday = day.weekday;
    day.weekday = weekday;
    sortDays(state.days);
  }

  function filter(state, query, group) {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return [...catalog, ...state.custom].filter((move) => {
      if (group && move.group !== group) return false;
      const search = [move.name, move.equipment, move.muscles, groups[move.group]].join(" ").toLowerCase();
      return terms.every((term) => search.includes(term));
    });
  }

  return { weekdays, groups, source, catalog, key, plain, escape, clone, defaults, newId, read,
           find, configuredMove, addDay, moveDay, filter };
})();
