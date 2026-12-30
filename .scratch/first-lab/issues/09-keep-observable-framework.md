# Do we keep Observable Framework?

Type: grilling
Status: resolved
Blocked by: none
Map: [The first lab](../map.md)

## Question

Observable Framework is still supported, but its maintainer expects its use cases to move to newer Observable products. Does the first lab still use it, and if not, what replaces it? See [How do dbt and Observable Framework run in a cluster?](03-dbt-and-observable-in-a-cluster.md).

## Answer

Yes. The first lab keeps Observable Framework, pinned to 1.13.4.

- **Why it is here**: to give something to look at and engage with soon. Framework is not a learning goal in itself. The current focus is the backend; D3.js is what the user wants to go deeper in over the medium term, and Framework makes D3 available in its pages.
- **D3 code** goes in plain JavaScript modules, so it can outlive Framework.
- **How much D3** the first page uses is left to [What should the overview of SSB look like?](06-overview-look.md).
- **The onboarding text** says in a sentence or two that Framework is in support mode.

Alternatives considered from their documentation, not tried:

- [Notebook Kit](https://github.com/observablehq/notebook-kit), the likely successor for static sites: open source (ISC) and able to run Python, R, Node.js and SQL at build time, but still labelled a Technology Preview.
- [Evidence](https://github.com/evidence-dev/evidence): open source (MIT) and builds a static site, but it does not serve the D3 goal as directly. Its Postgres and Parquet support was not confirmed.

**Effect on the map**: nothing is fixed past the first lab. The destination is now the first lab only, and a pattern for later labs is out of scope.
