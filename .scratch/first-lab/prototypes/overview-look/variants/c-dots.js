// C: every table is one dot, counted once, in its home subject. Pick a subject to see what it borrows.
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import { h, n, hover, facts } from "../ui.js";
export const title = "One dot per table";
export const lede = (d) => `Each of the ${n(d.tables.length)} dots is one table, shown once, in its home subject. Many tables are also filed under other subjects: pick a subject to light up everything filed there.`;
export function render(page, data) {
  let picked = "in";
  const byHome = d3.group(data.tables, (t) => t.home);
  const say = h("div", { className: "say card" }), grid = h("div", { className: "c" });
  page.append(say, grid);
  const groups = data.subjects.map((s) => ({ s, own: byHome.get(s.id) ?? [] })).sort((a, b) => b.own.length - a.own.length);
  const dots = [];
  for (const { s, own } of groups) {
    const card = h("button", { className: "group card", onclick: () => { picked = s.id; paint(); } }, h("strong", {}, s.label), h("span", { className: "num" }));
    card.subject = s;
    const across = 24, step = 9;
    const svg = d3.select(card).append("svg").attr("width", across * step).attr("height", Math.ceil(own.length / across) * step);
    svg.selectAll("circle").data(own).join("circle").attr("cx", (_, i) => (i % across) * step + 4).attr("cy", (_, i) => Math.floor(i / across) * step + 4).attr("r", 3.5)
      .each(function (t) { dots.push(this); hover(this, t.name, facts(t), ...[...t.tops].map((id) => data.root.children.get(id).label)); });
    grid.append(card);
  }
  function paint() {
    const s = data.root.children.get(picked), own = byHome.get(picked)?.length ?? 0, all = s.tables.size;
    say.replaceChildren(h("strong", {}, s.label), own ? ` is home to ${n(own)} tables and borrows ${n(all - own)} from other subjects.` : ` has no tables of its own. All ${n(all)} are borrowed from other subjects.`);
    for (const c of dots) c.classList.toggle("on", c.__data__.tops.has(picked));
    for (const card of grid.children) {
      card.ariaPressed = String(card.subject.id === picked);
      const mine = byHome.get(card.subject.id) ?? [], lit = mine.filter((t) => t.tops.has(picked)).length;
      card.querySelector(".num").textContent = mine.length ? `${n(lit)} of ${n(mine.length)} lit` : "No tables of its own";
    }
  }
  paint();
}
