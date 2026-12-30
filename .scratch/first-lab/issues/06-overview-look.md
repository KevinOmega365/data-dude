# What should the overview of SSB look like?

Type: prototype
Status: open
Blocked by: 01
Map: [The first lab](../map.md)

## Question

What does a person see and do on the page that gives an overview of what SSB publishes? How are around 3,800 tables and their paths shown so the overview is useful and interesting, given that one table can sit under several paths?

Raised by the SSB API research:

- Are tables counted by `subjectCode` (misses Immigration and Svalbard) or by path (counts many tables more than once)?
- Only the 3,795 active tables are shown; discontinued ones are not fetched. Decided in [What do we fetch, and what happens when we fetch again?](04-fetching.md).

Raised by [Do we keep Observable Framework?](09-keep-observable-framework.md):

- How much D3 does the first page use? The first lab does not have to use it heavily.
