# How do Postgres, DuckDB and Parquet fit with dbt and Observable in kind?

Type: research
Status: resolved
Blocked by: none
Map: [The first lab and the pattern for later labs](../map.md)

## Question

For a small catalogue (about 3,800 tables with nested paths), how do Postgres, DuckDB and Parquet, alone or combined, work with dbt and Observable Framework inside kind? Cover the maturity of the dbt adapters, how Observable Framework reads from each, concurrent access and file locking between separate pods, what storage each needs in Kubernetes, memory use on a laptop, handling of nested JSON, what each teaches about Kubernetes, and how each would carry over to Azure. Report trade-offs; do not make the decision.

## Answer

Findings: [Storage options](https://github.com/KevinOmega365/data-dude/blob/research/storage-options/docs/research/storage-options.md), on the `research/storage-options` branch. It compares five combinations and picks no winner. Nothing was run, so there are no memory measurements.

- **Size does not decide it**: the catalogue is only a few megabytes.
- **Postgres** teaches the most Kubernetes (StatefulSet, Service, Secret, volume) and is safe with several pods, but adds the most parts and an always-on pod. dbt v2 does not officially support it yet, so it means dbt v1. Azure supports Postgres 18; 19 is only in preview there.
- **DuckDB** is the smallest setup and the easiest for nested JSON. A database file allows one read-write process or several read-only ones, so pods must take turns.
- **Parquet** is a format, not an engine, so dbt needs DuckDB to use it. It is the simplest hand-off to Observable Framework and maps well to Azure Blob Storage. dbt-duckdb's Parquet-writing `external` models are documented for dbt v1 only.
- **Version trap**: Framework's built-in SQL uses a browser build aligned with DuckDB 1.1.1, which cannot read DuckDB 2.0's default file format. Exporting Parquet should avoid this; untested.
- **Shared volumes**: pods can share a `ReadWriteOnce` volume on one-node kind, but on several nodes they would all have to run on the same one.
