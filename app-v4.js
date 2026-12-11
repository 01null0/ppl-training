"use strict";

(() => {
  const core = globalThis.PPL_PLAN;
  const files = globalThis.PPL_EXPORT;
  const { weekdays, escape, plain } = core;
  const get = (id) => document.getElementById(id);
  const tabs = get("day-tabs");
  const panels = get("day-panels");
  const editor = get("editor-dialog");
  const editWeek = get("edit-week");
  const editDay = get("edit-day");
  const catalog = get("catalog-dialog");
  const search = get("catalog-search");
  const bodyPart = get("catalog-body-part");
  const catalogList = get("catalog-list");
  const customDialog = get("custom-dialog");
  const customForm = get("custom-form");
  const customFile = get("custom-file");
  const moveDialog = get("movement-dialog");
  const moveImage = get("movement-image");
  const exportDialog = get("export-dialog");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const exportUrls = new Map();
  let stored = storedPlan();
  let plan = core.read(stored);
  let currentId = plan.days[0]?.id;
  let draft;
  let editWeekday;
  let editVersion;
  let catalogMode;
  let replacingIndex;
  let editingCustom;
  let customGif = "";
  let fileRequest = 0;
  let currentMove;
  let motionPlaying;
  let exportRequest = 0;

  function storedPlan() {
    try {
      return localStorage.getItem(core.key);
    } catch {
      return null;
    }
  }

  function message(id, value = "") {
    const node = get(id);
    node.textContent = value;
    node.hidden = !value;
  }

  function currentDay() {
    return plan.days.find((day) => day.id === currentId);
  }

  function chosenDay() {
    return draft.days.find((day) => day.weekday === editWeekday);
  }

  function repetitions(move) {
    return `${move.sets} 组 × ${move.reps}`;
  }

  function thumbnail(move) {
    const url = files.picture(move, "webp");
    return url
      ? `<img src="${escape(url)}" width="512" height="352" alt="" loading="lazy" decoding="async">`
      : `<span class="movement-placeholder">自定义动作</span>`;
  }

  function movementCard(move, index) {
    return `<button type="button" class="movement-card" data-move="${index}" aria-haspopup="dialog">
      <span class="card-media">${thumbnail(move)}
        ${files.gifName(move) ? '<span class="play-mark" aria-hidden="true"><span class="icon icon-play"></span></span>' : ""}
      </span>
      <span class="card-body">
        <span class="card-title"><span class="card-order">${String(index + 1).padStart(2, "0")}</span>${escape(move.name)}</span>
        <span class="card-meta"><span class="card-muscles">${escape(move.muscles)}</span>
          <span class="card-reps">${escape(repetitions(move))}</span></span>
      </span>
    </button>`;
  }

  function renderPlan() {
    get("fact-days").textContent = plan.days.length;
    get("fact-moves").textContent = plan.days.reduce((sum, day) => sum + day.moves.length, 0);
    get("fact-library").textContent = core.catalog.length + plan.custom.length;
    get("export-all").disabled = !plan.days.length;
    tabs.hidden = !plan.days.length;
    tabs.innerHTML = plan.days.map((day) => `
      <button type="button" class="day-tab" id="tab-${day.id}" role="tab" data-day="${day.id}" aria-controls="panel-${day.id}">
        <span class="tab-name"><span>${escape(day.name)}</span></span>
        <span class="tab-copy"><span class="tab-weekday">${weekdays[day.weekday]}</span>
          ${day.focus ? `<span class="tab-focus">${escape(day.focus)}</span>` : ""}</span>
      </button>`).join("");

    panels.innerHTML = plan.days.map((day) => {
      const hasCardio = files.hasCardio(day);
      const moves = day.moves.map((row, index) => movementCard(core.configuredMove(plan, row), index)).join("");
      return `<section id="panel-${day.id}" role="tabpanel" aria-labelledby="tab-${day.id}" hidden>
        <div class="day-heading">
          <h2>${escape(day.focus ? day.focus + "训练" : day.name)}</h2>
          ${hasCardio ? `<p class="cardio-inline"><span class="icon icon-cardio" aria-hidden="true"></span>
            <span>有氧${day.cardio.name ? ` · ${escape(day.cardio.name)}` : ""}</span>
            <span>${escape(day.cardio.duration)}</span></p>` : ""}
          <button type="button" class="button button-soft" data-export-day aria-haspopup="dialog">
            <span class="icon icon-file" aria-hidden="true"></span>导出本日
          </button>
        </div>
        ${moves ? `<div class="movement-grid">${moves}</div>` : hasCardio ? "" : `<div class="empty-state rest-actions">
          <p>在编辑计划中添加力量动作。</p><button class="button button-soft" data-edit-day type="button">编辑本日</button></div>`}
        ${hasCardio && day.cardio.cue ? `<aside class="cardio-detail" aria-label="训练后的有氧安排">
          <span class="icon icon-cardio" aria-hidden="true"></span>
          <div><h3>训练后有氧强度</h3><p>${escape(day.cardio.cue)}</p></div>
        </aside>` : ""}
      </section>`;
    }).join("") || `<div class="empty-state rest-actions"><p>本周尚未安排训练。</p>
      <button class="button button-soft" data-edit-day type="button">安排训练</button></div>`;

    selectDay(currentDay() ?? plan.days[0]);
  }

  function selectDay(day, focus = false) {
    currentId = day?.id;
    for (const item of plan.days) {
      const selected = item.id === currentId;
      const tab = get(`tab-${item.id}`);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      get(`panel-${item.id}`).hidden = !selected;
      if (selected && focus) tab.focus();
    }
  }

  function setMotion(playing) {
    const format = playing ? "gif" : "webp";
    const url = files.picture(currentMove, format);
    const hasGif = Boolean(files.gifName(currentMove));
    motionPlaying = playing && hasGif;
    moveImage.hidden = !url;
    if (url) {
      moveImage.src = url;
      message("movement-placeholder");
    } else {
      moveImage.removeAttribute("src");
      message("movement-placeholder", hasGif ? "点击播放查看 GIF 示范。" : "可在自定义动作里添加 GIF 示范。");
    }
    const button = get("motion-toggle");
    button.hidden = !hasGif;
    button.querySelector(".icon").className = motionPlaying ? "icon icon-pause" : "icon icon-play";
    get("motion-label").textContent = motionPlaying ? "暂停动图" : "播放动图";
  }

  function openMovement(move, context) {
    currentMove = move;
    get("movement-context").textContent = [context, move.muscles].filter(Boolean).join(" · ");
    get("movement-title").textContent = move.name;
    get("movement-spec").textContent = repetitions(move);
    get("movement-equipment").textContent = move.equipment ? `器械 · ${move.equipment}` : "";
    get("movement-cue-title").hidden = !move.steps.length;
    get("movement-steps").replaceChildren(...move.steps.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }));
    moveImage.alt = `${move.name}动作示意`;
    const link = get("download-gif");
    link.hidden = !files.gifName(move);
    if (!link.hidden) {
      link.href = files.picture(move, "gif");
      link.download = `${files.filename(move.name)}.gif`;
    } else {
      link.removeAttribute("href");
    }
    setMotion(!reducedMotion.matches);
    moveDialog.showModal();
  }

  function releaseExports() {
    exportRequest += 1;
    for (const url of exportUrls.values()) URL.revokeObjectURL(url);
    exportUrls.clear();
  }

  function setExportLink(extension, stem, url) {
    const link = get(`download-${extension}`);
    if (url) {
      link.href = url;
      link.download = `${stem}.${extension}`;
      link.removeAttribute("aria-disabled");
    } else {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
    }
  }

  async function updateExportLinks() {
    const request = ++exportRequest;
    const day = currentDay();
    const all = exportDialog.querySelector("input:checked").value === "all" || !day;
    const id = all ? "all" : day.id;
    const scope = files.snapshot(plan, all ? undefined : [id]);
    const name = all ? "三分化_全部" : `三分化_${weekdays[day.weekday]}_${files.filename(day.name)}`;
    const csvKey = `${id}.csv`;
    const zipKey = `${id}.zip`;
    message("export-status");
    const csv = files.csv(scope);
    if (!exportUrls.has(csvKey)) {
      exportUrls.set(csvKey, URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })));
    }
    setExportLink("csv", name, exportUrls.get(csvKey));
    setExportLink("zip", name, exportUrls.get(zipKey));
    if (exportUrls.has(zipKey)) return;
    message("export-status", "正在准备动图包…");
    try {
      const archive = await files.bundle(scope, csv);
      if (request !== exportRequest) return;
      const url = URL.createObjectURL(archive);
      exportUrls.set(zipKey, url);
      setExportLink("zip", name, url);
      message("export-status");
    } catch {
      if (request === exportRequest) {
        message("export-status", "动图包生成失败。可先下载训练表，或关闭后重新打开再试。");
      }
    }
  }

  function openExport(scope) {
    if (!plan.days.length) return;
    releaseExports();
    const day = currentDay();
    get("export-day-label").textContent = `${weekdays[day.weekday]} · ${day.name}`;
    exportDialog.querySelector(`input[value="${scope}"]`).checked = true;
    updateExportLinks();
    exportDialog.showModal();
  }

  function editField(label, name, value, placeholder, max = 60) {
    return `<label class="field">${label}<input data-day-field="${name}" value="${escape(value)}"
      placeholder="${placeholder}" maxlength="${max}"></label>`;
  }

  function renderEditRow(move, index, total) {
    return `<li class="edit-move" data-row="${index}">
      <h4>${index + 1}. ${escape(move.name)}</h4>
      <label class="field">组数<input type="number" min="1" step="1" data-row-field="sets" value="${move.sets || ""}"></label>
      <label class="field">次数或时长<input data-row-field="reps" maxlength="32" value="${escape(move.reps)}"></label>
      <div class="edit-row-buttons">
        ${move.group === "custom" ? '<button type="button" data-edit-action="edit-custom">编辑动作</button>' : ""}
        <button type="button" data-edit-action="replace">替换</button>
        <button type="button" data-edit-action="up"${index === 0 ? " disabled" : ""}>上移</button>
        <button type="button" data-edit-action="down"${index === total - 1 ? " disabled" : ""}>下移</button>
        <button type="button" data-edit-action="remove">移除</button>
      </div>
    </li>`;
  }

  function renderEditor() {
    editWeek.innerHTML = weekdays.map((name, index) => {
      const day = draft.days.find((entry) => entry.weekday === index);
      return `<button type="button" class="week-day${day ? " is-training" : ""}" data-weekday="${index}"
        aria-pressed="${editWeekday === index}"><strong>${name}</strong><span>${day ? escape(day.name || "训练") : "休息"}</span></button>`;
    }).join("");
    const day = chosenDay();
    if (!day) {
      editDay.innerHTML = `<div class="empty-state rest-actions"><p>${weekdays[editWeekday]}安排为休息。</p>
        <button type="button" class="button button-primary" data-edit-action="new-day">安排这一天</button></div>`;
      return;
    }
    const weekdaysOptions = weekdays.map((name, index) => {
      const other = draft.days.find((entry) => entry.weekday === index && entry !== day);
      return `<option value="${index}"${index === day.weekday ? " selected" : ""}>${name}${other ? `（与${escape(other.name || "训练")}对调）` : ""}</option>`;
    }).join("");
    const rows = day.moves.map((row, index) => renderEditRow(core.configuredMove(draft, row), index, day.moves.length)).join("");
    editDay.innerHTML = `<div class="edit-fields">
      ${editField("训练日名称", "name", day.name, "例如推", 20)}
      <label class="field">训练星期<select id="move-weekday">${weekdaysOptions}</select></label>
      ${editField("训练部位", "focus", day.focus, "例如胸、肩、肱三头肌", 36)}
    </div>
    <div class="edit-section-heading"><h3 class="edit-section-title">力量动作</h3>
      <button type="button" class="button button-primary" data-edit-action="add-move" aria-haspopup="dialog">添加动作</button></div>
    ${rows ? `<ol class="edit-moves">${rows}</ol>` : '<p class="empty-state">从动作库添加力量动作，或直接安排有氧。</p>'}
    <div class="edit-section-heading"><h3 class="edit-section-title">训练后有氧</h3></div>
    <div class="cardio-fields">
      ${editField("有氧方式", "cardio-name", day.cardio.name, "例如跑步机坡走", 36)}
      ${editField("时长", "cardio-duration", day.cardio.duration, "例如 20–25 分钟", 25)}
      ${editField("强度提示", "cardio-cue", day.cardio.cue, "例如还能说完整句子", 96)}
    </div>
    <div class="set-rest"><button type="button" class="text-button" data-edit-action="rest">设为休息日</button></div>`;
  }

  function openEditor() {
    draft = core.clone(plan);
    editVersion = stored;
    editWeekday = currentDay()?.weekday ?? 0;
    message("plan-feedback");
    message("editor-status");
    renderEditor();
    editor.showModal();
  }

  function loadRecommendation(days) {
    if (!editor.open) openEditor();
    draft.days = days;
    editWeekday = days[0].weekday;
    renderEditor();
    message("editor-status", "已载入方案。可继续调整，保存计划后应用。");
  }

  function saveEditor() {
    const invalid = draft.days.find((day) => !plain(day.name) ||
      day.moves.some((row) => !Number.isInteger(row.sets) || row.sets < 1 || !plain(row.reps)));
    if (invalid) {
      editWeekday = invalid.weekday;
      renderEditor();
      message("editor-status", `${weekdays[invalid.weekday]}的训练日名称、正整数组数和次数或时长需要填写完整。`);
      return;
    }
    if (storedPlan() !== editVersion) {
      message("editor-status", "另一个标签页保存了计划。关闭编辑后重新打开，可加载最新安排。");
      return;
    }
    const serialized = JSON.stringify(draft);
    try {
      localStorage.setItem(core.key, serialized);
    } catch {
      message("editor-status", "浏览器空间不足或禁止保存。可缩减自定义 GIF 后重试。");
      return;
    }
    stored = serialized;
    plan = core.read(serialized);
    currentId = plan.days.find((day) => day.weekday === editWeekday)?.id ?? currentId;
    releaseExports();
    editor.close();
    renderPlan();
    message("plan-feedback", "已保存训练计划。");
  }

  function catalogRow(move) {
    const summary = [move.muscles, move.equipment, move.group === "custom" ? "自定义" : ""]
      .filter(Boolean).join(" · ");
    return `<article class="catalog-item">
      <div class="catalog-image">${thumbnail(move)}</div>
      <div><h3>${escape(move.name)}</h3><p>${escape(summary)}</p></div>
      <div class="catalog-buttons">
        <button type="button" data-preview="${move.id}" aria-label="查看${escape(move.name)}示范">${files.gifName(move) ? "示范" : "详情"}</button>
        ${catalogMode !== "browse" ? `<button class="catalog-select" type="button" data-choose="${move.id}"
          aria-label="选择${escape(move.name)}">选择</button>` : ""}
      </div>
    </article>`;
  }

  function renderCatalog() {
    const entries = core.filter(draft ?? plan, search.value, bodyPart.value);
    catalogList.innerHTML = entries.map(catalogRow).join("") || '<p class="empty-state">没有匹配的动作，试试动作名称、部位或器械。</p>';
  }

  function openCatalog(mode, index) {
    catalogMode = mode;
    replacingIndex = index;
    const day = draft && chosenDay();
    const title = { browse: "动作库", add: "添加动作", replace: "替换动作" }[mode];
    get("catalog-title").textContent = title;
    get("catalog-context").textContent = day
      ? `${weekdays[day.weekday]} · ${day.name}`
      : `${core.catalog.length} 个带 GIF 的动作示范`;
    get("new-custom").hidden = mode === "browse";
    search.value = "";
    bodyPart.value = "";
    renderCatalog();
    catalog.showModal();
  }

  function chooseMove(move) {
    const day = chosenDay();
    const row = { id: move.id, sets: move.sets, reps: move.reps };
    if (catalogMode === "replace") {
      day.moves[replacingIndex] = row;
    } else {
      day.moves.push(row);
    }
    catalog.close();
    renderEditor();
    editDay.querySelector('[data-edit-action="add-move"]').focus();
  }

  function setAttachment(gif) {
    customGif = gif;
    message("custom-attachment", gif ? "GIF 已添加" : "");
    get("clear-custom-file").hidden = !gif;
  }

  function openCustom(move) {
    editingCustom = move;
    customForm.reset();
    for (const name of ["name", "muscles", "equipment"]) customForm.elements.namedItem(name).value = move?.[name] ?? "";
    customForm.elements.namedItem("steps").value = move?.steps.join("\n") ?? "";
    get("custom-title").textContent = move ? "编辑自定义动作" : "新建自定义动作";
    get("save-custom").disabled = false;
    setAttachment(move?.gif ?? "");
    message("custom-status");
    customDialog.showModal();
  }

  async function readCustomFile(file) {
    const request = ++fileRequest;
    get("save-custom").disabled = true;
    message("custom-status");
    try {
      if (file.size > 1048576) throw new Error("请选择 1 MB 以内的 GIF。");
      const signature = await file.slice(0, 6).text();
      if (!["GIF87a", "GIF89a"].includes(signature)) throw new Error("请选择有效的 GIF 文件。");
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("动图读取失败，请重新选择。"));
        reader.readAsDataURL(file);
      });
      if (request === fileRequest && customDialog.open) setAttachment(data.replace(/^data:[^;]*;/, "data:image/gif;"));
    } catch (error) {
      if (request === fileRequest) {
        customFile.value = "";
        message("custom-status", error.message || "动图读取失败。");
      }
    } finally {
      if (request === fileRequest) get("save-custom").disabled = false;
    }
  }

  function saveCustom(event) {
    event.preventDefault();
    const form = new FormData(customForm);
    const name = plain(form.get("name"));
    if (!name) {
      message("custom-status", "请填写动作名称。");
      return;
    }
    const move = {
      id: editingCustom?.id ?? core.newId("custom"),
      group: "custom",
      name,
      muscles: plain(form.get("muscles")),
      equipment: plain(form.get("equipment")),
      steps: String(form.get("steps")).split(/\r?\n/).map(plain).filter(Boolean),
      sets: editingCustom?.sets ?? 3,
      reps: editingCustom?.reps ?? "8–12 次",
      gif: customGif,
    };
    const index = draft.custom.findIndex((entry) => entry.id === move.id);
    if (index < 0) draft.custom.push(move);
    else draft.custom[index] = move;
    customDialog.close();
    if (catalog.open) chooseMove(move);
    else renderEditor();
  }

  function editInput(event) {
    const input = event.target;
    const day = chosenDay();
    const field = input.dataset.dayField;
    const rowField = input.dataset.rowField;
    if (field?.startsWith("cardio-")) day.cardio[field.slice(7)] = input.value;
    else if (field) {
      day[field] = input.value;
      if (field === "name") editWeek.querySelector(`[data-weekday="${editWeekday}"] span`).textContent = input.value || "训练";
    } else if (rowField) {
      const row = day.moves[Number(input.closest("[data-row]").dataset.row)];
      row[rowField] = rowField === "sets" ? Number(input.value) : input.value;
    }
  }

  function editAction(event) {
    const button = event.target.closest("[data-edit-action]");
    if (!button) return;
    const action = button.dataset.editAction;
    const day = chosenDay();
    const index = Number(button.closest("[data-row]")?.dataset.row);
    if (action === "add-move") {
      openCatalog("add");
      return;
    }
    if (action === "replace") {
      openCatalog("replace", index);
      return;
    }
    if (action === "edit-custom") {
      openCustom(core.find(draft, day.moves[index].id));
      return;
    }
    if (action === "new-day") core.addDay(draft, editWeekday);
    if (action === "rest") draft.days = draft.days.filter((entry) => entry.id !== day.id);
    if (action === "remove") day.moves.splice(index, 1);
    if (action === "up" || action === "down") {
      const next = index + (action === "up" ? -1 : 1);
      [day.moves[index], day.moves[next]] = [day.moves[next], day.moves[index]];
    }
    renderEditor();
  }

  tabs.addEventListener("click", (event) => {
    const button = event.target.closest("[data-day]");
    if (button) selectDay(plan.days.find((day) => day.id === button.dataset.day));
  });
  tabs.addEventListener("keydown", (event) => {
    const index = plan.days.indexOf(currentDay());
    const last = plan.days.length - 1;
    const target = {
      ArrowLeft: index === 0 ? last : index - 1, ArrowRight: index === last ? 0 : index + 1,
      Home: 0, End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectDay(plan.days[target], true);
  });
  panels.addEventListener("click", (event) => {
    const card = event.target.closest("[data-move]");
    const day = currentDay();
    if (card) openMovement(core.configuredMove(plan, day.moves[Number(card.dataset.move)]), `${weekdays[day.weekday]} · ${day.name}`);
    if (event.target.closest("[data-export-day]")) openExport("day");
    if (event.target.closest("[data-edit-day]")) openEditor();
  });
  get("edit-plan").addEventListener("click", openEditor);
  get("export-all").addEventListener("click", () => openExport("all"));
  get("browse-library").addEventListener("click", () => openCatalog("browse"));
  get("motion-toggle").addEventListener("click", () => setMotion(!motionPlaying));
  exportDialog.addEventListener("change", updateExportLinks);
  editWeek.addEventListener("click", (event) => {
    const button = event.target.closest("[data-weekday]");
    if (!button) return;
    editWeekday = Number(button.dataset.weekday);
    renderEditor();
    editWeek.querySelector(`[data-weekday="${editWeekday}"]`).focus();
  });
  editDay.addEventListener("input", editInput);
  editDay.addEventListener("click", editAction);
  editDay.addEventListener("change", (event) => {
    if (event.target.id !== "move-weekday") return;
    const weekday = Number(event.target.value);
    core.moveDay(draft, chosenDay(), weekday);
    editWeekday = weekday;
    renderEditor();
    get("move-weekday").focus();
  });
  get("reset-plan").addEventListener("click", () => {
    draft.days = core.defaults().days;
    editWeekday = draft.days[0].weekday;
    renderEditor();
    message("editor-status", "已恢复默认日程与动作。点击保存计划后应用。");
  });
  get("save-plan").addEventListener("click", saveEditor);
  search.addEventListener("input", renderCatalog);
  bodyPart.replaceChildren(
    new Option("全部部位", ""),
    ...core.bodyParts.map(({ id, label }) => new Option(label, id)),
  );
  bodyPart.addEventListener("change", renderCatalog);
  catalogList.addEventListener("click", (event) => {
    const preview = event.target.closest("[data-preview]");
    if (preview) openMovement(core.find(draft ?? plan, preview.dataset.preview), "动作库");
    const choose = event.target.closest("[data-choose]");
    if (choose) chooseMove(core.find(draft, choose.dataset.choose));
  });
  get("new-custom").addEventListener("click", () => openCustom());
  customFile.addEventListener("change", () => {
    if (customFile.files[0]) readCustomFile(customFile.files[0]);
  });
  get("clear-custom-file").addEventListener("click", () => {
    fileRequest += 1;
    get("save-custom").disabled = false;
    customFile.value = "";
    setAttachment("");
    message("custom-status");
  });
  customForm.addEventListener("submit", saveCustom);

  for (const dialog of [moveDialog, exportDialog, catalog, editor, customDialog]) {
    for (const close of dialog.querySelectorAll("[data-close]")) close.addEventListener("click", () => dialog.close());
  }
  moveDialog.addEventListener("close", () => {
    if (!moveDialog.open) moveImage.removeAttribute("src");
  });
  customDialog.addEventListener("close", () => {
    if (!customDialog.open) fileRequest += 1;
  });
  editor.addEventListener("close", () => {
    if (editor.open) return;
    draft = undefined;
    const refreshed = storedPlan();
    if (refreshed === stored) return;
    stored = refreshed;
    plan = core.read(stored);
    renderPlan();
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== core.key || editor.open) return;
    stored = event.newValue;
    plan = core.read(stored);
    renderPlan();
  });
  get("notes").innerHTML = core.source.notes.map((note) => `
    <div class="note"><h3>${escape(note.title)}</h3><p>${escape(note.text)}</p></div>`).join("");
  globalThis.setupPlanRecommendations({
    preview: (move) => openMovement(move, "推荐方案"),
    load: loadRecommendation,
  });
  renderPlan();
})();
