# What does the first lab look like in the repo, and how do you start it?

Type: grilling
Status: resolved
Blocked by: 07
Map: [The first lab](../map.md)

## Question

What folders and files make up the first lab, which kind cluster and namespace does it run in, and what commands take a person from a fresh clone to a running lab and back to a clean laptop?

## Answer

The lab lives in `labs/ssb-overview/`, with one folder per running part. It runs in the `ssb-overview` namespace of a kind cluster called `data-dude`. The commands below have not been run yet; the first build should check them.

**Folders**

```
labs/ssb-overview/
  README.md
  namespace.yaml
  postgres/     StatefulSet, Service
  fetch/        Python code, Dockerfile, job.yaml
  dbt/          dbt project, Dockerfile, job.yaml
  build-page/   Framework site, Dockerfile, job.yaml, site-volume.yaml
  web/          nginx Deployment, Service
```

- **Step folders** are named after their Jobs and hold everything about that Step.
- **The site's volume claim** is in `build-page/`, because the page build needs it before nginx exists.
- **Applying YAML**: `postgres/` and `web/` hold only Kubernetes YAML and are applied as folders. Files in the Step folders are applied by name, because `kubectl apply -f <folder>` would also read files such as `dbt_project.yml` and `package.json`.
- **Instructions**: the lab's `README.md` holds everything needed to run it; the root README only links to it. `tables-sample.json` stays at the root, unused by the lab.

**What the reader needs**: Git, Docker, kind and kubectl. Python, Node, dbt and `psql` run in containers. Commands are single lines that work unchanged in PowerShell and Bash.

**From a fresh clone to a running lab**, with every command run from `labs/ssb-overview/`:

| Part | Commands |
| --- | --- |
| Cluster | `kind create cluster --name data-dude`<br>`kubectl apply -f namespace.yaml`<br>`kubectl config set-context kind-data-dude --namespace=ssb-overview` |
| Postgres | `kubectl create secret generic postgres --from-literal=password=<yours>`<br>`kubectl apply -f postgres/`<br>`kubectl rollout status statefulset/postgres` |
| Fetch | build image, load into kind, `kubectl apply -f fetch/job.yaml`, look |
| dbt | build image, load into kind, `kubectl apply -f dbt/job.yaml`, look |
| Page build | `kubectl apply -f build-page/site-volume.yaml`, build image, load into kind, `kubectl apply -f build-page/job.yaml`, look |
| Web | `kubectl apply -f web/`<br>`kubectl rollout status deployment/web`<br>`kubectl port-forward service/web 8080:80`, then open `http://localhost:8080` |

Each image is built just before its Step, so the first result comes sooner. The build and load commands, including tags, belong to [How do you change one step and see the result quickly?](11-development-loop.md).

**Cluster setup**: no kind config file, because one node and port-forward need none. The Kubernetes version follows the reader's kind version, and the README names the kind version it was tested with.

**Not touching another cluster**: a reader's `kubectl` may also know real clusters.

- Every YAML file names its namespace, so applying one elsewhere normally fails because the namespace does not exist there. `namespace.yaml` is the exception.
- The default namespace is set on `kind-data-dude` by name, never with `--current`.
- The reader runs `kubectl config use-context kind-data-dude` when starting or coming back.

**Taking a break**: `docker stop data-dude-control-plane` should free the memory and keep the data. `docker start data-dude-control-plane` should bring the lab back, followed by the context check and a new port-forward.

**Back to a clean laptop**: `kind delete cluster --name data-dude` removes the cluster and its data, including any other lab in it. `docker image rm` then removes the images we built. Base images and Docker's build cache stay, because other projects may use them; the README says so and does not suggest `docker system prune`.

**Not chosen**: the lab at the repo root (crowded with a second lab), one `k8s/` folder (invites applying it all, which starts all three Jobs at once), a cluster per lab (makes the namespace almost pointless), and `--context` on every command (safest, but long and hard to read).
