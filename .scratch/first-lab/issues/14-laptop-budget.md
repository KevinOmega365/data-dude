# How much memory and disk may the lab use?

Type: grilling
Status: resolved
Blocked by: none
Map: [The first lab](../map.md)

## Question

How much memory and disk may the whole lab use on a laptop, does the YAML set requests and limits to match, and what does the README tell the reader to have free?

Raised by [How do you change one step and see the result quickly?](11-development-loop.md):

- Rebuilding an image under the same tag can leave older, untagged images on the laptop and in the kind node. Does the lab do anything about them, given that it does not suggest `docker system prune`?

## Answer

The lab is designed to fit in 4 GB of memory for Docker and 10 GB of free disk, and the README asks for exactly that. Every container sets a memory request and limit. Nothing has been measured yet: the first build should measure memory and disk, then correct the numbers here and in the README.

**Budget**

- **Expected use**: about 2-3 GB of memory and 4-6 GB of disk. These are estimates.
- **Why 4 GB**: Docker Desktop on Windows asks for 8 GB of system RAM, and WSL 2 may use half the laptop's memory by default. The lab should therefore run on an 8 GB laptop, though tightly with a browser and editor open.
- **Downloads**: the main images are about 0.75 GB compressed (kind node 383 MB, Postgres 18 169 MB, Node 24 slim 81 MB, nginx 64 MB, Python slim 43 MB), before Python and npm packages.

**Requests and limits**

| Container | Memory request | Memory limit | CPU request |
| --- | --- | --- | --- |
| Postgres | 256Mi | 512Mi | 100m |
| fetch | 128Mi | 256Mi | 100m |
| dbt | 256Mi | 512Mi | 100m |
| build-page | 512Mi | 1Gi | 250m |
| nginx | 32Mi | 64Mi | 50m |

- **No CPU limits**: they would only slow the Steps down.
- **Highest combined limit**: about 1.6 GiB, for Postgres, build-page and nginx together, because Steps run one at a time.
- **If a Step is killed in the first build**, raise its limit and keep the 4 GB total.

**Volumes**: claims of 1Gi for Postgres and 100Mi for the built site. The README says that kind's default storage does not enforce the size, while most cloud disks do.

**Leftover images**

- **On the laptop**: each Dockerfile has `LABEL project=data-dude`. This command removes only untagged images with that label, so other projects' images are safe. It is part of the final clean-up, and can be run whenever disk gets tight:

  ```
  docker image prune --filter label=project=data-dude
  ```

- **In the kind node**: left alone. kind turns off Kubernetes' automatic image clean-up, so old images stay until `kind delete cluster`. Code-only rebuilds add little, because unchanged layers are shared. If the node grows too large, recreate the cluster and run the Steps again.

**What the README shows**

- `docker stats --no-stream data-dude-control-plane` for the cluster's memory.
- `docker system df` for Docker's disk use, across all projects.
- `kubectl describe node` for the requests and limits Kubernetes has counted.
- One sentence saying that `kubectl top` shows use per pod but needs metrics-server, which the lab does not install.
- A troubleshooting note: `kubectl describe pod` shows `OOMKilled` when a container exceeded its memory limit, and a pod stuck in `Pending` with `Insufficient memory` means Docker has too little memory.

**Not chosen**: no limits at all (one faulty Step could starve the laptop), metrics-server (an extra install that needs a special setting on kind), pruning images inside the node (could remove images that `imagePullPolicy: Never` cannot pull again), and an exercise that gets a Step killed on purpose (the first lab already teaches a lot).
