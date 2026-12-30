# Which dbt models turn the raw pages into what the overview needs?

Type: grilling
Status: resolved
Blocked by: 05, 06
Map: [The first lab](../map.md)

## Question

Which dbt models lie between the raw pages and the overview page, what is one row in each, and what do the final tables contain?

Raised by [What should the overview of SSB look like?](06-overview-look.md):

- The page needs the folder tree, the number of distinct tables in each folder, the tables in each folder, and every path of each table. Which of these does dbt work out, and which does the page?
- 194 folders have several parents (measured with discontinued tables included), so a folder ID does not identify one position in the tree. What does?
- What do we call the things in the tree (subject, folder, path)? Settle the terms in `GLOSSARY.md`.

Raised by [What does the SSB catalogue API give us, and what are its limits?](01-ssb-catalogue-api.md):

- Table 04197 has the update date `0003-10-13`. Is it cleaned, kept or flagged?

Raised by [How do the steps run and hand over to each other in kind?](07-running-the-steps.md):

- The page shows when its data was fetched. How does the fetch time get from the raw pages to the final tables?

## Answer

One cleaning model unpacks the raw pages, and four final models feed the page. dbt works out every fact about the catalogue; the page only handles display. None of this has been run yet; the first build should check it.

**Models**, with row counts measured from the active catalogue on 2026-12-30:

| Model | One row is | Rows | Columns |
| --- | --- | --- | --- |
| `stg_ssb_tables` | one SSB table, unpacked and cleaned | 3,795 | the details below, its Paths still as JSON, fetch time |
| `ssb_tables` (final) | one SSB table | 3,795 | the details below |
| `ssb_table_paths` (final) | one SSB table under one Path it is filed in | 7,968 | table ID, path |
| `paths` (final) | one Path | 2,047 | path, parent path, folder ID, label, depth, two counts |
| `catalogue` (final) | the whole catalogue | 1 | fetch time, number of SSB tables |

- **Details of an SSB table**: ID, title, first and last period, time unit and update date. The title drops the leading `10206: `, because the ID has its own column. All other fields stay in the raw pages only. The page builds the ssb.no link from the ID.
- **What identifies a Path**: its folder IDs joined with slashes, such as `js/js05/laeiby`. The parent path is the same text without its last part, and is empty for a Subject. It is readable in `psql` and stays the same between runs, unlike a folder ID alone: 603 of the 1,203 appear under several Paths.
- **The two counts in `paths`**: the distinct SSB tables at or below the Path (the number on the box), and those filed directly there (D3 adds these up to get the box area).
- **What the page does**: nests the rows for D3, works out box areas, and filters the list. The list for a Folder is every row in `ssb_table_paths` whose path is that Folder or starts with it plus a slash, showing each SSB table once.
- **Fetch time**: in `catalogue`, because it describes the whole fetch. It is the earliest fetch time among the raw pages. The total there is for the map's outermost level, which has no Path.
- **Storage**: all five are database tables in one schema, `overview`. The cleaning model is not a view, so the JSON is unpacked once and every final model is built from the same copy.
- **Missing or empty input**: a macro run through `on-run-start` stops dbt with a message naming the fetch Step.
- **Odd update date**: no special handling. Table 04197 is discontinued, so it is not fetched.

**dbt tests**

- **Keys**: `unique` and `not_null` on the ID of `ssb_tables` and the path of `paths`.
- **Links between models**: every row in `ssb_table_paths` matches an SSB table and a Path, and every parent path exists.
- **Nothing lost**: a hand-written test that every SSB table has at least one Path.

**Terms**: SSB table, Folder, Subject and Path are now in `GLOSSARY.md`.

**Not chosen**: hash keys (harder to read, no gain here), and storing every SSB table under every Path above it (29,650 rows to save a one-line filter).
