# The SSB catalogue API: what it gives us and its limits

Research for the first lab, 2026-12-30. "Measured" means observed by us on that date with live calls to the public API. "Unconfirmed" means no primary source or test settled it. Everything else is cited.

## What matters for the lab

- **One request gets everything.** `GET https://data.ssb.no/api/pxwebapi/v2/tables?lang=en&includeDiscontinued=true&pageSize=10000` returned all 7,847 tables with their paths in 1.6 seconds: 0.55 MB gzipped, 13.5 MB of JSON (measured).
- **Discontinued tables are left out by default.** The default listing has 3,795 tables; another 4,052 (52%) are discontinued (measured).
- **Do not page through discontinued tables with the API's `next` links.** They drop `includeDiscontinued`, so you would silently move to the shorter list (measured, and visible in the source).
- **Paths are many-to-many.** The 7,847 tables sit at 17,847 paths, each 3 to 5 folders deep. Counting tables per subject by path therefore counts most tables more than once.
- **There is no subject-tree endpoint in v2.** The tree can be rebuilt from `paths`: 1,614 folders under 23 top-level subjects (measured).
- **The licence is CC BY 4.0.** Anything we publish must credit Statistics Norway, link to the licence and say what was changed.
- **The API is new but released.** SSB launched v2 in autumn 2025. We found no published stability guarantee.

## The endpoint

`GET /tables` takes six optional parameters ([OpenAPI spec][spec], [user guide][guide]). SSB's deployed [Swagger file][swagger] lists the same six (measured).

| Parameter | What it does |
| --- | --- |
| `lang` | `no` (SSB's default) or `en` |
| `query` | Free-text search |
| `pastDays` | Only tables updated in the last N days; positive integer |
| `includeDiscontinued` | Include discontinued tables; default `false` |
| `pageNumber` | Default 1 |
| `pageSize` | Default is set by each organisation; at SSB it is 20 (the sample in `tables-sample.json`) |

SSB's [`/config`][config] reports version `2.8.1+build.36`, so source links below point to the `v2.8.1` tag.

### Page size

Neither the spec nor the [controller source][controller] sets a maximum. `pageSize=10000` was accepted and returned the full list on one page (measured). A limit above 10,000 is unconfirmed, and SSB could add a lower one at any time.

At the default size of 20, the full list would take 393 requests, about 13 minutes at the documented rate limit. A page number past the end returns 404 "Non-existent page" (measured).

### Rate limits

| Source | Limit |
| --- | --- |
| [SSB's user guide][ssbguide] | 30 queries per minute, per IP address |
| Response headers (measured) | 40 per 60 seconds (`X-Ratelimit-Policy: 40;w=60s`) |
| `/config` (measured) | `maxCallsPerTimeWindow: 0`, `timeWindow: 0`, so not informative |

The safe figure is the documented 30. Going over it should return [429][guide]; we did not test that. Because the limit is per IP, everything running in kind on one laptop most likely shares one allowance.

[SSB also asks users][ssbguide] to avoid 07:55-08:15 unless they need it, and says tables are unavailable during metadata updates at 05:00 and 11:30. It does not state the time zone; Norwegian local time is the likely reading.

The 800,000-cell limit applies to extracting statistics from a table, not to this listing.

### Filters

- **By update date:** `pastDays` works. With `pastDays=7` there were 5 active tables; with `pastDays=30`, including discontinued ones, 347 (measured). It is relative to now: there is no "since this date" parameter and no range.
- **By subject:** no parameter exists. Filter on `paths` or `subjectCode` after download.
- **By text:** `query=population` matched 678 active tables (measured). The value goes to a [Lucene query parser][searcher], so field syntax such as `discontinued:true` partly works, but this is undocumented. `subjectcode:be` returned nothing.

`pastDays` finds updated tables only. It cannot tell you that a table has disappeared, and whether it catches a table that only moved folder or was renamed is unconfirmed. Since the full list is one small request, incremental loading saves little; its value here would be as a teaching example.

### Paging loses the discontinued flag

With `includeDiscontinued=true&pageSize=1`, the response reported 7,847 tables, but its `next` link was `...?lang=en&pagesize=1&pageNumber=2`, without the flag (measured). The [link builder][links] has no argument for it. Either use one large page or build page URLs yourself.

### Caching and change detection

Responses had no `ETag` or `Last-Modified` header (measured), so a conditional request is not available. To detect change, compare downloads or the per-table `updated` field.

## What a table record holds

Every record has `id`, `label`, `description`, `sortCode`, `updated`, `firstPeriod`, `lastPeriod`, `category`, `variableNames`, `source`, `subjectCode`, `timeUnit`, `paths` and `links`. All figures below are measured on the full English download.

- **`id`** is always five digits, unique, and may start with zero. Keep it as text.
- **`label`** always starts with the ID, and usually ends with the period.
- **`discontinued`** is `true` or missing, never `false`. The 4,052 tables that have it are exactly those with "(closed series)" in the English label.
- **`description`** is always empty.
- **`category`** is always `public`, and **`source`** always `Statistics Norway`, so neither is useful for an overview.
- **`timeUnit`**: Annual 6,547, Quarterly 525, Other 486, Monthly 284, Weekly 5.
- **`updated`** has one bad value: table 04197 says `0003-10-13T08:00:00Z`. Tools that store nanosecond timestamps cannot represent that year. The next oldest is 1997.
- **`firstPeriod` and `lastPeriod`** are text in mixed formats: `2015`, `2009K1`, `2006M01`, `2009U01`, `2001-2005`, `2001/2002`, `2006 Revidert` and others.
- **`links`** take about a quarter of the download (3.4 MB) and can be rebuilt from the ID.
- **Stray spaces** appear in 338 table labels and 54 folder labels.

## Paths and subject codes

A path is a list of folders from the top-level subject down to the folder holding the table. Each folder has an `id`, `label` and `sortCode`. The table itself is not in the path. The [indexer source][indexer] shows how they are made: it walks the menu tree and records every place a table appears.

| Measured | Active only | Including discontinued |
| --- | --- | --- |
| Tables | 3,795 | 7,847 |
| Paths in total | 7,968 | 17,847 |
| Tables with one path | 1,100 | 2,373 |
| Tables with two paths | 1,782 | 3,722 |
| Most paths for one table | 17 (table 12362) | 17 |
| Paths 3 / 4 / 5 folders deep | 1,230 / 6,382 / 356 | 2,724 / 10,744 / 4,379 |
| Tables under more than one top-level subject | 2,497 | 4,938 |
| Distinct folders | 1,203 | 1,614 |

What this means for modelling:

- **Folder `id` is a usable key for a folder, but not for a position in the tree.** Each ID had one English label and one depth, but 194 folders have more than one parent. For example, `laeiby` sits under both `js05` and `bb03`.
- **Folder labels are not unique.** 154 labels are shared by several IDs. "Agricultural properties" is both `js05` and its child `laeiby`.
- **IDs mix styles**: subject codes (`js`), numbered areas (`js05`), short names (`laeiby`) and generated-looking ones (`SBMENU1505`, 1,048 of the 1,614).
- **Empty folders are invisible**, because folders are only seen through tables.

`subjectCode` is one top-level code per table, taken from the [table's own metadata][indexer] rather than from its paths. It always matches the root of one of the table's paths, but for 2,668 tables not the first one listed. There are 21 subject codes and 23 top-level folders: `in` (Immigration and immigrants) and `sv` (Svalbard) never appear as a `subjectCode`.

This gives two honest ways to count tables per subject:

| Method | Benefit | Cost |
| --- | --- | --- |
| By `subjectCode` | Each table counted once; totals add up | Immigration and Svalbard show zero |
| By top-level folder in `paths` | Matches what users see when browsing | Totals exceed the number of tables |

## Is there a subject-tree endpoint?

Not in v2. The guide's known issues say the `navigation` endpoint ["has been removed for the time being"][guide] and point to `paths` instead. `/navigation` returns 404 (measured), and the [controller is commented out][nav].

The older v1 API does have a tree: <https://data.ssb.no/api/v0/en/table/> returns the 23 subjects, and adding folder IDs goes down a level (measured). Trade-offs:

- It needs one request per folder, so walking it would take many requests under a rate limit.
- Folder IDs matched v2 where we looked, but table IDs did not: v1 calls table 10206 `ArealLand01`, with the number only in the text.
- SSB says v1 will run alongside v2 ["for a period of time"][v1], with no end date.

## English and Norwegian

- **Same tables, by count:** both languages reported 3,795 active and 7,847 in total (measured). We did not download the full Norwegian list, so identical IDs are likely but unconfirmed.
- **Same codes, translated text:** for table 10206, table and folder IDs, `subjectCode`, `updated` and `timeUnit` matched; labels, variable names and `source` were translated. `timeUnit` stays in English (measured).
- **Order differs:** the same table's paths came in a different order, and the same page number held different tables. Match on IDs, never on position (measured).
- **`sortCode` differs:** in Norwegian it was a number such as `0000053`. In English, folders in the upper levels use the label itself, while lower ones use numbers. In Norwegian one folder also had different sort codes in different paths (measured on a few tables).
- **English is not fully translated:** 38 English labels contain Norwegian letters. Some of those are place names or units, others are untranslated titles such as "06410: D. Grunnskoleopplæring - kvalitet (M) (closed series) 2006-2016" (measured).

Fetching both languages takes two requests.

## Stability

- SSB [launched v2 on 1 October 2025][v1] and recommends it over v1. Its URLs are described as ["more stable"][about] and less affected by changes in the table hierarchy.
- The software is actively developed: [releases][releases] went from 2.4.0 in April 2026 to 2.8.1 in December 2026. Fields can be added; `sortCode` is in today's responses but not in the user guide's example.
- `navigation` being removed "for the time being" shows the surface can change, and that a tree endpoint might return.
- We found no versioning policy, uptime commitment or deprecation period for v2 (unconfirmed that none exists).
- The content changes too. SSB keeps a [list of changed, replaced and discontinued tables][changes], and many entries are added each year. That list is a web page; we found no API for it.

Keeping each raw download would let the lab be rebuilt without the API and would show changes over time, at roughly 0.55 MB gzipped per copy.

## Licence and attribution

The API uses [CC BY 4.0][licence]; `/config` links to the same licence page. Copying, adapting and commercial use are allowed. In return, SSB's page asks you to:

- credit "Statistics Norway", "SSB" or "Statistisk sentralbyrå", if possible with a link to www.ssb.no
- link to the licence
- say if you made changes
- not suggest that SSB endorses you

`/config` supplies the wording "Source: Statistics Norway". A line that would cover this: "Source: Statistics Norway (www.ssb.no), CC BY 4.0. Restructured by us." This is our reading, not legal advice.

No registration or key is needed ([SSB][apis]).

## How this was measured

About 25 requests to `data.ssb.no` on 2026-12-30, spread over several minutes, including one full English download. No full Norwegian download was made. The counts will drift as SSB publishes. The 20 tables in `tables-sample.json` were identical in the full download.

[spec]: https://github.com/PxTools/PxApiSpecs/blob/master/PxAPI-2.yml
[guide]: https://www.pxtools.net/PxWebApi/documentation/user-guide/
[swagger]: https://data.ssb.no/api/pxwebapi/v2/swagger/v2/swagger.json
[config]: https://data.ssb.no/api/pxwebapi/v2/config
[ssbguide]: https://www.ssb.no/en/api/pxwebapiv2
[controller]: https://github.com/PxTools/PxWebApi/blob/v2.8.1/PxWeb/Controllers/Api2/TablesApiController.cs
[searcher]: https://github.com/PxTools/PxWebApi/blob/v2.8.1/Px.Search.Lucene/LuceneSearcher.cs
[links]: https://github.com/PxTools/PxWebApi/blob/v2.8.1/PxWeb/Mappers/LinkCreator.cs
[indexer]: https://github.com/PxTools/PxWebApi/blob/v2.8.1/Px.Search/Indexer.cs
[nav]: https://github.com/PxTools/PxWebApi/blob/main/PxWeb/Controllers/Api2/NavigationApiController.cs
[v1]: https://www.ssb.no/en/api/pxwebapiv1
[about]: https://www.ssb.no/en/api/pxwebapi
[releases]: https://github.com/PxTools/PxWebApi/releases
[changes]: https://www.ssb.no/en/statbank/hvordan-bruke-statistikkbanken/endringer-i-statistikkbanktabeller
[licence]: https://www.ssb.no/en/diverse/lisens
[apis]: https://www.ssb.no/en/api
