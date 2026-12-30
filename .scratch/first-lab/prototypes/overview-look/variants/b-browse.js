// B: a file browser. Search or step through folders; a table shows every place it is filed. No D3.
import { kids, trail } from "../data.js";
import { h, n, link, facts } from "../ui.js";
export const title = "Search and browse";
export const lede = (d) => `${n(d.tables.length)} tables in ${d.subjects.length} subjects. Search by name, or open folders from left to right. Pick a table to see everywhere it is filed.`;
export function render(page, data) {
  let node = data.root, table = null, query = "";
  const cols = h("div", { className: "cols card" });
  const input = h("input", { type: "search", placeholder: "Search tables, for example “salmon” or “electricity”" });
  input.oninput = () => { query = input.value.trim().toLowerCase(); table = null; draw(); };
  page.append(h("div", { className: "b" }, input, cols));
  const tableButton = (t) => h("button", { ariaPressed: String(t === table), onclick: () => { table = t; draw(); } }, h("span", {}, t.name), h("span", { className: "num" }, t.last));
  function draw() {
    const scroll = [...cols.children].map((c) => c.scrollTop);
    const out = [];
    if (query) {
      const hits = data.tables.filter((t) => query.split(/\s+/).every((w) => t.name.toLowerCase().includes(w)));
      out.push(h("div", { className: "col wide" }, h("p", { className: "muted" }, `${n(hits.length)} tables match`), hits.slice(0, 300).map(tableButton)));
    } else {
      const path = trail(node);
      path.forEach((p, i) => {
        if (p.children.size) out.push(h("div", { className: "col" }, kids(p).map((c) => h("button", { ariaPressed: String(c === path[i + 1]), onclick: () => { node = c; table = null; draw(); } }, h("span", {}, c.label), h("span", { className: "num" }, n(c.tables.size))))));
      });
      if (node.own.size) out.push(h("div", { className: "col wide" }, [...node.own].map(tableButton)));
    }
    if (table) out.push(h("div", { className: "detail" }, h("h2", {}, link(table)), h("p", { className: "muted" }, facts(table)),
      h("strong", {}, table.paths.length > 1 ? `Filed in ${table.paths.length} places` : "Filed in one place"),
      table.paths.map((p) => h("button", { className: "path", onclick: () => { input.value = query = ""; node = data.nodes.get("/" + p.map((f) => f.id).join("/")); draw(); } }, p.map((f) => f.label).join(" › ")))));
    cols.replaceChildren(...out);
    out.forEach((c, i) => (c.scrollTop = scroll[i] ?? 0));
    if (!query) cols.scrollLeft = cols.scrollWidth;
  }
  draw();
}
