# How do the steps run and hand over to each other in kind?

Type: grilling
Status: resolved
Blocked by: 03, 05
Map: [The first lab](../map.md)

## Question

Which Kubernetes resources run fetch, dbt and the Observable Framework site, how does a person start each step by hand, how does each step know its input is ready, and what do they see when a step works or fails?

Raised by the dbt and Observable research:

- How is the rebuilt site served: shared volume, init container or baked image?
- One Job per step, or one pod with several steps?
- Node 22 (tested by Framework, support ends April 2027) or Node 24 (longer support, no Framework testing found)?

Raised by [Which storage does the first lab use, and for what?](05-storage-choice.md):

- How is the Secret with the database password created, without committing the password to Git?
- How do fetch, dbt and the page build know that Postgres is ready? The page build needs it running too.

## Answer

Fetch, dbt and the page build are three separate Jobs, started by hand with plain `kubectl`. They hand over through Postgres, and nginx serves the finished site from a shared volume. The `kubectl` behaviour below has not been run yet; the first build should check it.

**Running**

- **One Job per step**, with the fixed names `fetch`, `dbt` and `build-page`, so each can be started, watched and rerun on its own. No wrapper script or Makefile: the commands are what the reader is here to learn.
- **Rerunning**: `kubectl delete job <name> --ignore-not-found`, then `kubectl apply -f ...`. The same commands work for a first run. The previous run's logs are lost.
- **Fail fast**: `backoffLimit: 0`, `restartPolicy: Never`, and no waiting code. One failure gives one failed pod and one log to read.
- **Postgres ready**: the StatefulSet has a readiness check, and the reader waits once with `kubectl rollout status statefulset/postgres`.
- **Password**: the reader creates the Secret with one `kubectl create secret` command and a password they choose, so no password file exists in the repo. The onboarding text mentions that a Secret is only encoded, not encrypted, by default, and that Postgres reads the password only when its volume is first set up.

**Handing over**

- Fetch creates its `raw` table if it is missing.
- dbt and the page build fail if their input is missing or empty, and the message names the step to run first.
- Older data is accepted. If you fetch again but skip dbt, or a dbt test fails partway, the page can still be built. The page therefore shows when its data was fetched, so dbt has to carry the fetch time through to the final tables.

**Building and serving the page**

- **Image**: Node 24, pinned, with the data loader in JavaScript so that only one runtime is needed. Framework's own tests cover Node 20 and 22, but support for 22 ends in April 2027. Fall back to 22 if the first real build hits a problem.
- **Serving**: the Job builds inside its own container and copies the site to the volume only after the build succeeds, so a failed build leaves the old site up. The site can be incomplete for a moment during the copy.
- **Limit**: the Job and nginx share a `ReadWriteOnce` volume. That works on one-node kind; on a cluster with several nodes, both pods must be on the same node or the volume must support sharing. The onboarding text says so.
- **Web server**: nginx starts after the first page build, because its volume is empty before that. Later runs only rerun the Job and refresh the browser.
- **Access**: `kubectl port-forward`, which works on any cluster and survives page rebuilds, because nginx is not restarted.

**What the reader sees**

After every step: follow the log, check the Job's status, look at the result.

| Step | In the log | Then look at |
| --- | --- | --- |
| Fetch | each page arriving, then the total | the raw pages, with a `psql` query |
| dbt | dbt's own list of models and tests | the final tables, with a `psql` query |
| Page build | files built, then "copied" | the page in the browser |

`psql` runs inside the Postgres pod through `kubectl exec`, so nothing extra is installed on the laptop. When a step fails, the Job shows as failed, its pod is kept, and the log ends with the reason. A failed fetch leaves the old raw pages in place.

**Not chosen**: one pod running all steps in order (they blur together, and changing the page would mean fetching again), building the site in an init container (hidden in a Deployment, retries repeatedly, and replacing the web pod would need Postgres), and baking the site into an image (moves the build out of the cluster).
