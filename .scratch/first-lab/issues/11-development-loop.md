# How do you change one step and see the result quickly?

Type: grilling
Status: resolved
Blocked by: 08
Map: [The first lab](../map.md)

## Question

After changing the code of one step (fetch, dbt or the page build), how does the change get into kind, and how does the person see the result quickly?

Raised by the dbt and Observable research:

- Reusing an image tag for a rebuilt image changes nothing in a pod that is already running. How are images tagged and loaded into kind?
- `kind load docker-image` can fail on Docker Desktop with `content digest not found`. How does the reader get past that?

Raised by [How do the steps run and hand over to each other in kind?](07-running-the-steps.md):

- Can a step also be run directly on the laptop, for example Observable Framework's preview, and how does it reach Postgres in the cluster?
- Framework reuses cached loader output. Each Job starts with a fresh container, so this only matters if the cache is copied into the image or the page is previewed on the laptop. How do we prevent it there?

Raised by [What does the first lab look like in the repo, and how do you start it?](08-lab-layout.md):

- What are the exact build and load commands for each Step's image, and which image names does the clean-up command remove? They have to work unchanged in PowerShell and Bash, from `labs/ssb-overview/`.

## Answer

You change a Step by repeating the commands from its first run, after deleting the old Job. Only the page also has a faster way: an optional live preview on the laptop. None of this has been run yet; the first build should check it.

**The loop**, from `labs/ssb-overview/`, shown for fetch:

```
docker build -t ssb-overview-fetch:dev fetch
kind load docker-image ssb-overview-fetch:dev --name data-dude
kubectl delete job fetch --ignore-not-found
kubectl apply -f fetch/job.yaml
kubectl logs -f job/fetch
```

| Step | Image | Folder and Job name |
| --- | --- | --- |
| Fetch | `ssb-overview-fetch:dev` | `fetch` |
| dbt | `ssb-overview-dbt:dev` | `dbt` |
| Page build | `ssb-overview-build-page:dev` | `build-page` |

- **Same commands every time**: they also work for the first run. `--name data-dude` is required, because kind otherwise looks for a cluster called `kind`. `kubectl logs` may need a second try if the pod has not started yet.
- **Fixed tag**: every run starts a new pod, which should use the image loaded last, so `job.yaml` never changes. The README says that real deployments use a unique tag per version.
- **`imagePullPolicy: Never`**: an image that was never loaded is reported as missing. Forgetting to load a *changed* image runs the old code without warning, and the README says so.
- **Clean-up**: `docker image rm ssb-overview-fetch:dev ssb-overview-dbt:dev ssb-overview-build-page:dev`. Rebuilding under the same tag can leave older, untagged images behind, which this does not remove. See [How much memory and disk may the lab use?](14-laptop-budget.md).

**If `kind load` fails** with `content digest not found`, the README gives kind's documented workaround in a short note. ARM laptops use `linux/arm64`. Git ignores `image.tar`.

```
docker image save --platform linux/amd64 --output image.tar ssb-overview-fetch:dev
kind load image-archive image.tar --name data-dude
```

If the first build hits this error, reconsider making the workaround the normal path.

**Previewing the page** (optional; needs Node on the laptop). From any folder:

```
kubectl port-forward service/postgres 5433:5432
```

Then, in a second terminal, from `build-page/`:

```
npm ci
npm run dev
```

- **Settings**: copy the committed `.env.example` (`PGHOST=localhost`, `PGPORT=5433`, empty `PGPASSWORD`) to `.env` and fill in the password. The data loader reads `.env` if it exists, with Node's `process.loadEnvFile`. In the cluster, the Job supplies the same variables. A file is used because PowerShell and Bash set variables differently.
- **Password on disk**: `.env` is ignored by Git, so there is still no password in the repo, but there is one in the reader's folder if they use the preview.
- **Port 5433** avoids a clash with a Postgres already on the laptop.
- **Old data**: Framework 1.13.4 reruns a loader in preview only when the loader's code changes, and a build reuses any cached output. `npm run dev` therefore deletes `src/.observablehq/cache` before starting. Restart the preview after rerunning fetch or dbt.
- **Image contents**: `build-page/.dockerignore` excludes the cache, `node_modules`, `dist` and `.env`.
- **Node version**: the README recommends 24, matching the image, and does not enforce it.
- **Finished** means built through the Job in kind, not only seen in the preview.

**Not chosen**: Skaffold or Tilt, and mounting source code into the cluster (they hide the sequence the reader is here to learn); a new tag per change (means editing `job.yaml` each time); running fetch or dbt on the laptop (needs a suitable Python version, and the results are in Postgres either way); previewing in a container (noticing saved files is often unreliable on Windows).
