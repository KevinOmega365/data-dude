export const n = (x) => x.toLocaleString("en");
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in el && k !== "style" ? (el[k] = v) : el.setAttribute(k, v);
  el.append(...children.flat());
  return el;
}
const tip = document.querySelector("#tip");
export function hover(el, title, ...lines) {
  el.addEventListener("pointermove", (e) => {
    tip.replaceChildren(h("b", {}, title), ...lines.map((l) => h("span", {}, l)));
    tip.hidden = false;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px";
    tip.style.top = Math.min(e.clientY + 14, innerHeight - tip.offsetHeight - 8) + "px";
  });
  el.addEventListener("pointerleave", hideTip);
}
export const hideTip = () => (tip.hidden = true);
export const link = (t) => h("a", { href: `https://www.ssb.no/en/statbank/table/${t.id}`, target: "_blank" }, t.name);
export const facts = (t) => `${t.id} · ${t.unit} · ${t.first}–${t.last}` + (t.tops.size > 1 ? ` · in ${t.tops.size} subjects` : "");
export const tableList = (tables, max = 200) => [
  h("ul", { className: "tables" }, tables.slice(0, max).map((t) => h("li", {}, link(t), h("small", {}, facts(t))))),
  tables.length > max ? h("p", { className: "muted" }, `${n(tables.length - max)} more not listed here.`) : "",
];
