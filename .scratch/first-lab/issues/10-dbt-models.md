# Which dbt models turn the raw pages into what the overview needs?

Type: grilling
Status: open
Blocked by: 05, 06
Map: [The first lab](../map.md)

## Question

Which dbt models lie between the raw pages and the overview page, what is one row in each, and what do the final tables contain?

Raised by [What should the overview of SSB look like?](06-overview-look.md):

- The page needs the folder tree, the number of distinct tables in each folder, the tables in each folder, and every path of each table. Which of these does dbt work out, and which does the page?
- 194 folders have several parents (measured with discontinued tables included), so a folder ID does not identify one position in the tree. What does?
- What do we call the things in the tree (subject, folder, path)? Settle the terms in `GLOSSARY.md`.

Raised by [What does the SSB catalogue API give us, and what are its limits?](01-ssb-catalogue-api.md):

- Table 04197 has the update date `0003-10-13`. Is it cleaned, kept or flagged?

Raised by [How do the steps run and hand over to each other in kind?](07-running-the-steps.md):

- The page shows when its data was fetched. How does the fetch time get from the raw pages to the final tables?
