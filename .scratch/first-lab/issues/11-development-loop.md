# How do you change one step and see the result quickly?

Type: grilling
Status: open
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
