# What do we fetch, and what happens when we fetch again?

Type: grilling
Status: resolved
Blocked by: 01
Map: [The first lab](../map.md)

## Question

Which parts of the SSB catalogue does the first lab fetch (languages, discontinued tables, fields), in what form is the raw response kept, and what happens on a second run: replace everything, or keep history so changes in the catalogue can be seen?

Raised by the SSB API research:

- Are discontinued tables included (4,052 of 7,847)?
- English only, or both languages?
- Is each raw download kept, so changes over time can be shown?
- The full fetch is one small request. Is a paged or incremental fetch worth having purely for teaching?

## Answer

Every run fetches SSB's active tables in English, page by page, and replaces the previous raw pages only if the whole fetch succeeded. No history is kept.

- **Tables**: active only, the API's default (3,795 on 2026-12-30). Discontinued tables are left out to keep the lab simple.
- **Language**: English only.
- **Paging**: 500 tables per page, as a setting the reader can change. That is 8 requests, enough to watch the pages arrive and well under the limit of 30 per minute. The default of 20 would take 190 requests and over 6 minutes. One large request would also work; paging is a deliberate choice.
- **Next page**: follow the `next` link in each response until there is none. The links drop `includeDiscontinued`, which does no harm here because we don't use it.
- **Raw form**: each page is kept as its own untouched response, with every field. Python only fetches and saves; dbt unpacks the tables and does all selecting and cleaning.
- **Second run**: replaces everything. The lab is stateless and has no historical view.
- **Failed fetch**: all or nothing. New pages replace the old ones only when every page has arrived and the number of distinct table IDs matches `totalElements`. Otherwise the step fails visibly and the previous data stays. There are no automatic retries in Python; you run it again.

Where the pages are stored, and how the replacement is done, belongs to [Which storage does the first lab use, and for what?](05-storage-choice.md).
