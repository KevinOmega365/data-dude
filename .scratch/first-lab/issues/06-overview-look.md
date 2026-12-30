# What should the overview of SSB look like?

Type: prototype
Status: resolved
Blocked by: 01
Map: [The first lab](../map.md)

## Question

What does a person see and do on the page that gives an overview of what SSB publishes? How are around 3,800 tables and their paths shown so the overview is useful and interesting, given that one table can sit under several paths?

Raised by the SSB API research:

- Are tables counted by `subjectCode` (misses Immigration and Svalbard) or by path (counts many tables more than once)?
- Only the 3,795 active tables are shown; discontinued ones are not fetched. Decided in [What do we fetch, and what happens when we fetch again?](04-fetching.md).

Raised by [Do we keep Observable Framework?](09-keep-observable-framework.md):

- How much D3 does the first page use? The first lab does not have to use it heavily.

## Answer

The page is a zoomable map of SSB's subjects and folders, with a list of tables beside it. Picking a table shows every place it is filed.

- **Map**: a treemap. A bigger box holds more tables. Each box shows the folders one level below it; clicking a box goes into that folder, and a breadcrumb trail leads back out.
- **List**: beside the map, the tables in the current folder, including those in its subfolders.
- **"Filed in" panel**: picking a table shows its details, a link to it on ssb.no, and all its paths. Clicking a path moves the map to that folder.
- **Counting**: by path, never by `subjectCode`. A table counts once in every subject and folder it is filed in, however many paths lead there. The numbers on the boxes therefore add up to more than 3,795, and the page says so.
- **Box sizes**: a box's area comes from adding up the folders inside it, so a table in two of those folders adds to the area twice. The number shown on the box counts it once.
- **How much D3**: the treemap layout only. The list, panel and breadcrumbs are plain HTML and JavaScript.
- **Credit**: the page names Statistics Norway, links CC BY 4.0 and says the data has been regrouped.

**Why**: the map gives an overview at a glance and is engaging to click through. The panel explains the overlap, which is large: 2,497 of the 3,795 tables are filed under more than one top-level subject. Immigration is the largest subject by path (1,236 tables) and Svalbard has 421, yet `subjectCode` gives both none.

**Not chosen**: a search-and-browse page (only its "Filed in" panel is kept, not its search box), one dot per table, and a view of how far back the tables go.

**Prototype**: all four versions are on the `prototype/overview-look` branch, in `.scratch/first-lab/prototypes/overview-look/`. The map and the panel were tried separately there, not combined. Run it with `python .scratch/first-lab/prototypes/overview-look/run.py`.
