# Map: The first lab

Label: wayfinder:map

## Destination

A spec, ready for `/to-tickets`, for the first **Lab**: one end-to-end path from SSB to an interactive visualization. It gives an overview of what SSB publishes (its list of tables and their paths), running in kind on a laptop.

## Notes

- **Skills**: use `/grilling` and `/domain-modeling` for every grilling ticket, `/prototype` for prototypes, `/research` for research. Use the terms in `GLOSSARY.md`.
- **Source**: the ideas behind this map are in `README.md`; a one-page API sample is in `tables-sample.json`.
- **Reader**: a developer comfortable with Git, Python and the command line, but new to Kubernetes, dbt and Observable Framework. Coming back after a break is covered by the same material.
- **Learning wins** when goals conflict. Use the cluster even where a script would do, say openly when it is overkill, and choose the simplest setup that still shows the real concept.
- **Feel**: do a thing, see a thing.
- **Focus**: the backend (Kubernetes and data engineering) comes first. The visual step is there to give something to look at and engage with soon; building visualizations with D3.js is a medium-term goal.
- **Where it runs**: every step in kind if possible, on a laptop, started by hand.
- **Tools**: start with Python, kind, dbt and Observable Framework. Everything is free and open source. Postgres, DuckDB and Parquet are the storage options the user likes.
- **Portability**: local development comes first. Prefer standard Kubernetes over kind-only shortcuts, so a later move to Azure stays possible.

## Decisions so far

- [What does the SSB catalogue API give us, and what are its limits?](issues/01-ssb-catalogue-api.md): one small request returns all 7,847 tables with their paths, just over half of them discontinued; the subject tree has to be rebuilt from the paths.
- [How do Postgres, DuckDB and Parquet fit with dbt and Observable in kind?](issues/02-storage-options.md): all are workable; Postgres teaches the most Kubernetes, DuckDB is the smallest setup, and Parquet is the simplest hand-off to Observable Framework.
- [How do dbt and Observable Framework run in a cluster?](issues/03-dbt-and-observable-in-a-cluster.md): both run as Jobs and nginx serves the built site; dbt needs a pinned, open-source version, and Observable Framework is supported but no longer the maintainers' focus.
- [Do we keep Observable Framework?](issues/09-keep-observable-framework.md): yes, pinned to 1.13.4, as a quick way to something visible; D3 code goes in plain JavaScript modules so it can outlive Framework.
- [What do we fetch, and what happens when we fetch again?](issues/04-fetching.md): the active tables in English, in pages of 500 kept exactly as received; each run replaces the last, but only if the whole fetch succeeded.
- [Which storage does the first lab use, and for what?](issues/05-storage-choice.md): Postgres 18 only, holding raw pages and dbt's results; dbt Core v1 pinned to 1.12; the page is built from JSON exported at build time.
- [What should the overview of SSB look like?](issues/06-overview-look.md): a zoomable treemap with a table list, plus a panel showing every place a table is filed; tables are counted by path, once per folder; D3 does the treemap only.
- [How do the steps run and hand over to each other in kind?](issues/07-running-the-steps.md): three Jobs started with plain `kubectl` that fail fast and hand over through Postgres; nginx serves the built site from a shared volume, reached with port-forward.
- [What does the first lab look like in the repo, and how do you start it?](issues/08-lab-layout.md): `labs/ssb-overview/` with one folder per part, in namespace `ssb-overview` of a kind cluster `data-dude`; needs only Git, Docker, kind and kubectl, and can be paused or fully removed.
- [Which dbt models turn the raw pages into what the overview needs?](issues/10-dbt-models.md): one cleaning model and four final ones (SSB tables, their Paths, the tree of Paths with counts, and the catalogue with its fetch time); a Path is identified by its folder IDs joined with slashes; a small set of dbt tests.
- [How do you change one step and see the result quickly?](issues/11-development-loop.md): rebuild, load and rerun the Job with the same plain commands and a fixed `dev` tag; the page also has an optional live preview on the laptop, which clears its cache at every start.
- [What is tested beyond dbt, and how are the tests run?](issues/13-testing-beyond-dbt.md): a few tests of the fetch rules and the page's data logic, run with one Docker command per image; a person checks the whole lab by following the README; no GitHub Actions.
- [How much memory and disk may the lab use?](issues/14-laptop-budget.md): 4 GB of memory for Docker and 10 GB of free disk, to be checked by the first build; every container has a memory request and limit; a label lets clean-up remove only our leftover images.

## Not yet specified

Nothing at the moment.

## Out of scope

- Deploying to Azure: interesting later, but local development comes first. It only guides choices here.
- Schedules and orchestrators (CronJobs, Airflow, Dagster): the first lab is run by hand.
- A pattern for later labs to copy: nothing is fixed past the first lab, because what is worth copying is easier to see once a second lab exists. Decided in [Do we keep Observable Framework?](issues/09-keep-observable-framework.md).
- Discontinued tables and catalogue history: left out to keep the first lab simple and stateless. Decided in [What do we fetch, and what happens when we fetch again?](issues/04-fetching.md).
- A showcase visualization of SSB and Norway: a long-term goal whose meaning is still open.
- Labs after the first, including loading the statistics inside the tables: each gets its own map.
