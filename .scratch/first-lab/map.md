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

## Not yet specified

- The dbt models: how tables, paths and subjects are shaped, given that one table sits under several paths. Depends on the storage choice and on what the overview shows.
- The day-to-day development loop: how you change one step and see the result quickly when everything runs in kind.
- The onboarding text: what the reader does, sees and learns, and in what order.
- Testing: what is checked, and where.
- Laptop budget: how much memory and disk the whole lab may use.

## Out of scope

- Deploying to Azure: interesting later, but local development comes first. It only guides choices here.
- Schedules and orchestrators (CronJobs, Airflow, Dagster): the first lab is run by hand.
- Labs after the first, including loading the statistics inside the tables: each gets its own map.
