# How do Postgres, DuckDB and Parquet fit with dbt and Observable in kind?

Type: research
Status: claimed
Blocked by: none
Map: [The first lab and the pattern for later labs](../map.md)

## Question

For a small catalogue (about 3,800 tables with nested paths), how do Postgres, DuckDB and Parquet, alone or combined, work with dbt and Observable Framework inside kind? Cover the maturity of the dbt adapters, how Observable Framework reads from each, concurrent access and file locking between separate pods, what storage each needs in Kubernetes, memory use on a laptop, handling of nested JSON, what each teaches about Kubernetes, and how each would carry over to Azure. Report trade-offs; do not make the decision.
