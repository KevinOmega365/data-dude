# Map: The first lab and the pattern for later labs

Label: wayfinder:map

## Destination

A spec, ready for `/to-tickets`, for the first **Lab** and the pattern later labs will copy. The first lab gives an overview of what SSB publishes (its list of tables and their paths), running in kind on a laptop.

## Notes

- **Skills**: use `/grilling` and `/domain-modeling` for every grilling ticket, `/prototype` for prototypes, `/research` for research. Use the terms in `GLOSSARY.md`.
- **Source**: the ideas behind this map are in `README.md`; a one-page API sample is in `tables-sample.json`.
- **Reader**: a developer comfortable with Git, Python and the command line, but new to Kubernetes, dbt and Observable Framework. Coming back after a break is covered by the same material.
- **Learning wins** when goals conflict. Use the cluster even where a script would do, say openly when it is overkill, and choose the simplest setup that still shows the real concept.
- **Feel**: do a thing, see a thing.
- **Where it runs**: every step in kind if possible, on a laptop, started by hand.
- **Tools**: start with Python, kind, dbt and Observable Framework. Everything is free and open source. Postgres, DuckDB and Parquet are the storage options the user likes.
- **Portability**: local development comes first. Prefer standard Kubernetes over kind-only shortcuts, so a later move to Azure stays possible.

## Decisions so far

- [What does the SSB catalogue API give us, and what are its limits?](issues/01-ssb-catalogue-api.md): one small request returns all 7,847 tables with their paths, just over half of them discontinued; the subject tree has to be rebuilt from the paths.
- [How do Postgres, DuckDB and Parquet fit with dbt and Observable in kind?](issues/02-storage-options.md): all are workable; Postgres teaches the most Kubernetes, DuckDB is the smallest setup, and Parquet is the simplest hand-off to Observable Framework.
- [How do dbt and Observable Framework run in a cluster?](issues/03-dbt-and-observable-in-a-cluster.md): both run as Jobs and nginx serves the built site; dbt needs a pinned, open-source version, and Observable Framework is supported but no longer the maintainers' focus.

## Not yet specified

- The dbt models: how tables, paths and subjects are shaped, given that one table sits under several paths. Depends on the storage choice and on what the overview shows.
- The day-to-day development loop: how you change one step and see the result quickly when everything runs in kind. Observable Framework caches data loader output, so new dbt results stay hidden until that cache is cleared.
- The onboarding text: what the reader does, sees and learns, and in what order.
- Testing: what is checked, and where.
- Laptop budget: how much memory and disk the whole lab may use.

## Out of scope

- Deploying to Azure: interesting later, but local development comes first. It only guides choices here.
- Schedules and orchestrators (CronJobs, Airflow, Dagster): the first lab is run by hand.
- Labs after the first, including loading the statistics inside the tables: each gets its own map.
