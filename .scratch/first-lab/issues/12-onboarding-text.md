# What does the lab's README teach, and in what order?

Type: grilling
Status: open
Blocked by: 10, 11
Map: [The first lab](../map.md)

## Question

The commands and their order are decided in [What does the first lab look like in the repo, and how do you start it?](08-lab-layout.md). Around them, what does the lab's `README.md` explain at each part, what does it leave to links, and how does it serve both a first-time reader and someone coming back after a break?

Earlier answers already promise that the text covers:

- Postgres is overkill for this much data ([storage](05-storage-choice.md)).
- Observable Framework is in support mode ([Framework](09-keep-observable-framework.md)).
- A Secret is only encoded by default, Postgres reads the password only when its volume is first set up, and the shared site volume works because kind has one node ([running the steps](07-running-the-steps.md)).
- The tested kind version, pausing, and what clean-up leaves behind ([lab layout](08-lab-layout.md)).
- Forgetting to load a changed image runs old code, real deployments use a unique tag per version, the `kind load` workaround, and the optional page preview ([development loop](11-development-loop.md)).
- Testing a changed Step before loading it, and that real deployments often leave tests out of the image ([testing](13-testing-beyond-dbt.md)).
- What to have free, how to see actual use, unenforced volume sizes, removing leftover images, and what to do when memory runs out ([memory and disk](14-laptop-budget.md)).
