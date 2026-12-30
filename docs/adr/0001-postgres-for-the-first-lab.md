# Postgres stores the first lab's data

The first lab holds only about 6 MB, which files or DuckDB would handle with fewer parts. We run Postgres in the cluster anyway, because the lab exists to teach Kubernetes and a database server teaches the most of it: a StatefulSet, a Service, a Secret, health checks and a volume that outlives its pod. It also lets the reader query the data between steps.

## Considered Options

- **DuckDB file, with Parquet for the page**: the smallest setup and the easiest for nested JSON, but it shows little Kubernetes networking, and its steps would have to share a volume and take turns.
- **Postgres and DuckDB together**: shows every tool, but brings in the most concepts at once and is hard to justify at this size.

## Consequences

- dbt stays on Core v1, because dbt v2 does not officially support Postgres yet (December 2026).
- Postgres must be running while the page is built, but not while someone views it.
