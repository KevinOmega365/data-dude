// Shapes the raw SSB response: one record per table, plus a tree rebuilt from the paths.
export async function load() {
  const raw = await (await fetch("tables.json")).json();
  const year = (s, last) => +(last ? s.match(/\d{4}/g).at(-1) : s.match(/\d{4}/)[0]);
  const tables = raw.tables.map((t) => ({
    id: t.id,
    name: t.label.replace(/^\d+:\s*/, ""),
    home: t.subjectCode,
    first: year(t.firstPeriod),
    last: year(t.lastPeriod, true),
    unit: t.timeUnit,
    paths: t.paths.map((p) => p.map((f) => ({ id: f.id, label: f.label }))),
    tops: new Set(t.paths.map((p) => p[0].id)),
  }));
  // A folder can have several parents, so a node is identified by its whole path.
  const root = { key: "", label: "All subjects", children: new Map(), tables: new Set(), own: new Set(), parent: null };
  const nodes = new Map([["", root]]);
  for (const t of tables) {
    root.tables.add(t);
    for (const path of t.paths) {
      let node = root;
      for (const f of path) {
        if (!node.children.has(f.id)) {
          const child = { id: f.id, key: `${node.key}/${f.id}`, label: f.label, children: new Map(), tables: new Set(), own: new Set(), parent: node };
          node.children.set(f.id, child);
          nodes.set(child.key, child);
        }
        node = node.children.get(f.id);
        node.tables.add(t);
      }
      node.own.add(t);
    }
  }
  return { tables, root, nodes, subjects: kids(root) };
}
export const kids = (node) => [...node.children.values()].sort((a, b) => b.tables.size - a.tables.size);
export const trail = (node) => (node.parent ? [...trail(node.parent), node] : [node]);
