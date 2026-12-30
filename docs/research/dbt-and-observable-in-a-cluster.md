# How dbt and Observable Framework run in a cluster

Researched 2026-12-30 from official docs, source repositories and package registries. Nothing was installed or run: YAML and commands here are untested sketches. "Inference" marks my reasoning from cited facts; "Unconfirmed" marks what I could not verify.

## Summary

- **Both tools are batch programs, not servers.** dbt runs, changes tables and exits. Framework builds a folder of static files and exits. In Kubernetes that means a **Job** for each, plus a small web server **Deployment** and **Service** for the finished site.
- **Data is read at build time.** Framework's data loaders run during the build and save snapshots. A page view only downloads those files. New dbt results do not appear until the site is rebuilt.
- **"dbt Core" is no longer one obvious thing.** Since September 2026 there are three choices: dbt Core v1 (Python, Apache 2.0), dbt OSS v2 (Rust, Apache 2.0), and dbt v2 (free to use, proprietary licence). `pip install dbt` now gives the proprietary one.
- **Storage affects the dbt choice.** DuckDB works with v1 and v2. Postgres is documented for v1 only.
- **Framework is in support mode.** It is ISC-licensed and still works, but its maintainers put their effort elsewhere and want its use cases to migrate eventually.
- **Python 3.15 on the laptop is outside dbt v1's supported range** (up to 3.14). Containers avoid this if the image tag is pinned.
- **On Windows with Docker Desktop**, `kubectl port-forward` or a kind port mapping reaches the site. Node IP addresses do not work. Local images go in with `kind load docker-image`.

## Versions, status and licences

| Tool | Current release | Licence | Status |
| --- | --- | --- | --- |
| dbt Core v1 | 1.12.8, 2 Dec 2026 [1] | Apache 2.0 [1] | Maintained. 1.13 will be the last 1.x minor version, with critical support expected for "several (3-5) years" and no fixed end date [2] |
| dbt OSS v2 | 2.0.15, 3 Dec 2026 [3] | Apache 2.0 [2] | Active. v2.0 went GA on 14 Sep 2026 [4] |
| dbt v2 (formerly Fusion) | 2.0.20, 15 Dec 2026 [5] | dbt Product Licensing Agreement, proprietary [2][5] | Active, and the distribution dbt Labs recommends [2] |
| dbt-duckdb (v1 adapter) | 1.12.0, 14 Dec 2026 [6] | Apache 2.0 [6] | Active: commits the day before this was written [7] |
| dbt-postgres (v1 adapter) | 1.11.0, 16 Jul 2026 [8] | Apache 2.0 (repository) [9] | Maintained by dbt Labs [10] |
| Observable Framework | 1.13.4, 2 Mar 2026 [11] | ISC [12] | Support mode, see below |
| kind | 0.33.0, 26 Aug 2026; defaults to Kubernetes 1.37.0 [13] | Apache 2.0 [14] | Active |

### dbt: three choices

The `dbt-labs/dbt-core` repository is now `dbt-labs/dbt`. Its `main` branch holds the Rust rewrite, and the Python version lives on `1.latest` [15]. dbt Labs says the name "dbt Core" no longer applies to any v2 distribution [2].

| | dbt Core v1 | dbt OSS v2 | dbt v2 |
| --- | --- | --- | --- |
| Install | `dbt-core` plus an adapter | `dbt-oss` | `dbt` |
| Open source | Yes | Yes | No, but free without an account [2] |
| Runtime | Python | Single binary, no Python runtime needed [15] | Same engine plus proprietary features [2] |
| DuckDB | Yes, `dbt-duckdb` | Yes, with gaps | GA, command line only [16] |
| Postgres | Yes, `dbt-postgres` | Not listed | Not in the adapter table; docs say it "still install[s] v1" [16][17] |

- **The map's "free and open source" rule** fits v1 and dbt OSS. The full dbt v2 is free but not open source.
- **Postgres on v2 is unclear.** The networking page lists a Postgres driver [18], but the adapter status table does not list Postgres [16]. Treat it as unsupported. I did not find a published date for support.
- **DuckDB on v2 has gaps.** Some `dbt-duckdb` features are missing. The bundled driver cannot load DuckDB extensions, and the docs name `parquet` as an example. Models that call `read_parquet()` or `read_json()` directly may produce type warnings or compile errors [19]. The tracking issue showed 11 of 19 items done [20]. Whether plain Parquet reads work with the bundled driver is unconfirmed.
- **v2 downloads its database driver on first use** from dbt's CDN [18]. The DuckDB page instead calls its driver "built-in" [19], so whether DuckDB needs that download is unconfirmed. `dbt system install-drivers` can fetch drivers ahead of time [18], for example while building the image.
- **Pin versions.** From 2 February 2027, an unpinned `pip install dbt-core` on its own installs dbt OSS v2. Unpinned Snowflake, BigQuery and Redshift adapters switch to the full v2. DuckDB and Postgres adapters keep installing v1 [17].

### Observable Framework: supported, not the focus

Framework maintainer Mike Bostock wrote in August 2025 [21]:

> our goal is that use cases currently supported by Framework should eventually migrate to Notebooks 2.0 and/or Canvases. Framework will continue to work and be supported, and as an open-source project can always be extended by the community, but our development efforts are currently focused on Notebooks and Canvases.

The release pace matches: one release in 2025 after January (1.13.3 in April), then 1.13.4 in March 2026 [11]. The last commit on `main` was 15 May 2026 [22]. The repository is not archived, and I found no end-of-life date or newer official statement.

The successor for static sites is Notebook Kit, an open-source generator that builds sites from notebooks [23]. I did not evaluate it.

Observable Cloud, a hosting product, stopped accepting new instances in April 2025 [24]. That does not affect self-hosting.

## Python and Node versions

| Where | Version facts |
| --- | --- |
| dbt Core 1.12 | Python 3.10 to 3.14 [25] |
| dbt Core 1.13 (prerelease) | Python 3.11 to 3.14 [25] |
| dbt-duckdb 1.12.0 | Python 3.11 or later; lists 3.11 to 3.14 [6] |
| dbt OSS and dbt v2 from PyPI | Python 3.10 or later to install; Windows x64 and Linux glibc builds, no Alpine (musl) build [3][5] |
| Framework | Node 18 or later [11]; its CI tests Node 20 and 22, on Linux and Windows [26] |
| Node itself | 22 is supported to April 2027, 24 to April 2028, 26 to April 2029. Node 18 and 20 are no longer in the supported table [27] |

- **Outside containers:** dbt Core v1 on the laptop's Python 3.15 is unsupported. The packages set no upper limit [1], so pip may try anyway; whether it works is unconfirmed. Use a separate Python 3.13 or 3.14 for local v1 runs. The v2 packages use Python's stable ABI [3][5], so they should install on 3.15 (inference).
- **Inside containers:** the laptop's Python is irrelevant, but the unpinned tags `python:3` and `python:slim` now mean Python 3.15 [28]. Use something like `python:3.13-slim`.
- **Node trade-off:** Node 22 is the newest version Framework's CI tests but has about four months of support left. Node 24 lasts longer and satisfies the declared minimum, but I found no CI coverage for it.
- **Windows data loaders:** `.py` loaders call `python3` and `.sh` loaders need `sh` [29][30]. Those names may not exist on Windows. Running Framework in a Linux container avoids the question.

## dbt in Kubernetes

The dbt docs index has no page mentioning Kubernetes [31]. The pattern below follows from how dbt and Jobs behave.

### Image

- **Ready-made:** dbt Labs publishes `ghcr.io/dbt-labs/dbt-core`, with tags up to 1.12.8, but it contains no database adapter [32][33]. The newest `ghcr.io/dbt-labs/dbt-postgres` tag I saw was from the 1.9 series [33]. I found no public dbt-duckdb or v2 image under `dbt-labs` on that registry.
- **Official Dockerfile:** it builds on a slim Debian Python image, sets `dbt` as the entrypoint and can add a third-party adapter [32]. It also installs compilers and builds Git from source, more than a small lab needs.
- **Own image (simplest for a lab):** a slim Python base, two pinned packages and the dbt project copied in.

```dockerfile
FROM python:3.13-slim
RUN pip install --no-cache-dir dbt-core==1.12.8 dbt-duckdb==1.12.0
WORKDIR /lab
COPY . .
ENV DBT_PROFILES_DIR=/lab
ENTRYPOINT ["dbt"]
```

dbt Core 1.12 depends on a package that downloads its prebuilt file from GitHub during `pip install` [1][34], so building the image needs access to GitHub as well as PyPI.

### Running it as a Job

A Job runs a pod until it finishes. dbt fits because it returns exit code 0 only on success [35], which is how Kubernetes tells success from failure. `dbt build` runs models, tests, snapshots and seeds in dependency order, and a failed test skips whatever depends on it [36].

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  generateName: dbt-build-
spec:
  backoffLimit: 0
  ttlSecondsAfterFinished: 3600
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: dbt
          image: lab-dbt:0.1.0
          args: ["build"]
```

This omits storage: add a volume for DuckDB or Parquet, or connection settings for Postgres.

- **Retries:** the default is six [37]. A broken model fails the same way each time, so `backoffLimit: 0` shows the error sooner. `restartPolicy: Never` keeps the failed pod available for its logs [37].
- **Running it again:** a Job's pod template cannot be changed after creation [37]. Either delete the old Job first, or use `generateName` with `kubectl create` (not `apply`).
- **May run twice:** Kubernetes warns that even a single-run Job can occasionally start twice [37], so models should be safe to rerun.
- **Order:** Jobs have no built-in "run after that Job" setting (inference from the Job docs). By hand, use `kubectl wait --for=condition=complete job/<name>` between steps. Alternatively, put the steps in one pod as init containers, which run one after another and stop on failure [38]. Separate Jobs are easier to see and rerun; one pod shares files more easily.
- **Settings:** put passwords in a Secret and read them in `profiles.yml` with dbt's `env_var()` [60].
- **Lost output:** dbt writes `target/` and `logs/` in the container, and these vanish with the pod unless they are on a volume.
- **Telemetry:** on by default. For v2, `DO_NOT_TRACK=1` or `DBT_ENGINE_SEND_ANONYMOUS_USAGE_STATS=false` turns it off [39]. I did not check the v1 variable name.

### Where storage changes this

- **Postgres:** a server reached over the network. The dbt Job and site build need only a Service name and password.
- **DuckDB or Parquet files:** both Jobs must mount the same volume. kind's default storage class is `standard`, using local paths on the node, and deletes data when the claim is deleted [40]. `ReadWriteOnce` allows several pods on the *same node* [41], so sharing works on a one-node kind cluster but may not on a multi-node Azure cluster.
- **Losing the cluster:** data stored inside the kind node disappears with it (inference). kind's `extraMounts` can keep it in a laptop folder [42], but that is a kind-only setting.

## Observable Framework in Kubernetes

### Data loaders and the build

- A **data loader** is a script named after the file it makes: `tables.json.py` prints `tables.json` to standard output. Python, JavaScript, SQL tools and any executable work, provided the interpreter and libraries are installed [29].
- `npm run build` runs each loader that a page refers to, then writes HTML, JavaScript and data to `dist`. Data files get a content hash in the name, such as `quakes.99da78d9.json` [29][43].
- File names in `FileAttachment("...")` must be literal text, because Framework finds loaders by reading the code, not running it [43].
- If any loader fails, the whole build fails [29], so the Job fails too.

### When data is read

| Moment | What happens |
| --- | --- |
| Build | Loaders query the database or files and save snapshots |
| Page view | The browser downloads the snapshots; it needs no database access [29] |
| SQL on a page | Runs in the *browser* using DuckDB-Wasm, against files shipped with the site [44] |
| Preview (`npm run dev`) | Loaders run when first needed, and again when the loader's code changes [29] |

A page can fetch live data with `fetch` [29], but that needs an API, since a browser cannot query Postgres directly.

**The cache trap.** Framework saves loader output in `src/.observablehq/cache`. A build reuses anything there without checking its age [29]. Preview checks only whether the *loader script* changed, not the data behind it. If the cache is copied into the image or kept on a volume, a rebuild after dbt can silently show old data. Exclude it in `.dockerignore`, or delete it before each build.

**Internet access.** The build downloads browser libraries from jsDelivr unless cached [45]. Pages also load a font from Google Fonts by default; `globalStylesheets` changes that [30][46].

**Database file versions.** Framework 1.13.4 ships DuckDB-Wasm 1.29.0 [47], while the current DuckDB Python package is 2.0.1 [48]. Whether that browser version can open a `.duckdb` file written by 2.0.1 is unconfirmed. Having the loader output Parquet, CSV or JSON avoids depending on it.

### Image

I found no official Framework image. A build image needs Node, the npm packages, and whatever the loaders use. With Python loaders that means both Node and Python: for example `node:24-slim` plus Python. Loaders in JavaScript keep it to one runtime.

### Serving a rebuilt site

The docs say `dist` can be hosted by any static web server [49]. The preview server is a development tool; in a pod it would need `--host 0.0.0.0`, because it listens only on localhost by default [50].

| Pattern | How a rebuild reaches the browser | Good | Bad |
| --- | --- | --- | --- |
| **A. Build Job writes to a volume; nginx serves it** | Rerun the Job, refresh the page | Clear steps; "do a thing, see a thing"; web server stays up | Needs a shared volume; site is briefly incomplete during a build |
| **B. Init container builds; nginx serves from a temporary volume** | `kubectl rollout restart deployment/site` | No shared site volume; old pod serves until the new one is ready; standard Kubernetes | Build is hidden inside a Deployment; a failing build retries repeatedly; every pod restart that replaces the pod rebuilds |
| **C. Build the site into an nginx image** | Build image, load it, update the tag | Most common for static sites; easy rollback | `docker build` must reach the database, and the build step leaves the cluster |

C conflicts most with "every step in kind". A shows the most separate concepts; B has the safest update. These ratings are my judgement.

Details that matter:

- **Pattern A output folder:** Framework deletes the whole output folder before building [51]. If `dist` is itself the mounted volume, removing a mount point is likely to fail (inference). Build to a normal folder, then copy into the volume.
- **Page addresses:** Framework writes `foo.html` but links to `/foo` by default [30][51]. nginx needs `try_files $uri $uri.html $uri/ =404;`, or set `preserveExtension: true` in Framework.
- **Restarting a Deployment:** it rolls out only when its pod template changes [52]. Loading a new image under the *same tag* therefore changes nothing by itself. Use a new tag, or `kubectl rollout restart`.

## Getting local images into kind

kind nodes have their own image store, so an image built with Docker must be loaded:

```shell
docker build -t lab-dbt:0.1.0 ./dbt
kind load docker-image lab-dbt:0.1.0
```

- **Do not use `:latest`.** Kubernetes then always tries to pull from a registry and fails for a local-only image. Use a specific tag, or set `imagePullPolicy: IfNotPresent` or `Never` [53].
- **Docker Desktop problem to expect:** with Docker's containerd image store, loading can fail with `content digest ... not found`. kind documents a workaround: `docker image save --platform linux/amd64 --output image.tar <image>`, then `kind load image-archive image.tar` [54].
- **Alternative:** a local registry container. kind supplies a setup script [55]. It is closer to how Azure would work (build, push, pull) but adds another part to run.

## Reaching the site from the laptop

Docker Desktop runs containers in a Linux VM, so kind node IPs are not reachable from Windows [56].

| Method | Setup | Notes |
| --- | --- | --- |
| `kubectl port-forward service/site 8080:80` | None | Works on any cluster, including Azure. Stops when the pod it chose ends, so it must be rerun after a rollout [57] |
| NodePort plus `extraPortMappings` | Lines in the kind config, set when the cluster is created | Permanent `localhost` address; the mapping is kind-only [42] |
| Ingress or Gateway with `cloud-provider-kind` | Extra program | Closest to a real deployment. On Windows it needs an administrator shell, and its README still calls it "very alpha" [58] |

Kubernetes now recommends Gateway over Ingress. Ingress remains stable but gets no new features [59].

With pattern A, `port-forward` keeps working across rebuilds because the nginx pod is not replaced.

## Decisions this leaves open

1. **Which dbt?** v1 (Python, both storage options, final minor version coming) or dbt OSS v2 (current generation, no documented Postgres support, DuckDB gaps). Storage comes first: choosing Postgres effectively chooses v1.
2. **Is Framework still the right choice** given its support-mode status? It meets the lab's needs today; the risk is teaching a tool whose maintainers want its users to move on.
3. **Does "free and open source" exclude the full dbt v2?** Read strictly, yes.
4. **Serving pattern A or B?** And one pod with several steps, or one Job per step?
5. **Node 22 or 24** for the build image.

## Sources

1. dbt-core on PyPI: https://pypi.org/project/dbt-core/1.12.8/ (metadata: https://pypi.org/pypi/dbt-core/json)
2. dbt Licensing FAQ: https://www.getdbt.com/licenses-faq
3. dbt-oss on PyPI: https://pypi.org/project/dbt-oss/2.0.15/ (build list read from `_dbt_sa_build/assets.json` in the source package)
4. About dbt versions: https://docs.getdbt.com/docs/dbt-versions
5. dbt on PyPI: https://pypi.org/project/dbt/2.0.20/ (same method); licence text: https://www.getdbt.com/dbt-fusion-engine-license-agreement
6. dbt-duckdb on PyPI: https://pypi.org/project/dbt-duckdb/1.12.0/
7. dbt-duckdb repository: https://github.com/duckdb/dbt-duckdb
8. dbt-postgres on PyPI: https://pypi.org/project/dbt-postgres/1.11.0/
9. dbt-adapters repository: https://github.com/dbt-labs/dbt-adapters
10. Postgres setup: https://docs.getdbt.com/docs/local/connect-data-platform/postgres-setup
11. Framework on npm: https://www.npmjs.com/package/@observablehq/framework (metadata: https://registry.npmjs.org/@observablehq/framework)
12. Framework licence: https://github.com/observablehq/framework/blob/main/LICENSE
13. kind 0.33.0 release: https://github.com/kubernetes-sigs/kind/releases/tag/v0.33.0
14. kind repository: https://github.com/kubernetes-sigs/kind
15. dbt repository README: https://github.com/dbt-labs/dbt
16. Supported data platforms: https://docs.getdbt.com/docs/supported-data-platforms
17. dbt namespace migration: https://docs.getdbt.com/docs/dbt/dbt-namespace-migration
18. dbt v2 networking requirements: https://docs.getdbt.com/docs/local/dbt-networking-requirements
19. DuckDB setup: https://docs.getdbt.com/docs/local/connect-data-platform/duckdb-setup
20. DuckDB on v2 tracking issue: https://github.com/dbt-labs/dbt/issues/14393
21. Status of Framework, maintainer reply: https://github.com/observablehq/framework/discussions/2022
22. Framework commits: https://github.com/observablehq/framework/commits/main
23. Notebook Kit: https://observablehq.com/notebook-kit/ (seen in search results only)
24. Observable Cloud deprecation: https://observablehq.com/release-notes/2025-04-15-deprecating-observable-cloud (seen in search results only)
25. dbt v1 Python compatibility: https://docs.getdbt.com/faqs/Core/install-python-compatibility
26. Framework test workflow: https://github.com/observablehq/framework/blob/main/.github/workflows/test.yml
27. Node.js release schedule: https://github.com/nodejs/Release
28. Python Docker image tags: https://github.com/docker-library/docs/blob/master/python/README.md
29. Framework data loaders: https://observablehq.com/framework/data-loaders (read from `docs/data-loaders.md` in the repository)
30. Framework configuration: https://observablehq.com/framework/config
31. dbt docs index: https://docs.getdbt.com/llms.txt (no match for "kubernetes" in titles or descriptions)
32. dbt v1 Docker files: https://github.com/dbt-labs/dbt/tree/1.latest/docker
33. dbt Labs container registry: `ghcr.io/dbt-labs/dbt-core` and `ghcr.io/dbt-labs/dbt-postgres` tag lists, read through the registry API
34. dbt-core-experimental-parser on PyPI: https://pypi.org/project/dbt-core-experimental-parser/ (build script in the source package)
35. dbt exit codes: https://docs.getdbt.com/reference/exit-codes
36. dbt build: https://docs.getdbt.com/reference/commands/build
37. Kubernetes Jobs: https://kubernetes.io/docs/concepts/workloads/controllers/job/
38. Init containers: https://kubernetes.io/docs/concepts/workloads/pods/init-containers/
39. dbt usage statistics: https://docs.getdbt.com/reference/global-configs/usage-stats
40. kind default storage class: https://github.com/kubernetes-sigs/kind/blob/main/pkg/build/nodeimage/const_storage.go
41. Persistent volume access modes: https://kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes
42. kind configuration: https://kind.sigs.k8s.io/docs/user/configuration/
43. Framework files: https://observablehq.com/framework/files
44. Framework SQL: https://observablehq.com/framework/sql
45. Framework imports: https://observablehq.com/framework/imports
46. Framework `config.ts`: https://github.com/observablehq/framework/blob/main/src/config.ts
47. Framework `duckdb.ts`: https://github.com/observablehq/framework/blob/main/src/duckdb.ts (same value at tag v1.13.4)
48. DuckDB on PyPI: https://pypi.org/project/duckdb/2.0.1/
49. Framework deploying: https://observablehq.com/framework/deploying
50. Framework getting started: https://observablehq.com/framework/getting-started
51. Framework `build.ts`: https://github.com/observablehq/framework/blob/main/src/build.ts
52. Kubernetes Deployments: https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
53. kind quick start, loading images: https://kind.sigs.k8s.io/docs/user/quick-start/#loading-an-image-into-your-cluster
54. kind known issues, loading images: https://kind.sigs.k8s.io/docs/user/known-issues/#unable-to-kind-load-docker-images
55. kind local registry: https://kind.sigs.k8s.io/docs/user/local-registry/
56. kind known issues, Docker Desktop: https://kind.sigs.k8s.io/docs/user/known-issues/#docker-desktop-for-macos-and-windows
57. kubectl port-forward: https://kubernetes.io/docs/reference/kubectl/generated/kubectl_port-forward/
58. cloud-provider-kind: https://github.com/kubernetes-sigs/cloud-provider-kind
59. Kubernetes Ingress: https://kubernetes.io/docs/concepts/services-networking/ingress/
60. dbt `env_var`: https://docs.getdbt.com/reference/dbt-jinja-functions/env_var
