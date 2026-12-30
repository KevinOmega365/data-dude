// A: a map you zoom into. Area = number of tables. The list beside it follows the zoom.
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import { kids, trail } from "../data.js";
import { h, n, hover, hideTip, tableList } from "../ui.js";
export const title = "Zoomable map";
export const lede = (d) => `${n(d.tables.length)} tables in ${d.subjects.length} subjects. A bigger box holds more tables; click one to go in. A table that belongs to several subjects is in each of them.`;
export function render(page, data) {
  const crumbs = h("div", { className: "crumbs" }), map = h("div", { className: "map" }), side = h("aside", { className: "card" });
  page.append(crumbs, h("div", { className: "a" }, map, side));
  function go(node) {
    hideTip();
    crumbs.replaceChildren(...trail(node).flatMap((x, i) => [i ? " › " : "", h("button", { disabled: x === node, onclick: () => go(x) }, x.label)]));
    side.replaceChildren(h("h2", {}, node.label), h("p", { className: "muted" }, `${n(node.tables.size)} tables`), ...tableList([...node.tables].sort((a, b) => d3.ascending(a.name, b.name))));
    side.scrollTop = 0;
    const children = kids(node);
    if (!children.length) return map.replaceChildren(h("p", { className: "muted" }, "This is the innermost folder. Its tables are listed on the right."));
    const root = d3.hierarchy({ node, children: children.map((c) => ({ node: c, children: kids(c).map((g) => ({ node: g })) })) }, (d) => (d.children?.length ? d.children : null))
      .sum((d) => (d.children?.length ? 0 : d.node.tables.size)).sort((a, b) => b.value - a.value);
    d3.treemap().size([map.clientWidth, 640]).paddingInner(2).paddingTop((d) => (d.depth === 1 ? 22 : 0)).round(true)(root);
    map.replaceChildren(...root.children.map((c) => {
      const box = h("button", { className: "outer", style: css(c, root), onclick: () => go(c.data.node) },
        h("div", { className: "title" }, c.data.node.label + " ", h("i", {}, n(c.data.node.tables.size))),
        (c.children ?? []).map((g) => {
          const w = g.x1 - g.x0, t = g.y1 - g.y0;
          return h("div", { className: "inner", style: css(g, c) }, w > 70 && t > 30 ? g.data.node.label : "");
        }));
      hover(box, c.data.node.label, `${n(c.data.node.tables.size)} tables`, ...kids(c.data.node).slice(0, 5).map((g) => `${g.label}: ${n(g.tables.size)}`));
      return box;
    }));
  }
  const css = (d, from) => `left:${d.x0 - from.x0}px;top:${d.y0 - from.y0}px;width:${d.x1 - d.x0}px;height:${d.y1 - d.y0}px`;
  go(data.root);
}
