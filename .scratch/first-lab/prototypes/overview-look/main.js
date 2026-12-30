import { load } from "./data.js";
import { hideTip } from "./ui.js";
import * as A from "./variants/a-map.js";
import * as B from "./variants/b-browse.js";
import * as C from "./variants/c-dots.js";
import * as D from "./variants/d-time.js";

const variants = { A, B, C, D };
const keys = Object.keys(variants);
const page = document.querySelector("#page");
const data = await load();
const current = () => {
  const v = new URLSearchParams(location.search).get("variant");
  return keys.includes(v) ? v : "A";
};
function show() {
  const key = current();
  hideTip();
  page.className = "";
  page.replaceChildren();
  document.querySelector("#lede").textContent = variants[key].lede(data);
  document.querySelector("#switcher span").textContent = `${key} (${variants[key].title})`;
  variants[key].render(page, data);
}
function step(by) {
  history.replaceState(null, "", `?variant=${keys[(keys.indexOf(current()) + by + keys.length) % keys.length]}`);
  scrollTo(0, 0);
  show();
}
const [prev, next] = document.querySelectorAll("#switcher button");
prev.onclick = () => step(-1);
next.onclick = () => step(1);
addEventListener("keydown", (e) => {
  if (e.target.closest("input,textarea,select,[contenteditable]")) return;
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});
show();
