// D: how far back can you look? Tables covering each year, per subject; click a subject for its tables.
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import { h, n, hover, hideTip, facts } from "../ui.js";
export const title = "How far back";
export const lede = () => "How many tables cover each year, by subject. Click a subject to see its earliest-starting tables.";
const START = 1900, END = 2030, LEFT = 330, ROW = 34;
export function render(page, data) {
  const box = h("div", { className: "d card" });
  page.append(box);
  const width = Math.max(800, page.clientWidth - 30);
  const x = d3.scaleLinear([START, END], [LEFT, width - 20]);
  const years = d3.range(START, END + 1);
  const rows = data.subjects.map((s) => ({ s, cover: years.map((y) => d3.count(s.tables, (t) => (t.first <= y && t.last >= y ? 1 : NaN))) }));
  const y = d3.scaleLinear([0, d3.max(rows, (r) => d3.max(r.cover))], [0, ROW * 1.6]);
  const area = d3.area((_, i) => x(years[i]), 0, (c) => -y(c));
  function frame(height) {
    hideTip();
    const svg = d3.create("svg").attr("width", width).attr("height", height);
    const ticks = svg.append("g").selectAll("g").data(d3.range(START, END, 20)).join("g").attr("transform", (d) => `translate(${x(d)},0)`);
    ticks.append("line").attr("class", "grid").attr("y1", 20).attr("y2", height);
    ticks.append("text").attr("class", "muted").attr("y", 12).attr("text-anchor", "middle").text((d) => d);
    return svg;
  }
  function overview() {
    const svg = frame(rows.length * ROW + 60);
    const g = svg.append("g").selectAll("g").data(rows).join("g").attr("class", "row").attr("transform", (_, i) => `translate(0,${i * ROW + 76})`).on("click", (_, r) => subject(r.s));
    g.append("rect").attr("class", "hit").attr("y", -ROW + 4).attr("width", width).attr("height", ROW - 2);
    g.append("path").attr("class", "area").attr("d", (r) => area(r.cover));
    g.append("text").attr("y", -6).text((r) => r.s.label);
    g.append("text").attr("class", "muted").attr("x", LEFT - 12).attr("y", -6).attr("text-anchor", "end").text((r) => n(r.s.tables.size));
    g.each(function (r) { hover(this, r.s.label, `${n(r.s.tables.size)} tables`, `Earliest year: ${d3.min(r.s.tables, (t) => t.first)}`, `Most tables in one year: ${n(d3.max(r.cover))}`); });
    box.replaceChildren(svg.node());
  }
  function subject(s) {
    const list = [...s.tables].sort((a, b) => a.first - b.first).slice(0, 60);
    const svg = frame(list.length * 22 + 40);
    const g = svg.append("g").selectAll("g").data(list).join("g").attr("class", "row").attr("transform", (_, i) => `translate(0,${i * 22 + 36})`).on("click", (_, t) => open(`https://www.ssb.no/en/statbank/table/${t.id}`));
    g.append("rect").attr("class", "hit").attr("y", -11).attr("width", width).attr("height", 22);
    g.append("line").attr("class", "span").attr("x1", (t) => x(Math.max(START, t.first))).attr("x2", (t) => x(t.last));
    g.append("text").attr("y", 4).text((t) => (t.name.length > 44 ? t.name.slice(0, 43) + "…" : t.name));
    g.append("text").attr("class", "muted").attr("x", LEFT - 6).attr("y", 4).attr("text-anchor", "end").text((t) => (t.first < START ? `‹ ${t.first}` : ""));
    g.each(function (t) { hover(this, t.name, facts(t)); });
    box.replaceChildren(h("button", { onclick: overview, style: "text-decoration:underline;padding:0 0 8px" }, "← All subjects"), h("h2", {}, s.label), h("p", { className: "muted" }, `The ${list.length} earliest-starting of ${n(s.tables.size)} tables`), svg.node());
  }
  overview();
}
