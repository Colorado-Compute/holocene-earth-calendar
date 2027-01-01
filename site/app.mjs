import {
  HEC_MONTHS,
  computeMatrixData,
  fromHoloceneEarth,
  localIsoNow,
  toHoloceneEarth,
} from "./holocene-earth.mjs";

const state = {
  mode: "holocene",
  loc: "boulder",
  layers: {
    moons: true,
    forces: true,
    moonlight: true,
    geo: true,
  },
  todayIso: localIsoNow(),
  selectedIso: localIsoNow(),
};

function clearEl(el) {
  el.replaceChildren();
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatDayLen(hours) {
  const totalMin = Math.round(hours * 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function renderTodayCard() {
  const hec = toHoloceneEarth(state.todayIso);
  const primary = document.getElementById("today-primary");
  const secondary = document.getElementById("today-secondary");
  primary.textContent = `${hec.lunarGlyph} ${hec.formattedFull}`;
  secondary.textContent = `Day ${hec.dayOfYear}/${hec.yearLength} · ${hec.quarterName} · REC: ${hec.romanLabel}`;
}

function renderInspector(cell) {
  const title = document.getElementById("insp-title");
  const badge = document.getElementById("insp-badge");
  const metrics = document.getElementById("insp-metrics");
  const note = document.getElementById("insp-note");

  if (!cell) {
    title.textContent = "Select any day cell to inspect physical layers";
    badge.textContent = "";
    clearEl(metrics);
    note.textContent = "Click any date in the 12-month matrix to view dual dates, daylight, temperature, tidal ratio, and geomagnetic coupling.";
    return;
  }

  const primaryLabel = state.mode === "holocene" ? cell.hecFull : cell.romanLabel;
  const secondaryLabel = state.mode === "holocene" ? `REC ${cell.romanLabel}` : cell.hecFull;
  title.textContent = `${cell.glyph ? `${cell.glyph} ` : ""}${primaryLabel} (${secondaryLabel})`;
  badge.textContent = cell.milestone || "";

  const tempLabel = state.loc === "null" ? "Sea Temp" : "Temp (Boulder)";
  const items = [
    ["Daylight", formatDayLen(cell.dayLenHours)],
    [tempLabel, `${cell.tempC.toFixed(1)} °C`],
    ["Solar Zenith", `${cell.solarZenithDeg.toFixed(1)}°`],
    ["Tide Ratio", `${cell.tide.toFixed(2)}x Moon`],
    ["Geo Coupling", `${cell.geoPct}%${cell.isGeoPeak ? " (Peak)" : ""}`],
    ["Moonlight Wave", cell.brightEve ? "Active (5-night)" : "Quiet"],
  ];

  clearEl(metrics);
  for (const [k, v] of items) {
    const card = el("div", "metric");
    card.appendChild(el("div", "metric-k", k));
    card.appendChild(el("div", "metric-v", v));
    metrics.appendChild(card);
  }
  note.textContent = `ISO ${cell.iso} · Solar longitude ${cell.solarLambdaDeg}° · Earth-Sun distance ${cell.solarDistanceAu} AU.`;
}

function renderMatrix() {
  const panel = document.getElementById("matrix-panel");
  panel.classList.toggle("rec-mode", state.mode === "roman");

  const data = computeMatrixData(state.mode, state.loc);
  document.getElementById("matrix-title").textContent = data.title;
  document.getElementById("matrix-subtitle").textContent = data.subtitle;
  document.getElementById("matrix-stats").textContent = `${data.brightEveCount} Moonlight days · ${data.geoPeakCount} Geo peak days`;

  const grid = document.getElementById("matrix-grid");
  clearEl(grid);

  const header = el("div", "matrix-header");
  header.appendChild(el("div", "col-num", ""));
  for (let d = 1; d <= 32; d++) {
    header.appendChild(el("div", "col-num", String(d)));
  }
  grid.appendChild(header);

  let selectedCell = null;

  for (const row of data.rows) {
    const rowEl = el("div", "matrix-row");
    const label = el("div", "row-label");
    const sw = el("span", "row-swatch");
    sw.style.backgroundColor = row.color;
    label.appendChild(sw);
    label.appendChild(el("span", "", row.label));
    rowEl.appendChild(label);

    for (const cell of row.cells) {
      const btn = el("button", "day-cell");
      btn.type = "button";
      const showGlyph = state.layers.moons && cell.glyph;
      btn.textContent = showGlyph ? cell.glyph : String(cell.dayNum);

      if (state.layers.moonlight && cell.brightEve) btn.classList.add("moonlight");
      if (state.layers.forces && cell.milestone) btn.classList.add("force");
      if (state.layers.geo && cell.isGeoPeak) btn.classList.add("geo");
      if (row.card && cell.dayNum === 1) btn.classList.add("card-start");
      if (cell.iso === state.todayIso) btn.classList.add("today");
      if (cell.iso === state.selectedIso) {
        btn.classList.add("selected");
        selectedCell = cell;
      }

      const parts = [
        `${row.label} ${cell.dayNum}`,
        cell.hecCompact,
        `REC ${cell.romanLabel}`,
        cell.glyph ? `${cell.lunarLabel} Moon` : cell.lunarLabel,
      ];
      if (cell.brightEve) parts.push("5-night Moonlight wave");
      if (cell.isGeoPeak) parts.push("Geo equinox peak");
      if (cell.milestone) parts.push(cell.milestone);
      btn.setAttribute("aria-label", parts.join(", "));
      btn.setAttribute("aria-pressed", cell.iso === state.selectedIso ? "true" : "false");
      btn.title = parts.join(" · ");

      btn.addEventListener("click", () => {
        state.selectedIso = cell.iso;
        renderMatrix();
      });
      rowEl.appendChild(btn);
    }
    grid.appendChild(rowEl);
  }

  if (!selectedCell && data.rows.length > 0 && data.rows[0].cells.length > 0) {
    selectedCell = data.rows[0].cells[0];
  }
  renderInspector(selectedCell);
}

function renderMonthsTable() {
  const tbody = document.getElementById("months-tbody");
  clearEl(tbody);
  HEC_MONTHS.forEach((m, idx) => {
    const tr = el("tr");
    tr.appendChild(el("td", "", String(idx + 1)));
    const nameTd = el("td");
    nameTd.appendChild(el("strong", "", m.name));
    tr.appendChild(nameTd);
    tr.appendChild(el("td", "", m.quarterName));
    tr.appendChild(el("td", "", `${m.arcDeg}° to ${m.arcDeg + 30}°`));
    tr.appendChild(el("td", "", idx === 0 ? "30d (31d leap)" : `${m.baseDays}d`));
    tr.appendChild(el("td", "", `${m.meanArcDays.toFixed(2)}d`));
    tr.appendChild(el("td", "", m.note));
    tbody.appendChild(tr);
  });
}

function initConverters() {
  const isoIn = document.getElementById("conv-iso-in");
  const isoOut = document.getElementById("conv-iso-out");
  const hecYear = document.getElementById("conv-hec-year");
  const hecMonth = document.getElementById("conv-hec-month");
  const hecDay = document.getElementById("conv-hec-day");
  const hecOut = document.getElementById("conv-hec-out");

  clearEl(hecMonth);
  HEC_MONTHS.forEach((m, idx) => {
    const opt = el("option", "", `${idx + 1}. ${m.name} (${idx === 0 ? "30/31" : m.baseDays}d)`);
    opt.value = String(idx + 1);
    hecMonth.appendChild(opt);
  });

  function updateIsoToHec() {
    isoOut.classList.remove("error");
    try {
      const hec = toHoloceneEarth(isoIn.value);
      isoOut.textContent = `${hec.lunarGlyph} ${hec.formattedFull} · Day ${hec.dayOfYear}/${hec.yearLength} (${hec.quarterName}, arc ${hec.solarArcDeg}°)`;
    } catch (err) {
      isoOut.classList.add("error");
      isoOut.textContent = err instanceof Error ? err.message : String(err);
    }
  }

  function updateHecToIso() {
    hecOut.classList.remove("error");
    try {
      const y = Number(hecYear.value);
      const m = Number(hecMonth.value);
      const d = Number(hecDay.value);
      const iso = fromHoloceneEarth(y, m, d);
      const hec = toHoloceneEarth(iso);
      hecOut.textContent = `${iso} (REC ${hec.romanLabel}) · ${hec.lunarGlyph} ${hec.lunarDayLabel}`;
    } catch (err) {
      hecOut.classList.add("error");
      hecOut.textContent = err instanceof Error ? err.message : String(err);
    }
  }

  const startIso = state.todayIso;
  isoIn.value = startIso;
  const startHec = toHoloceneEarth(startIso);
  hecYear.value = String(startHec.holoceneYear);
  hecMonth.value = String(startHec.monthIndex);
  hecDay.value = String(startHec.dayInMonth);

  isoIn.addEventListener("input", updateIsoToHec);
  hecYear.addEventListener("input", updateHecToIso);
  hecMonth.addEventListener("change", updateHecToIso);
  hecDay.addEventListener("input", updateHecToIso);

  updateIsoToHec();
  updateHecToIso();
}

function initControls() {
  const modeHec = document.getElementById("mode-hec");
  const modeRec = document.getElementById("mode-rec");
  const locBoulder = document.getElementById("loc-boulder");
  const locNull = document.getElementById("loc-null");

  function syncButtons() {
    modeHec.classList.toggle("active", state.mode === "holocene");
    modeHec.setAttribute("aria-pressed", String(state.mode === "holocene"));
    modeRec.classList.toggle("active", state.mode === "roman");
    modeRec.setAttribute("aria-pressed", String(state.mode === "roman"));
    locBoulder.classList.toggle("active", state.loc === "boulder");
    locBoulder.setAttribute("aria-pressed", String(state.loc === "boulder"));
    locNull.classList.toggle("active", state.loc === "null");
    locNull.setAttribute("aria-pressed", String(state.loc === "null"));
  }

  modeHec.addEventListener("click", () => {
    state.mode = "holocene";
    syncButtons();
    renderMatrix();
  });
  modeRec.addEventListener("click", () => {
    state.mode = "roman";
    syncButtons();
    renderMatrix();
  });
  locBoulder.addEventListener("click", () => {
    state.loc = "boulder";
    syncButtons();
    renderMatrix();
  });
  locNull.addEventListener("click", () => {
    state.loc = "null";
    syncButtons();
    renderMatrix();
  });

  document.querySelectorAll(".layer-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-layer");
      state.layers[key] = !state.layers[key];
      btn.classList.toggle("active", state.layers[key]);
      btn.setAttribute("aria-pressed", String(state.layers[key]));
      renderMatrix();
    });
  });
}

renderTodayCard();
initControls();
initConverters();
renderMonthsTable();
renderMatrix();
