# What is tested beyond dbt, and how are the tests run?

Type: grilling
Status: resolved
Blocked by: none
Map: [The first lab](../map.md)

## Question

The dbt tests are decided in [Which dbt models turn the raw pages into what the overview needs?](10-dbt-models.md). What, if anything, is checked in the fetch code, the page and the lab as a whole, and where do those checks run, given that the main path needs only Git, Docker, kind and kubectl?

## Answer

Fetch and the page's data logic get a few automated tests, each run with one Docker command inside the Step's own image. The lab as a whole is checked by a person following the README. None of this has been run yet; the first build should check it.

**Fetch tests** use made-up API responses, never the real SSB API or Postgres:

- It follows `next` links until there are none, and keeps every page unchanged.
- If a request fails partway, nothing is saved.
- If the number of distinct table IDs does not match `totalElements`, nothing is saved and the error says why.

Replacing the old pages in Postgres is a single transaction. It has no automated test; it is checked once by hand, by making it fail midway and seeing that the old pages are still there.

**Page tests** cover two plain functions, kept apart from the drawing code:

- **Nesting**: turns the `paths` rows into the tree D3 needs, with box areas adding up from the SSB tables filed directly in each Folder.
- **Filtering**: lists the SSB tables at or below a Path. Each appears once, and `js/js05` does not also match `js/js050`.

The map, panel and breadcrumbs are checked by eye, because a fault there is easy to see.

**Running them**, from `labs/ssb-overview/`, after building the image:

```
docker run --rm ssb-overview-fetch:dev python -m unittest
docker run --rm ssb-overview-build-page:dev node --test
```

- **Tools**: the test tools built into Python and Node, so there are no extra dependencies and nothing more to install on the laptop. No cluster is needed.
- **Files**: tests sit beside the code in `fetch/` and `build-page/` and are included in the images. The README says that real deployments often leave tests out.
- **In the README**: not part of the first run. They appear where the README explains changing a Step: build, test, load, rerun the Job. dbt needs no extra command, because its tests run in its Job.

**Checking the whole lab**: a person follows the README from a fresh clone, before the lab is called finished and again after changes to the commands or pinned versions.

- Every command works as written, in both PowerShell and Bash.
- Each Step shows the result the README promises.
- The number of SSB tables matches in the fetch log, the `catalogue` table and the page.
- Running dbt or the page build too early fails and names the Step to run first.
- A failed page build leaves the old site up.
- Pausing, resuming and clean-up work.

**Not chosen**: browser tests (a large download and much upkeep for one page), an end-to-end script (repeats the commands without showing whether the instructions make sense), tests during `docker build` (failures block the image and are buried in build output), tests as Kubernetes Jobs (more YAML, little new to learn), and GitHub Actions (another tool to maintain, and it would not check dbt or the cluster; easy to add later).
