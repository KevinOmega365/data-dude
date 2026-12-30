# Which storage does the first lab use, and for what?

Type: grilling
Status: resolved
Blocked by: 01, 02, 03, 09
Map: [The first lab](../map.md)

## Question

Which of Postgres, DuckDB and Parquet does the first lab use, and what is each responsible for between fetch, dbt and Observable Framework?

Raised by the dbt and Observable research:

- Which dbt goes with the storage: Core v1 or OSS v2? Choosing Postgres effectively chooses v1.

Raised by the storage research:

- To test before relying on it: can Framework's browser DuckDB read Parquet written by DuckDB 2.0, and what does a second pod see when it opens a DuckDB file already in use?
- Is sharing one `ReadWriteOnce` volume between pods acceptable, given that it hides a problem on clusters with several nodes?

Raised by [What do we fetch, and what happens when we fetch again?](04-fetching.md):

- The storage has to hold about 8 raw JSON pages, unchanged, in a form dbt can unpack.
- How does a new fetch replace the old pages all at once, so that a failed fetch leaves the previous data in place?

## Answer

Postgres is the only storage in the first lab. It holds the raw pages and dbt's results, and the page is built from JSON files exported from it. DuckDB and Parquet are left out.

- **Why Postgres**: it teaches the most Kubernetes (StatefulSet, Service, Secret, health checks, volume), and the reader can look around in it between steps. It is overkill for about 6 MB, and the onboarding text says so.
- **dbt**: Core v1, pinned to 1.12, with `dbt-postgres`. dbt v2 does not officially support Postgres yet.
- **Raw pages**: one table in a `raw` schema, one row per page, with the page number, the fetch time and the response body. The body is `json`, not `jsonb`, because `json` keeps the text exactly as received. dbt can convert it in its first model.
- **Who writes where**: fetch writes `raw`; dbt reads `raw` and writes to its own schema.
- **Replacing the pages**: fetch holds all pages in memory and checks them, then uses `DELETE` and inserts the new rows in one transaction. If anything fails before the commit, the old pages stay. `TRUNCATE` would block readers, and dropping the table could break dbt views built on it.
- **Hand-over to the page**: a Framework data loader queries dbt's final tables at build time and writes JSON. Postgres must be running during a build, but not when someone views the page.
- **How it runs**: the official Postgres 18 image in a hand-written StatefulSet with one replica. Version 18 is generally available on Azure, while 19 is in preview there. An operator would hide the parts the reader is here to learn.
- **How long data lasts**: it survives a deleted pod, but not a deleted cluster. After recreating the cluster, the reader runs the steps again.
- **Access**: fetch, dbt and the page build share one database user, with its password in a Secret. Real systems would separate them.

**Research questions this closes**: the browser DuckDB and DuckDB file locking tests are no longer needed. Only Postgres uses its `ReadWriteOnce` volume, so no data volume is shared between steps. Whether the built site needs a shared volume is still open in [How do the steps run and hand over to each other in kind?](07-running-the-steps.md).
