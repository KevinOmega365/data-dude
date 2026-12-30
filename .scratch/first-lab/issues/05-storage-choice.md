# Which storage does the first lab use, and for what?

Type: grilling
Status: open
Blocked by: 01, 02, 03, 09
Map: [The first lab and the pattern for later labs](../map.md)

## Question

Which of Postgres, DuckDB and Parquet does the first lab use, and what is each responsible for between fetch, dbt and Observable Framework?

Raised by the dbt and Observable research:

- Which dbt goes with the storage: Core v1 or OSS v2? Choosing Postgres effectively chooses v1.

Raised by the storage research:

- To test before relying on it: can Framework's browser DuckDB read Parquet written by DuckDB 2.0, and what does a second pod see when it opens a DuckDB file already in use?
- Is sharing one `ReadWriteOnce` volume between pods acceptable, given that it hides a problem on clusters with several nodes?
