# How do the steps run and hand over to each other in kind?

Type: grilling
Status: open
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
