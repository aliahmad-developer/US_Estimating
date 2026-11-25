
      "use strict";
      /* All figures below are intentionally fabricated demo figures. They do not represent US Estimating's actual prices, client work, or confidential records. */
      const divExamples = [
        {
          id: "concrete",
          title: "Concrete",
          desc: "Footings, slabs and cast-in-place quantities with example costing.",
          rows: [
            ["Spread footings", "CY", 35.5, 165],
            ["Slab on grade", "CY", 92, 158],
            ["Grade beams", "CY", 24, 184],
            ["Reinforcing steel", "LB", 16800, 1.42],
            ["Formwork", "SF", 4650, 7.8],
          ],
          qty: [
            ["Footing concrete", "Plan takeoff", "CY", 35.5, "S-102"],
            ["Slab on grade", "6 in × measured area", "CY", 92, "S-103"],
            ["Grade beams", "Linear footing runs", "CY", 24, "S-102"],
            ["Rebar reinforcement", "Bar schedule", "LB", 16800, "S-203"],
          ],
        },
        {
          id: "demolition",
          title: "Demolition",
          desc: "Selective removals, measured quantities, and associated cost items.",
          rows: [
            ["Interior partitions", "SF", 4200, 3.75],
            ["Suspended ceilings", "SF", 3800, 2.15],
            ["Existing flooring", "SF", 3100, 2.65],
            ["Concrete removal", "CY", 45, 105],
            ["Disposal containers", "EA", 9, 440],
          ],
          qty: [
            ["Partition demolition", "Wall areas", "SF", 4200, "A-100"],
            ["Ceiling removal", "Reflected ceiling plan", "SF", 3800, "A-120"],
            ["Flooring removal", "Finish schedule", "SF", 3100, "A-130"],
            ["Existing slab", "Survey plan", "CY", 45, "C-104"],
          ],
        },
        {
          id: "mep",
          title: "MEP",
          desc: "Mechanical, electrical and plumbing examples in separate worksheets.",
          rows: [
            ["Supply ductwork", "LF", 485, 38],
            ["Air diffusers", "EA", 28, 190],
            ["LED fixtures", "EA", 96, 215],
            ["Domestic piping", "LF", 390, 23],
            ["Plumbing fixtures", "EA", 19, 680],
          ],
          qty: [
            ["Supply ductwork", "Mechanical", "LF", 485, "M-101"],
            ["Ceiling diffusers", "Mechanical", "EA", 28, "M-104"],
            ["Lighting fixtures", "Electrical", "EA", 96, "E-201"],
            ["Supply piping", "Plumbing", "LF", 390, "P-101"],
          ],
        },
        {
          id: "metal",
          title: "Metal Framing",
          desc: "Wall framing calculations, tracks and accessory quantities.",
          rows: [
            ["Metal studs", "EA", 620, 13.2],
            ["Top/bottom track", "LF", 1980, 3.15],
            ["Door headers", "EA", 24, 72],
            ["Framing clips", "EA", 250, 5.5],
            ["Installation labor", "HR", 310, 48],
          ],
          qty: [
            [
              "Interior partitions",
              "Stud spacing 16 in OC",
              "EA",
              620,
              "A-201",
            ],
            ["Track", "Perimeter lengths", "LF", 1980, "A-201"],
            ["Door headers", "Door schedule", "EA", 24, "A-601"],
            ["Clip anchors", "Stud plan", "EA", 250, "A-201"],
          ],
        },
        {
          id: "roof",
          title: "Roofing",
          desc: "Roof assembly, insulation, flashing and drainage calculations.",
          rows: [
            ["Roof membrane", "SF", 12600, 4.65],
            ["Rigid insulation", "SF", 12600, 3.2],
            ["Metal flashing", "LF", 820, 15.5],
            ["Roof drains", "EA", 12, 390],
            ["Roof access hatch", "EA", 2, 1850],
          ],
          qty: [
            ["Roof membrane", "Roof plan net area", "SF", 12600, "A-301"],
            ["Insulation", "Roof assembly area", "SF", 12600, "A-302"],
            ["Perimeter flashing", "Roof edge length", "LF", 820, "A-301"],
            ["Drain locations", "Roof plan", "EA", 12, "A-303"],
          ],
        },
        {
          id: "wood",
          title: "Wood Framing",
          desc: "Studs, joists, framing lumber and sheathing with quantity analysis.",
          rows: [
            ["2×6 studs", "EA", 840, 8.6],
            ["Floor joists", "EA", 215, 35],
            ["Roof rafters", "EA", 148, 52],
            ["Wall sheathing", "SF", 9450, 2.95],
            ["Connectors", "EA", 460, 7.8],
          ],
          qty: [
            ["2×6 studs", "Stud schedule", "EA", 840, "S-301"],
            ["Floor joists", "Framing plan", "EA", 215, "S-302"],
            ["Roof rafters", "Rafter schedule", "EA", 148, "S-401"],
            ["Sheathing", "Net wall area", "SF", 9450, "A-201"],
          ],
        },
        {
          id: "millwork",
          title: "Millwork",
          desc: "Cabinetry, counters and trim item schedules.",
          rows: [
            ["Base cabinets", "LF", 168, 185],
            ["Wall cabinets", "LF", 135, 165],
            ["Countertop", "SF", 260, 92],
            ["Wood trim", "LF", 890, 9.8],
            ["Reception desk", "EA", 1, 8800],
          ],
          qty: [
            ["Base cabinetry", "Joinery schedule", "LF", 168, "A-701"],
            ["Wall cabinetry", "Joinery schedule", "LF", 135, "A-701"],
            ["Countertop", "Detail references", "SF", 260, "A-702"],
            ["Wood trim", "Finish schedule", "LF", 890, "A-603"],
          ],
        },
        {
          id: "masonry",
          title: "Masonry",
          desc: "CMU wall quantities, grout, reinforcement and masonry labor.",
          rows: [
            ["8 in CMU", "SF", 7100, 12.2],
            ["Grouted cells", "CY", 42, 205],
            ["Reinforcing steel", "LB", 3600, 1.55],
            ["Bond beam", "LF", 680, 16.8],
            ["Masonry labor", "HR", 450, 52],
          ],
          qty: [
            ["CMU wall area", "Net wall areas", "SF", 7100, "A-401"],
            ["Grouted cells", "Vertical cells", "CY", 42, "S-201"],
            ["Wall reinforcement", "Bar schedule", "LB", 3600, "S-201"],
            ["Bond beam", "Wall lengths", "LF", 680, "A-401"],
          ],
        },
        {
          id: "finishes",
          title: "Finishes & Drywall",
          desc: "Partition board, painting, flooring and finish takeoff worksheets.",
          rows: [
            ["Gypsum board", "SF", 18600, 2.85],
            ["Joint finishing", "SF", 18600, 1.15],
            ["Interior painting", "SF", 24000, 1.45],
            ["Vinyl flooring", "SF", 7200, 5.6],
            ["Acoustical ceilings", "SF", 5800, 6.4],
          ],
          qty: [
            ["Gypsum board", "Partition elevation", "SF", 18600, "A-201"],
            ["Painting", "Wall finish area", "SF", 24000, "A-602"],
            ["Vinyl flooring", "Room finish schedule", "SF", 7200, "A-602"],
            ["ACT ceiling", "Ceiling plan", "SF", 5800, "A-501"],
          ],
        },
        {
          id: "equipment",
          title: "Equipment",
          desc: "Equipment schedules, installation allowances and component counts.",
          rows: [
            ["Mechanical units", "EA", 6, 12400],
            ["Control panels", "EA", 8, 2450],
            ["Service equipment", "EA", 12, 740],
            ["Installation / rigging", "HR", 210, 85],
            ["Startup and testing", "EA", 6, 1250],
          ],
          qty: [
            ["Mechanical units", "Equipment list", "EA", 6, "M-601"],
            ["Control panels", "Controls schedule", "EA", 8, "E-601"],
            ["Service equipment", "Equipment list", "EA", 12, "M-601"],
            ["Startup events", "Commissioning", "EA", 6, "M-602"],
          ],
        },
      ];
      const money = (v) =>
        Number(v).toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        });
      const dec = (v) =>
        typeof v === "number"
          ? v.toLocaleString("en-US", { maximumFractionDigits: 2 })
          : String(v);
      function newSheet(title, description, cols, rows, note) {
        return { title, description, cols, rows, note };
      }
      function costSheet(title, description, entries) {
        let sum = 0;
        const rows = entries.map(([item, unit, qty, rate]) => {
          const total = Number((qty * rate).toFixed(2));
          sum += total;
          return {
            cells: [item, unit, dec(qty), money(rate), money(total)],
            num: [2, 3, 4],
            calc: "=Quantity × Unit rate",
          };
        });
        rows.push({
          cells: ["ESTIMATED TOTAL", "", "", "", money(sum)],
          total: true,
          num: [4],
        });
        return newSheet(
          title,
          description,
          ["Description", "Unit", "Quantity", "Unit rate", "Amount"],
          rows,
          "Illustrative unit rates and amounts, not a quote or actual client estimate.",
        );
      }
      function quantitySheet(title, description, entries) {
        return newSheet(
          title,
          description,
          ["Description", "Basis / Trade", "Unit", "Quantity", "Drawing ref."],
          entries.map(([name, basis, unit, qty, ref]) => ({
            cells: [name, basis, unit, dec(qty), ref],
            num: [3],
          })),
          "Quantities are illustrative. Real workbooks may contain different formulas, references and measurement details.",
        );
      }
      function summarySheet(title, description, entries) {
        let totals = [0, 0, 0, 0];
        const rows = entries.map(([division, material, labor, equip]) => {
          const total = material + labor + equip;
          [material, labor, equip, total].forEach((n, i) => (totals[i] += n));
          return {
            cells: [
              division,
              money(material),
              money(labor),
              money(equip),
              money(total),
            ],
            num: [1, 2, 3, 4],
          };
        });
        rows.push({
          cells: ["PROJECT TOTAL", ...totals.map(money)],
          total: true,
          num: [1, 2, 3, 4],
        });
        return newSheet(
          title,
          description,
          ["Construction division", "Material", "Labor", "Equipment", "Total"],
          rows,
          "All amounts are fabricated to demonstrate the spreadsheet presentation.",
        );
      }
      function scheduleSheet(title, description, entries) {
        return newSheet(
          title,
          description,
          ["Activity", "Duration", "Starts", "Finishes", "Predecessor"],
          entries.map(([a, d, s, f, dep]) => ({
            cells: [a, `${d} days`, s, f, dep],
          })),
          "Illustrative milestone schedule for viewer demonstration, not a client schedule.",
        );
      }
      const workbookList = [
        {
          id: "complete",
          category: "general",
          title: "Complete Project Estimate",
          short: "Overall cost breakdown",
          subtitle:
            "Example of a multi-division estimate with separate calculations.",
          sheets: [
            summarySheet(
              "Project Cost Summary",
              "Overall estimate · conceptual project",
              [
                ["03 Concrete", 32850, 19840, 6230],
                ["04 Masonry", 27600, 18600, 1820],
                ["05 Metals", 58400, 31200, 8200],
                ["07 Roofing", 29300, 14200, 2400],
                ["09 Finishes", 45100, 23800, 3800],
              ],
            ),
            quantitySheet(
              "Quantity Takeoff",
              "Selected cross-division measurements",
              [
                ["Concrete slab", "Ground floor", "CY", 92, "S-103"],
                ["CMU wall", "Perimeter walls", "SF", 7100, "A-401"],
                ["Structural steel", "Structural plan", "TON", 28.5, "S-201"],
                ["Roof membrane", "Roof plan", "SF", 12600, "A-301"],
                ["Drywall", "Wall area", "SF", 18600, "A-201"],
              ],
            ),
            costSheet("Concrete Costing", "Example extended amounts", [
              ["Slab on grade", "CY", 92, 158],
              ["Spread footings", "CY", 35.5, 165],
              ["Formwork", "SF", 4650, 7.8],
              ["Rebar", "LB", 16800, 1.42],
            ]),
          ],
        },
        {
          id: "takeoffs",
          category: "general",
          title: "Project Material Takeoffs",
          short: "Quantity workbook",
          subtitle:
            "Selected construction quantities, organized by project scope.",
          sheets: [
            quantitySheet("Material Schedule", "Measured quantities by trade", [
              ["Slab concrete", "Concrete", "CY", 92, "S-103"],
              ["Metal studs", "Framing", "EA", 620, "A-201"],
              ["Gypsum board", "Finishes", "SF", 18600, "A-201"],
              ["Roof membrane", "Roofing", "SF", 12600, "A-301"],
              ["Copper piping", "Plumbing", "LF", 390, "P-101"],
            ]),
            quantitySheet(
              "Division Detail",
              "Quantities within a selected scope",
              [
                ["Roof membrane", "Roof assembly", "SF", 12600, "A-301"],
                ["Insulation", "Roof assembly", "SF", 12600, "A-302"],
                ["Metal flashing", "Roof perimeter", "LF", 820, "A-301"],
                ["Roof drains", "Roof plan", "EA", 12, "A-303"],
              ],
            ),
          ],
        },
        {
          id: "labor",
          category: "general",
          title: "Labor & Material Breakdown",
          short: "Separated cost columns",
          subtitle:
            "Example estimate that separates labor, materials and equipment costs.",
          sheets: [
            summarySheet(
              "Labor / Material Detail",
              "Division-level separated costing",
              [
                ["Concrete works", 25500, 18200, 5500],
                ["Metal framing", 18700, 12900, 1200],
                ["Drywall & finishes", 23100, 16900, 2600],
                ["Roofing works", 29000, 13300, 1200],
              ],
            ),
            costSheet("Example Unit Pricing", "Selected priced items", [
              ["Gypsum board", "SF", 18600, 2.85],
              ["Metal studs", "EA", 620, 13.2],
              ["Roof membrane", "SF", 12600, 4.65],
            ]),
          ],
        },
        ...divExamples.map((d) => ({
          id: d.id,
          category: "division",
          title: d.title,
          short: "Trade takeoff workbook",
          subtitle: d.desc,
          sheets: [
            quantitySheet(
              `${d.title} Quantities`,
              "Read-only measurement schedule",
              d.qty,
            ),
            costSheet(
              `${d.title} Costing`,
              "Extended example unit rates",
              d.rows,
            ),
            ...(d.id === "mep"
              ? [
                  scheduleSheet(
                    "Work Sequence",
                    "Illustrative coordination milestones",
                    [
                      [
                        "Rough-in mechanical",
                        12,
                        "Week 2",
                        "Week 4",
                        "Structural work",
                      ],
                      [
                        "Rough-in electrical",
                        10,
                        "Week 3",
                        "Week 5",
                        "Structural work",
                      ],
                      ["Plumbing rough-in", 8, "Week 3", "Week 5", "Framing"],
                      [
                        "Final fixtures",
                        5,
                        "Week 8",
                        "Week 9",
                        "Interior finishes",
                      ],
                    ],
                  ),
                ]
              : []),
          ],
        })),
      ];
      const state = {
        category: "general",
        selected: "complete",
        sheet: 0,
        zoom: 100,
        query: "",
      };
      const $ = (id) => document.getElementById(id);
      const esc = (s) =>
        String(s).replace(
          /[&<>"']/g,
          (m) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#39;",
            })[m],
        );
      const current = () =>
        workbookList.find((w) => w.id === state.selected) || workbookList[0];
      const activeSheet = () =>
        current().sheets[Math.min(state.sheet, current().sheets.length - 1)];
      function updateCategory() {
        document.querySelectorAll(".category").forEach((el) => {
          const on = el.dataset.category === state.category;
          el.classList.toggle("active", on);
          el.setAttribute("aria-pressed", String(on));
        });
        const filtered = workbookList.filter(
          (w) => w.category === state.category,
        );
        $("sampleCount").textContent = `${filtered.length} example workbooks`;
      }
      function updateSampleList() {
        const visible = workbookList.filter(
          (w) =>
            w.category === state.category &&
            `${w.title} ${w.short}`
              .toLowerCase()
              .includes(state.query.toLowerCase()),
        );
        $("sampleList").innerHTML = visible.length
          ? visible
              .map(
                (w) =>
                  `<button type="button" class="sample-select ${w.id === state.selected ? "selected" : ""}" data-sample="${esc(w.id)}" aria-current="${w.id === state.selected ? "true" : "false"}"><span class="sample-glyph" aria-hidden="true">▤</span><span><strong>${esc(w.title)}</strong><small>${esc(w.short)} · ${w.sheets.length} sheets</small></span></button>`,
              )
              .join("")
          : '<div class="no-samples">No samples match your search.</div>';
      }
      function letters(i) {
        let x = i + 1,
          ret = "";
        while (x) {
          x--;
          ret = String.fromCharCode(65 + (x % 26)) + ret;
          x = Math.floor(x / 26);
        }
        return ret;
      }
      function renderTable(sheet) {
        let row = 1;
        const cols = sheet.cols;
        const colgroup =
          `<col style="width:43px">` +
          cols
            .map(
              (_, i) =>
                `<col style="width:${i === 0 ? 245 : i === 1 ? 155 : i === 2 ? 112 : i === 3 ? 124 : 140}px">`,
            )
            .join("");
        const line = (html, cl = "") =>
          `<tr class="${cl}"><td class="row-num" aria-hidden="true">${row++}</td>${html}</tr>`;
        let contents = "";
        contents += line(
          `<td colspan="${cols.length}">${esc(sheet.title)}</td>`,
          "sheet-title",
        );
        contents += line(
          `<td colspan="${cols.length}">${esc(sheet.description)}  ·  DEMO WORKBOOK</td>`,
          "sheet-subtitle",
        );
        contents += line(
          cols.map((c) => `<td>${esc(c)}</td>`).join(""),
          "sheet-head",
        );
        sheet.rows.forEach((r) => {
          contents += line(
            r.cells
              .map(
                (v, i) =>
                  `<td class="${r.num?.includes(i) ? "num" : ""}" ${r.calc && i === cols.length - 1 ? `title="${esc(r.calc)}"` : ""}>${esc(v)}</td>`,
              )
              .join(""),
            r.total ? "sheet-total" : "",
          );
        });
        contents += line(
          `<td colspan="${cols.length}">${esc(sheet.note)}</td>`,
          "sheet-note",
        );
        for (let i = 0; i < 3; i++)
          contents += line(cols.map(() => "<td></td>").join(""), "sheet-empty");
        return `<div class="grid-scaling" style="zoom:${state.zoom / 100}"><table class="sheet-grid" aria-label="${esc(sheet.title)}" role="table"><colgroup>${colgroup}</colgroup><thead><tr class="letters"><th class="row-num" scope="col" aria-label="Row number"></th>${cols.map((c, i) => `<th scope="col" aria-label="Column ${letters(i)}">${letters(i)}</th>`).join("")}</tr></thead><tbody>${contents}</tbody></table></div>`;
      }
      function renderViewer(target, expanded = false) {
        const sample = current(),
          sheet = activeSheet();
        const toolbar = `<div class="viewer-toolbar"><div class="tool-info"><span class="file-token" aria-hidden="true">X</span><span><strong>${esc(sample.title)}.xlsx</strong><small>Sample preview · Read-only</small></span></div><div class="tools"><button type="button" class="tool-button" data-tool="minus" aria-label="Zoom out" ${state.zoom <= 75 ? "disabled" : ""}>−</button><span class="zoom-label" aria-label="Zoom level">${state.zoom}%</span><button type="button" class="tool-button" data-tool="plus" aria-label="Zoom in" ${state.zoom >= 150 ? "disabled" : ""}>+</button>${expanded ? "" : `<button type="button" class="tool-button fullscreen-button" data-tool="expand" aria-label="Expand worksheet viewer"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg><span>Expand</span></button>`}</div></div>`;
        const tabbar = `<div class="sheet-bottom"><div class="sheet-tabs" role="tablist" aria-label="Workbook worksheets">${sample.sheets.map((s, i) => `<button type="button" role="tab" class="sheet-tab" aria-selected="${state.sheet === i}" tabindex="${state.sheet === i ? "0" : "-1"}" data-sheet="${i}">${esc(s.title)}</button>`).join("")}</div><span class="row-count">${sheet.rows.length} entries · Demo data</span></div>`;
        target.innerHTML =
          toolbar +
          `<div class="grid-shell" tabindex="0" aria-label="Scrollable Excel-style worksheet; use arrow keys to scroll">${renderTable(sheet)}</div>` +
          tabbar;
      }
      function render() {
        const w = current();
        $("sampleEyebrow").textContent =
          w.category === "general"
            ? "General project workbook"
            : "Division / trade workbook";
        $("sampleTitle").textContent = w.title;
        $("sampleDescription").textContent = w.subtitle;
        $("dialogTitle").textContent = `${w.title} · ${activeSheet().title}`;
        renderViewer($("inlineViewer"));
        if ($("viewerDialog").open) renderViewer($("dialogViewer"), true);
        updateCategory();
        updateSampleList();
      }
      function chooseSample(id) {
        const w = workbookList.find((w) => w.id === id);
        if (!w) return;
        state.selected = w.id;
        state.category = w.category;
        state.sheet = 0;
        state.zoom = 100;
        render();
        $("announce").textContent =
          `Selected ${w.title}, ${w.sheets.length} worksheets`;
      }
      function chooseSheet(i) {
        if (i < 0 || i >= current().sheets.length) return;
        state.sheet = i;
        render();
        $("announce").textContent = `Worksheet ${activeSheet().title}`;
      }
      document.querySelectorAll(".category").forEach((b) =>
        b.addEventListener("click", () => {
          state.category = b.dataset.category;
          state.query = "";
          $("sampleSearch").value = "";
          state.selected = workbookList.find(
            (w) => w.category === state.category,
          ).id;
          state.sheet = 0;
          state.zoom = 100;
          render();
        }),
      );
      $("sampleSearch").addEventListener("input", (e) => {
        state.query = e.target.value.trim();
        updateSampleList();
      });
      $("sampleList").addEventListener("click", (e) => {
        const item = e.target.closest("[data-sample]");
        if (item) chooseSample(item.dataset.sample);
      });
      function changeZoom(delta) {
        state.zoom = Math.max(75, Math.min(150, state.zoom + delta));
        render();
        $("announce").textContent = `Zoom ${state.zoom} percent`;
      }
      for (const id of ["inlineViewer", "dialogViewer"])
        $(id).addEventListener("click", (e) => {
          const tab = e.target.closest("[data-sheet]");
          if (tab) {
            chooseSheet(Number(tab.dataset.sheet));
            return;
          }
          const btn = e.target.closest("[data-tool]");
          if (!btn) return;
          if (btn.dataset.tool === "minus") changeZoom(-25);
          else if (btn.dataset.tool === "plus") changeZoom(25);
          else if (btn.dataset.tool === "expand") {
            $("viewerDialog").showModal();
            document.body.classList.add("no-scroll");
            renderViewer($("dialogViewer"), true);
            $("dialogTitle").textContent =
              `${current().title} · ${activeSheet().title}`;
            $("closeExpanded").focus();
          }
        });
      for (const id of ["inlineViewer", "dialogViewer"])
        $(id).addEventListener("keydown", (e) => {
          const tab = e.target.closest('[role="tab"]');
          if (
            !tab ||
            !["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)
          )
            return;
          e.preventDefault();
          const count = current().sheets.length;
          let next = state.sheet;
          if (e.key === "ArrowRight") next = (next + 1) % count;
          else if (e.key === "ArrowLeft") next = (next - 1 + count) % count;
          else if (e.key === "Home") next = 0;
          else next = count - 1;
          chooseSheet(next);
          const container = $(id);
          container.querySelector(`[data-sheet="${next}"]`)?.focus();
        });
      $("closeExpanded").addEventListener("click", () =>
        $("viewerDialog").close(),
      );
      $("viewerDialog").addEventListener("close", () => {
        document.body.classList.remove("no-scroll");
        document.querySelector('#inlineViewer [data-tool="expand"]')?.focus();
      });
      render();
    
