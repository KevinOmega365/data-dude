# What does the SSB catalogue API give us, and what are its limits?

Type: research
Status: resolved
Blocked by: none
Map: [The first lab and the pattern for later labs](../map.md)

## Question

What does the SSB PxWebApi v2 table listing (<https://data.ssb.no/api/pxwebapi/v2/tables?lang=en>) offer for fetching every table and its paths? Cover the maximum page size, rate limits, filters (including by update date), whether discontinued tables are included, differences between English and Norwegian, how paths and subject codes work, whether there is a separate endpoint for the subject tree, response size for the full catalogue, stability of the API, and the licence and attribution terms.

## Answer

Findings: [SSB catalogue API](https://github.com/KevinOmega365/data-dude/blob/research/ssb-catalogue-api/docs/research/ssb-catalogue-api.md), on the `research/ssb-catalogue-api` branch. Measured 2026-12-30.

- **One request fetches everything**: `/tables?lang=en&includeDiscontinued=true&pageSize=10000` returned 7,847 tables with their paths, 0.55 MB gzipped (13.5 MB as JSON). No maximum page size was found; above 10,000 is untested.
- **Discontinued tables are left out by default**: 3,795 active, 4,052 discontinued. The API's own `next` links drop `includeDiscontinued`, so following them silently switches to the shorter list.
- **Limits and filters**: 30 requests per minute per IP is documented; live headers say 40. Filters are `query`, `pastDays` and `includeDiscontinued`. `pastDays` cannot reveal removed tables.
- **Paths**: 17,847 in total, 3-5 folders deep, up to 17 per table. There is no subject-tree endpoint in v2, but the tree can be rebuilt from the paths: 1,614 folders under 23 top-level subjects. 194 folders have several parents, so a folder ID is not a unique position.
- **Counting**: `subjectCode` never uses Immigration (`in`) or Svalbard (`sv`), while counting by path counts many tables more than once.
- **Languages**: English and Norwegian have the same table counts. Match on IDs, since order and `sortCode` differ. Identical table IDs across the full lists are unconfirmed.
- **Odd value**: table 04197 has the update date `0003-10-13`, which nanosecond timestamps cannot hold.
- **Licence**: CC BY 4.0. Credit Statistics Norway, link the licence and state changes. No stability or deprecation policy was found.
