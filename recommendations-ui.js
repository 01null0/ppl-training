"use strict";

globalThis.setupPlanRecommendations = ({ preview, load }) => {
  const { weekdays, escape, catalog } = globalThis.PPL_PLAN;
  const { programs, references, choice, materialize } = globalThis.PPL_RECOMMENDATIONS;
  const { picture } = globalThis.PPL_EXPORT;
  const get = (id) => document.getElementById(id);
  const dialog = get("recommendation-dialog");
  const list = get("recommendation-list");
  const content = get("recommendation-preview");
  const catalogById = new Map(catalog.map((move) => [move.id, move]));
  const lookup = (id) => catalogById.get(id);
  const savedChoices = new Map(programs.map(({ id }) => [id, new Map()]));
  let program = programs[0];

  function chosenSlot(day, index) {
    const storedId = savedChoices.get(program.id).get(`${day.weekday}-${index}`);
    return choice(day, index, storedId, lookup);
  }

  function templateMove(day, index) {
    const slot = chosenSlot(day, index);
    return { ...lookup(slot.id), ...slot };
  }

  function slotRow(day, part, index) {
    const move = templateMove(day, index);
    const alternatives = [part.id, ...part.alternatives].map((id) => {
      const alternative = lookup(id);
      return `<option value="${id}"${id === move.id ? " selected" : ""}>${escape(alternative.name)}</option>`;
    }).join("");
    const select = part.alternatives.length ? `<label class="field">备选动作
      <select aria-label="${weekdays[day.weekday]}第 ${index + 1} 项备选动作" data-program-variant>${alternatives}</select></label>` : "";
    return `<li class="recommendation-move" data-program-weekday="${day.weekday}" data-program-index="${index}">
      <button type="button" class="recommendation-demo" data-program-demo aria-label="查看${escape(move.name)}示范">
        <img src="${escape(picture(move, "webp"))}" width="512" height="352" alt="" loading="lazy" decoding="async">
        <span>示范</span>
      </button>
      <div class="recommendation-move-text">
        <strong data-program-name>${escape(move.name)}</strong>
        <span data-program-spec>${escape(`${move.sets} 组 × ${move.reps}`)}</span>
        <small data-program-equipment>${escape(move.equipment)}</small>
      </div>
      ${select}
    </li>`;
  }

  function showProgram() {
    for (const item of list.querySelectorAll("[data-program]")) {
      item.setAttribute("aria-pressed", String(item.dataset.program === program.id));
    }
    content.innerHTML = `
      <h3>${escape(program.name)}</h3>
      <p class="program-fit">${escape(program.fit)}</p>
      <p class="program-rationale">${escape(program.rationale)}</p>
      <div class="program-days">${program.days.map((day, index) => `
        <details class="program-day"${index === 0 ? " open" : ""}>
          <summary>
            <strong>${weekdays[day.weekday]} · ${escape(day.name)}</strong>
            <span>${day.moves.length ? day.moves.length + " 项力量动作 · " : ""}${escape(day.cardio.name)} ${escape(day.cardio.duration)}</span>
          </summary>
          ${day.moves.length ? `<ol class="recommendation-moves">${day.moves.map((part, index) => slotRow(day, part, index)).join("")}</ol>`
            : `<p class="program-aerobic">${escape(day.cardio.cue)}</p>`}
        </details>`).join("")}</div>
      <aside class="program-references" aria-label="方案参考">
        <h4>方案参考</h4>
        <p>ACSM 鼓励在一周内至少两次练到主要肌群，徒手和弹力带也可用于力量训练。CDC 建议成人每周累计至少 150 分钟中等强度有氧。训练后有氧可与其他时段的快走等活动一起计入周目标。</p>
        <ul>${references.map(({ title, url }) => `<li><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a></li>`).join("")}</ul>
      </aside>`;
  }

  function open() {
    if (!dialog.open) {
      showProgram();
      dialog.showModal();
    }
  }

  function slotFrom(element) {
    const row = element.closest("[data-program-index]");
    const day = program.days.find((entry) => entry.weekday === Number(row.dataset.programWeekday));
    return { row, day, index: Number(row.dataset.programIndex) };
  }

  list.innerHTML = programs.map((entry) => `
    <button type="button" class="program-option" data-program="${entry.id}" aria-pressed="false">
      <strong>${escape(entry.name)}</strong>
      <span>${entry.days.length} 天 / 周 · ${escape(entry.setting)}</span>
    </button>`).join("");

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-program]");
    if (!button) return;
    const next = programs.find((entry) => entry.id === button.dataset.program);
    if (next === program) return;
    program = next;
    showProgram();
    content.scrollTop = 0;
  });

  content.addEventListener("change", (event) => {
    if (!event.target.matches("[data-program-variant]")) return;
    const { row, day, index } = slotFrom(event.target);
    savedChoices.get(program.id).set(`${day.weekday}-${index}`, event.target.value);
    const move = templateMove(day, index);
    row.querySelector("[data-program-name]").textContent = move.name;
    row.querySelector("[data-program-spec]").textContent = `${move.sets} 组 × ${move.reps}`;
    row.querySelector("[data-program-equipment]").textContent = move.equipment;
    const button = row.querySelector("[data-program-demo]");
    button.setAttribute("aria-label", `查看${move.name}示范`);
    button.querySelector("img").src = picture(move, "webp");
  });

  content.addEventListener("click", (event) => {
    const button = event.target.closest("[data-program-demo]");
    if (!button) return;
    const { day, index } = slotFrom(button);
    preview(templateMove(day, index));
  });
  get("browse-recommendations").addEventListener("click", open);
  get("editor-recommendations").addEventListener("click", open);
  get("close-recommendations").addEventListener("click", () => dialog.close());
  get("load-recommendation").addEventListener("click", () => {
    const days = materialize(program, savedChoices.get(program.id), lookup);
    dialog.close();
    load(days);
  });
};
