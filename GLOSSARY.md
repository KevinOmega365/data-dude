# Data Dude

A hands-on place to learn Kubernetes and data engineering using open data from Statistics Norway (SSB).

## Language

**Lab**:
One self-contained, hands-on unit that takes SSB data from its source to something you can see.
_Avoid_: Project, slice, exercise

**Step**:
One part of a Lab that is started on its own, takes the previous step's result and leaves something you can look at.
_Avoid_: Stage, task, job (a Job is the Kubernetes resource that runs a Step)

**SSB table**:
One statistical table published by SSB, such as 10206. It is filed under one or more Paths.
_Avoid_: Table on its own (it could also mean a database table), dataset

**Folder**:
A named group in SSB's catalogue that holds SSB tables, other Folders, or both. The same Folder can appear in several places.
_Avoid_: Category, node

**Subject**:
A Folder at the top level of SSB's catalogue, such as "Agriculture, forestry, hunting and fishing".
_Avoid_: Topic, theme

**Path**:
The route from a Subject down to one Folder. It marks one place in SSB's catalogue.
_Avoid_: Place, position, location
