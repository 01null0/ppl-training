"use strict";

globalThis.PPL_EXPORT = (() => {
  const { weekdays, escape, source, configuredMove } = globalThis.PPL_PLAN;
  const posters = globalThis.PPL_POSTERS;
  const text = new TextEncoder();
  const crcTable = new Uint32Array(256);
  const mediaUrls = new Map();

  for (let index = 0; index < crcTable.length; index += 1) {
    let crc = index;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    crcTable[index] = crc;
  }

  function decode(base64) {
    return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  }

  function picture(move, format) {
    if (move.group === "custom") return format === "gif" ? move.gif : "";
    if (format === "gif") return `./gif-${move.id}.gif`;
    if (!mediaUrls.has(move.id)) {
      const data = posters[move.id];
      if (!data) return "";
      const blob = new Blob([decode(data)], { type: "image/webp" });
      mediaUrls.set(move.id, URL.createObjectURL(blob));
    }
    return mediaUrls.get(move.id);
  }

  function gifName(move) {
    return move.group !== "custom" || move.gif ? `gifs/${move.id}.gif` : "";
  }

  function snapshot(state, ids) {
    const days = ids ? state.days.filter((day) => ids.includes(day.id)) : state.days;
    return days.map((day) => ({
      ...day,
      cardio: { ...day.cardio },
      moves: day.moves.map((row) => configuredMove(state, row)).filter(Boolean),
    }));
  }

  function hasCardio(day) {
    const { name, duration, cue } = day.cardio;
    return Boolean(name || duration || cue);
  }

  function encodeCell(value) {
    let str = String(value ?? "");
    if (/^\s*[=+@-]/.test(str)) str = "'" + str;
    return '"' + str.replaceAll('"', '""') + '"';
  }

  function csv(days) {
    const rows = [["训练日", "类型", "顺序", "动作", "主要部位", "器械", "组数", "次数或时长", "提示", "动图包内文件"]];
    for (const day of days) {
      const title = `${weekdays[day.weekday]} · ${day.name}`;
      for (const [index, move] of day.moves.entries()) {
        rows.push([title, "力量", index + 1, move.name, move.muscles, move.equipment, move.sets,
                   move.reps, move.steps.join(" "), gifName(move)]);
      }
      if (hasCardio(day)) {
        rows.push([title, "有氧", day.moves.length + 1, day.cardio.name || "有氧运动", "", "", "",
                   day.cardio.duration, day.cardio.cue, ""]);
      }
    }
    return text.encode("\ufeff" + rows.map((row) => row.map(encodeCell).join(",")).join("\r\n") + "\r\n");
  }

  function offlineHtml(days) {
    const body = days.map((day) => {
      const title = `${weekdays[day.weekday]} · ${day.name}`;
      const cards = day.moves.map((move, index) => {
        const name = escape(move.name);
        const notes = move.steps.map((step) => `<li>${escape(step)}</li>`).join("");
        const gif = gifName(move);
        const preview = gif ? `<img src="${gif}" loading="lazy" width="512" height="352" alt="${name}示意动图">
          <a href="${gif}" download>保存 GIF</a>` : "";
        const information = notes || preview ? `<details><summary>查看${gif ? "示范与" : ""}动作要点</summary>
          ${preview}${notes ? `<ol>${notes}</ol>` : ""}</details>` : "";
        return `<article><h3>${index + 1}. ${name}</h3>
          <p><strong>${move.sets} 组 × ${escape(move.reps)}</strong>${move.equipment ? ` · ${escape(move.equipment)}` : ""}</p>
          ${information}</article>`;
      }).join("");
      const cardio = hasCardio(day) ? `<p class="cardio"><strong>有氧</strong>　${escape(day.cardio.name)}
        ${escape(day.cardio.duration)}　${escape(day.cardio.cue)}</p>` : "";
      return `<section><h2>${escape(title)}${day.focus ? ` · ${escape(day.focus)}` : ""}</h2>
        <div class="grid">${cards}</div>${cardio}</section>`;
    }).join("");

    const tips = source.notes.map((note) => `<li><strong>${escape(note.title)}</strong>　${escape(note.text)}</li>`).join("");
    return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>训练计划</title>
<style>
  *{box-sizing:border-box}body{margin:0;background:#f3f4ee;color:#182319;font:16px/1.6 system-ui,sans-serif}
  main{max-width:69rem;margin:auto;padding:1rem}header{background:#273a2b;color:#fff;border-radius:.75rem;padding:1rem 1.3rem}
  h1,h2,h3,p{margin:0}h1{font-size:1.7rem}h2{margin-bottom:.4rem;font-size:1.2rem}h3{font-size:1rem}
  a{color:inherit;text-underline-offset:.2em}header a{color:#d8f65a;display:inline-block;margin-top:.3rem}
  section{margin:1.25rem 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(16rem,100%),1fr));gap:.65rem;align-items:start}
  article{background:#fff;border:1px solid #dbe1d6;border-radius:.6rem;padding:.72rem}article p{font-size:.9rem;color:#405342}
  summary{cursor:pointer;margin-top:.4rem;font-weight:700}img{display:block;width:100%;height:auto;border-radius:.3rem;margin:.4rem 0}
  ol,ul{padding-left:1.2rem}.cardio{margin-top:.6rem;background:#e7eee0;border-radius:.5rem;padding:.6rem .8rem}
</style></head><body><main>
<header><h1>训练计划</h1><a href="training.csv" download>保存训练表 CSV</a></header>
${body}
<section><h2>训练提示</h2><ul>${tips}</ul></section>
</main></body></html>`;
  }

  function crc32(bytes) {
    let result = 0xffffffff;
    for (const byte of bytes) result = (result >>> 8) ^ crcTable[(result ^ byte) & 255];
    return (result ^ 0xffffffff) >>> 0;
  }

  function zip(entries) {
    const local = [];
    const directory = [];
    let offset = 0;
    let directoryLength = 0;

    for (const { path, bytes } of entries) {
      const name = text.encode(path);
      const crc = crc32(bytes);
      const fileHeader = new DataView(new ArrayBuffer(30));
      fileHeader.setUint32(0, 0x04034b50, true);
      fileHeader.setUint16(4, 20, true);
      fileHeader.setUint16(6, 0x0800, true);
      fileHeader.setUint16(12, 0x0021, true);
      fileHeader.setUint32(14, crc, true);
      fileHeader.setUint32(18, bytes.length, true);
      fileHeader.setUint32(22, bytes.length, true);
      fileHeader.setUint16(26, name.length, true);
      local.push(fileHeader.buffer, name, bytes);

      const fileRecord = new DataView(new ArrayBuffer(46));
      fileRecord.setUint32(0, 0x02014b50, true);
      fileRecord.setUint16(4, 20, true);
      fileRecord.setUint16(6, 20, true);
      fileRecord.setUint16(8, 0x0800, true);
      fileRecord.setUint16(14, 0x0021, true);
      fileRecord.setUint32(16, crc, true);
      fileRecord.setUint32(20, bytes.length, true);
      fileRecord.setUint32(24, bytes.length, true);
      fileRecord.setUint16(28, name.length, true);
      fileRecord.setUint32(42, offset, true);
      directory.push(fileRecord.buffer, name);
      directoryLength += fileRecord.byteLength + name.length;
      offset += fileHeader.byteLength + name.length + bytes.length;
    }

    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, entries.length, true);
    end.setUint16(10, entries.length, true);
    end.setUint32(12, directoryLength, true);
    end.setUint32(16, offset, true);
    return new Blob([...local, ...directory, end.buffer], { type: "application/zip" });
  }

  async function bundle(days, csvBytes) {
    const entries = [
      { path: "index.html", bytes: text.encode(offlineHtml(days)) },
      { path: "training.csv", bytes: csvBytes },
    ];
    const included = new Map();
    for (const day of days) {
      for (const move of day.moves) {
        const path = gifName(move);
        if (!path || included.has(path)) continue;
        included.set(path, move);
      }
    }
    const gifs = await Promise.all([...included].map(async ([path, move]) => {
      if (move.group === "custom") {
        return { path, bytes: decode(move.gif.split(",", 2)[1]) };
      }
      const response = await fetch(picture(move, "gif"));
      if (!response.ok) throw new Error(`Unable to download animation for ${move.id}.`);
      return { path, bytes: new Uint8Array(await response.arrayBuffer()) };
    }));
    return zip([...entries, ...gifs]);
  }

  function filename(value) {
    return value.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").replace(/[ .]+$/, "");
  }

  return { picture, gifName, snapshot, hasCardio, csv, bundle, filename };
})();
