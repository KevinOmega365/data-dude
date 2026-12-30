# How do dbt and Observable Framework run in a cluster?

Type: research
Status: resolved
Blocked by: none
Map: [The first lab and the pattern for later labs](../map.md)

## Question

How are dbt Core and Observable Framework normally run in Kubernetes? Cover container images, running dbt as a Job, how Observable Framework's data loaders and static build work, when the data is read (build or page view), how a rebuilt site gets served, how to reach it from the laptop in kind, how local images get into kind, supported Python and Node versions, and the current maintenance status and licence of both tools.

## Answer

Findings: [dbt and Observable Framework in a cluster](https://github.com/KevinOmega365/data-dude/blob/research/dbt-and-observable-in-a-cluster/docs/research/dbt-and-observable-in-a-cluster.md), on the `research/dbt-and-observable-in-a-cluster` branch. Its YAML, Dockerfile and commands are untested sketches.

- **How they run**: both are batch programs, so each runs as a Kubernetes Job. A small nginx Deployment and Service serves the built site.
- **When data is read**: Framework's data loaders run at build time, so new dbt results appear only after a rebuild. A leftover `src/.observablehq/cache` makes a rebuild silently reuse old data.
- **Serving a rebuilt site**: a Job writes to a shared volume, an init container builds before nginx starts, or the site is baked into an image. The findings compare them.
- **Images and access**: `kind load docker-image` with a tag other than `:latest`; on Docker Desktop it can fail with `content digest not found`, which has a documented workaround. Reach the site with `kubectl port-forward`, or a NodePort plus `extraPortMappings`.
- **dbt versions**: dbt Core v1 (Python, Apache 2.0), dbt OSS v2 (Rust, Apache 2.0) and dbt v2 (free but proprietary, and what `pip install dbt` installs). dbt's docs still send Postgres users to v1; DuckDB works on both, with gaps in v2. Unpinned `pip install dbt-core` switches to v2 on 2 February 2027, so pin it.
- **Runtimes**: dbt Core 1.12 supports Python 3.10-3.14, so not 3.15, which unpinned `python:3` images now use. Framework needs Node 18+ and is tested on 20 and 22.
- **Framework's future**: still supported, but its maintainer said in August 2025 that its use cases should eventually move to Notebooks 2.0 or Canvases. Last release March 2026, last commit May 2026.
