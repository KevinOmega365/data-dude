# Storage options for the first lab: Postgres, DuckDB and Parquet

Researched 2026-12-30 from official docs, source code and release pages. This compares options; it does not choose one. Nothing was installed or run, so anything marked **unconfirmed** or **inference** should be tested in a prototype.

## Summary

- **Size does not decide this.** The catalogue is a few megabytes. Choose on what each option teaches and how many parts it adds.
- **Postgres** is the only one of the three that is naturally a network service. It handles several pods at once and teaches the most Kubernetes (StatefulSet, Service, Secret, volume). It is also the only one with a process that must stay up. Its dbt adapter is mature on dbt v1 but **not officially supported on dbt v2**.
- **DuckDB** is the smallest setup and handles nested JSON most easily. A DuckDB file allows one read-write process *or* several read-only ones, so pods must take turns. Observable Framework's browser engine **cannot open files that DuckDB 2.0 writes by default**.
- **Parquet** is a file format, not an engine: dbt needs DuckDB (or similar) to use it. It is the simplest hand-off to Observable Framework and maps well to Azure Blob Storage.
- **Combinations are normal.** Whatever does the modelling, Parquet is a sensible last step before the page.

## The data

- The API reports 3,795 tables ([live query](https://data.ssb.no/api/pxwebapi/v2/tables?lang=en&pageSize=1), 2026-12-30).
- The 20 tables in `tables-sample.json` take about 33 KB without whitespace, so the whole list is roughly 6 MB of JSON. This is an extrapolation from one page.
- Each table has a `paths` array, and each path is an array of `{id, label, sortCode}` objects. In the sample, tables have 2 to 4 paths, each 3 or 4 levels deep. Flattening it means unnesting twice **and keeping the position**, because position is the level.

## Versions and maintenance

| Component | Current | Status |
|---|---|---|
| PostgreSQL | 19.0 (2026-11-19); 18.7 is the previous major | 15 to 19 supported ([versions](https://www.postgresql.org/versions.json)) |
| DuckDB | 2.0.1 (2026-11-20) | 2.0 is long-term support until at least October 2027; 1.5 is supported until March 2027 ([release post](https://duckdb.org/2026/10/21/announcing-duckdb-200)). The core team's company said it would join AWS; the project stays MIT-licensed under the DuckDB Foundation ([announcement](https://duckdb.org/2026/08/26/ducklabs-to-join-aws)) |
| dbt Core v1 | 1.12.8 (2026-12-02) | v1 "remains fully supported", but new capabilities go to v2 only ([upgrade guide](https://docs.getdbt.com/docs/dbt-versions/dbt-upgrade/upgrading-to-v2)) |
| dbt v2 | 2.0.0 on 2026-09-14 ([DuckDB post](https://duckdb.org/2026/09/22/dbt-fusion)); 2.0.15 is the newest tag seen ([releases](https://github.com/dbt-labs/dbt/releases)) | A Rust rewrite with built-in adapters |
| dbt-postgres | 1.11.0 (2026-07-16) | Maintained by dbt Labs; requires `dbt-core<2.0` ([PyPI](https://pypi.org/project/dbt-postgres/)) |
| dbt-duckdb | 1.12.0 (2026-12-14) | Community project, active in December 2026 ([repo](https://github.com/duckdb/dbt-duckdb), [PyPI](https://pypi.org/project/dbt-duckdb/)) |
| Observable Framework | 1.13.4 (2026-03-02) | Not archived, but quiet: the last commit seen was 2026-05-15, and there were no commits between May 2025 and March 2026 ([commits](https://github.com/observablehq/framework/commits/main)). No deprecation notice found |
| kind | 0.33.0 (2026-08-26) | Active ([releases](https://github.com/kubernetes-sigs/kind/releases)) |

## Comparison

| | Postgres | DuckDB file | Parquet files (with DuckDB as engine) |
|---|---|---|---|
| dbt v1 adapter | dbt-postgres, first-party | dbt-duckdb, community | dbt-duckdb, `external` models |
| dbt v2 adapter | Experimental flag only | Generally available, command line only | Reading and writing flat files has gaps; see below |
| Observable Framework | Data loader at build time | Attach file (version trap) or data loader | Native |
| Several pods at once | Yes | One writer **or** many readers | Many readers; replace whole files |
| Kubernetes storage | One volume owned by one pod | Volume shared by pods in turn | Volume shared by pods; object storage later |
| Always-on pod | Yes | No | No |
| Idle memory | A server: 128 MB shared buffers by default | None | None |
| Nested JSON | Good (`jsonb`, `JSON_TABLE`) | Very good (infers lists and structs) | Stores nesting; engine does the work |
| Kubernetes learning | StatefulSet, Service, Secret, probes, volume | Job, volume, access modes | Job, volume, hand-off between steps |
| Azure path | Managed Postgres | Azure Disk; avoid network shares for writes | Blob Storage |

## dbt adapters

**The dbt version matters as much as the database.**

- **Postgres on v1:** first-party and stable. Install with `pip install dbt-postgres` ([setup](https://docs.getdbt.com/docs/local/connect-data-platform/postgres-setup)).
- **Postgres on v2:** missing from the [v2 adapter table](https://docs.getdbt.com/docs/supported-data-platforms?version=2.0). On the [tracking issue](https://github.com/dbt-labs/dbt/issues/13123), dbt Labs called it "officially unsupported" in November 2026 and said work would come "in the new year". An experimental flag exists; one user reported it working on Linux, with broken index config and unit tests.
- **DuckDB on v1:** dbt-duckdb supports dbt Core 1.8 and later and DuckDB 1.4.4 and later. It reads and writes external files, and can attach Postgres ([README](https://github.com/duckdb/dbt-duckdb/blob/master/README.md)).
- **DuckDB on v2:** listed as generally available, but the [setup page](https://docs.getdbt.com/docs/local/connect-data-platform/duckdb-setup?version=2.0) gives limits:
  - The bundled driver cannot load extensions, and the page names `parquet` as an example. A separately installed driver can.
  - Static analysis may raise warnings or errors on models that call `read_json()` or `read_parquet()`.
  - Not every dbt-duckdb feature is there. The [config reference](https://docs.getdbt.com/reference/resource-configs/duckdb-configs) shows `external` models for v1 only. Whether v2 can write Parquet another way is **unconfirmed**.
- **Parquet:** there is no Parquet adapter in the lists above. With dbt-duckdb, a model with `materialized='external'` writes a Parquet file. External models cannot be incremental, which hardly matters for a list this small.

On v1, both routes work today. Moving to v2 now would favour DuckDB and work against Postgres.

## How Observable Framework reads each

Framework is a static site generator. [Data loaders](https://observablehq.com/framework/data-loaders) run at build time (or on demand in preview) and write files; the browser reads those files, never the database.

- **Postgres:** a data loader connects, queries and prints CSV, JSON or Parquet. The [SQL docs](https://observablehq.com/framework/sql) say to use a loader for remote databases such as PostgreSQL. The Framework image then needs a Postgres client library, and the build needs the credentials and a running database.
- **Parquet:** supported directly by `FileAttachment`, and by SQL blocks through DuckDB in the browser. Framework loads files under 50 MB fully into a browser table ([source](https://github.com/observablehq/framework/blob/main/src/client/stdlib/duckdb.js)).
- **DuckDB file:** can be [attached read-only](https://observablehq.com/framework/lib/duckdb), with the version trap below.

**The DuckDB version trap.** Framework pins DuckDB-Wasm 1.29.0, aligned with DuckDB 1.1.1 ([source](https://github.com/observablehq/framework/blob/main/src/duckdb.ts)), and the built-in SQL features cannot use another version ([docs](https://observablehq.com/framework/lib/duckdb#versioning)). DuckDB 2.0 creates files in storage version 69; DuckDB 1.1 reads version 64 ([storage versions](https://duckdb.org/docs/2.0/internals/storage)). So a default DuckDB 2.0 file will not open in the page. Ways round it:

1. Write Parquet for the page. DuckDB still writes Parquet `V1` by default ([COPY options](https://duckdb.org/docs/2.0/sql/statements/copy)). That Wasm 1.29.0 reads DuckDB 2.0's Parquet output is expected but **unconfirmed**.
2. Use a data loader with a current DuckDB that opens the file and exports the result.
3. Create the file with an older storage version, using DuckDB's `STORAGE_VERSION` option. Doing this through dbt-duckdb is **unconfirmed**.

**The cache trap, for every option.** `build` reruns a loader only when its output is not cached. `preview` reruns it when the *loader's code* changes, not when the data does ([caching](https://observablehq.com/framework/data-loaders#caching)). If the cache survives between runs, a fresh dbt run may not appear until it is cleared.

## Concurrent access and locking between pods

- **Postgres:** made for this. Under its concurrency model, "reading never blocks writing and writing never blocks reading" ([docs](https://www.postgresql.org/docs/19/mvcc-intro.html)).
- **DuckDB:** one process may read and write, or several may read while none writes. It uses file locks and advises extra caution in shared directories ([concurrency](https://duckdb.org/docs/2.0/connect/concurrency)). Fetch, dbt and page-build Jobs run in sequence fit that rule. A long-lived pod or a forgotten shell holding the file open would block a writer. Exact behaviour between two pods in kind is **unconfirmed**.
- **DuckDB as a server:** the Quack protocol, polished in 2.0, gives DuckDB client-server access with several writers ([overview](https://duckdb.org/docs/2.0/quack/overview)). It is new (first released in 1.5.3, May 2026), and it removes DuckDB's main advantage here: having no server.
- **Parquet:** files are replaced, not updated. DuckDB's `COPY` by default writes to a temporary file and then replaces the old one ([docs](https://duckdb.org/docs/2.0/sql/statements/copy)). A reader could still see a mix of old and new if several files are replaced one by one (**inference**).

Kubernetes does not protect a DuckDB file. `ReadWriteOnce` limits a volume to one *node*, not one pod, and access modes do not enforce write protection once mounted ([persistent volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes)).

## Storage in kind

- kind ships a default StorageClass, `standard`, using local-path-provisioner. It binds when the first pod needs the volume, and **deletes the data when the claim is deleted** ([source](https://github.com/kubernetes-sigs/kind/blob/v0.33.0/pkg/build/nodeimage/const_storage.go)).
- In that per-node setup, the provisioner accepts `ReadWriteOnce` and `ReadWriteOncePod` and rejects `ReadWriteMany` ([source](https://github.com/rancher/local-path-provisioner/blob/v0.0.34/provisioner.go)). On a one-node cluster, several pods can still share a `ReadWriteOnce` volume. **This hides a portability problem**: with several nodes, pods sharing the volume must run on the same one.
- It ignores volume size limits ([README](https://github.com/rancher/local-path-provisioner#cons)).
- Data lives inside the node container, so deleting the cluster loses it (**inference**). [Extra mounts](https://kind.sigs.k8s.io/docs/user/configuration/#extra-mounts) can keep it on the laptop, but that is a kind-only feature. Re-fetching a list this small may be simpler.

What each needs:

- **Postgres:** a StatefulSet with a volume, a Service and a Secret. Since version 18 the official image keeps data in a version-specific folder and expects the mount at `/var/lib/postgresql`; many older examples use `/var/lib/postgresql/data` ([image docs](https://hub.docker.com/_/postgres)). An operator such as [CloudNativePG](https://github.com/cloudnative-pg/cloudnative-pg) is active, but hides the pieces a learner would want to see.
- **DuckDB:** one volume shared by the Jobs in turn.
- **Parquet:** the same shared volume, or object storage. Running an object store in kind adds a service, and with it much of Postgres's overhead.

## Memory on a laptop

No measurements were made.

- **Postgres:** `shared_buffers` defaults to 128 MB and `work_mem` to 4 MB per operation ([docs](https://www.postgresql.org/docs/19/runtime-config-resource.html)). It stays resident while the lab is up. A limit of 256 to 512 MB looks reasonable for this data (**estimate**).
- **DuckDB:** uses memory only while a Job runs. It advises at least 125 MB per thread ([environment](https://duckdb.org/docs/2.0/guides/performance/environment)), and defaults to one thread per core and 80% of memory ([configuration](https://duckdb.org/docs/2.0/configuration/overview)). The [source](https://github.com/duckdb/duckdb/blob/v2.0.1/src/main/config.cpp) reads container CPU limits; set `threads` and `memory_limit` explicitly rather than rely on detection.
- **Parquet:** no memory of its own.

At this size, kind itself and the dbt and Node images will probably outweigh the storage choice (**inference**).

## Nested JSON

- **DuckDB:** `read_json` infers nested lists and structs ([loading JSON](https://duckdb.org/docs/2.0/data/json/loading_json)); `unnest` flattens them, and `generate_subscripts` keeps the position ([unnest](https://duckdb.org/docs/2.0/sql/query_syntax/unnest)). dbt can read the raw file directly, with no load step.
- **Postgres:** load the document into a `jsonb` column, then use `jsonb_array_elements ... WITH ORDINALITY` twice, or `JSON_TABLE` ([JSON functions](https://www.postgresql.org/docs/19/functions-json.html)). More typing, and it needs a separate load step, but it teaches the common "load raw, then transform" pattern.
- **Parquet:** designed for nested data ([format](https://github.com/apache/parquet-format#nested-encoding)), so `paths` can be stored as it is. Flat tables will be easier to use in the page.

## What each teaches about Kubernetes

- **Postgres:** stateful workloads, stable network names, Secrets, health checks, and data outliving a pod. You can delete the pod and watch the data survive, which suits "do a thing, see a thing".
- **DuckDB:** Jobs, volumes, and why access modes do not mean locking. Honest about a small problem needing small tools, but shows little networking.
- **Parquet:** pipeline steps passing files along, and keeping storage separate from compute. That idea grows more useful with larger data.

## Moving to Azure

- **Postgres:** Azure Database for PostgreSQL supports version 18; **19 is in preview in selected regions** ([versions](https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-supported-versions)). Mostly a change of host and credentials, plus a bill for a running server. Using 18 in kind would match what is generally available.
- **DuckDB:** Azure Disks attach to one node at a time; Azure Files can be shared ([AKS storage](https://learn.microsoft.com/en-us/azure/aks/concepts-storage)). DuckDB advises against read-write use on network shares such as SMB and NFS ([environment](https://duckdb.org/docs/2.0/guides/performance/environment#network-attached-disks)), so sharing the file across nodes is a poor fit.
- **Parquet:** DuckDB's [azure extension](https://duckdb.org/docs/2.0/core_extensions/azure) reads and writes Blob Storage and supports workload identity on AKS. Mostly a change of path and credentials, with no server.

## Sensible combinations

| Combination | Flow | For | Against |
|---|---|---|---|
| **A. Postgres, exported by a loader** | Fetch Job, Postgres, dbt-postgres, loader | Most Kubernetes learning; safe with several pods; familiar | Most parts; holds the lab on dbt v1 for now; database must be up for page builds |
| **B. DuckDB file only** | Fetch Job, dbt-duckdb, page attaches the file or a loader exports it | Fewest parts; easy JSON | Version trap; steps must take turns; little networking |
| **C. DuckDB engine, Parquet files** | JSON file, dbt-duckdb in memory, Parquet, page | No server or shared database file; easiest hand-off to the page and to Azure | No database to explore between runs; relies on v1 `external` models |
| **D. DuckDB file for work, Parquet for output** | As B, with final models written as Parquet | A database to explore, and a clean hand-off | Two formats to explain; steps still take turns |
| **E. Postgres and DuckDB** | Postgres stores raw data; dbt-duckdb attaches it and writes Parquet | Shows all three tools | Hardest to justify at 6 MB; most concepts at once |

DuckLake (a table format over Parquet, with a database as its catalogue) also allows several writers ([concurrency](https://duckdb.org/docs/2.0/connect/concurrency)). It adds concepts this lab does not need.

## Questions for the decision

1. Is running a stateful service part of what the first lab should teach? If yes, A or E. If it can wait for a later lab, B, C or D.
2. Is staying on dbt v1 acceptable? Postgres effectively requires it today, and so do dbt-duckdb's `external` models.
3. Should the reader be able to open a database and look around between steps? That favours A, B, D or E over C.
4. Is a quiet Observable Framework acceptable? Its old DuckDB build shapes every option that uses SQL in the page.

## To test in a prototype

- DuckDB-Wasm 1.29.0 reading Parquet written by DuckDB 2.0.1, including nested columns.
- What a second pod sees when it opens a DuckDB file already in use, on kind's default storage.
- Actual memory use of each option with the full table list.
