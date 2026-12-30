# data-dude

data exploration in ssb with kind, dbt and observable

## What I want from this project

A playground for Kubernetes and data engineering

A playground for SSB data [ssb.no](https://www.ssb.no/)

A demystitifation of cluster computing

An onboarding for

* Primarily
  * Kubernetes
  * dbt
  * Observable framework
* Secondarily
  * Cluster technologies (free open-source)
  * Data-Intensive Application (architecture)

## The feel

* Do a thing see a thing
* See it working

## It should be

* Easy to get on board
* Hand-on
* Grounded in good practice
* Useful
* Interesting
* Local, but portable

## What it should be

* A set of projects that can be spun up in kind
* Sufficient devloper onbaording: for human hop-on-hop-off development

## Where does it start

Finding out what data is available

<https://data.ssb.no/api/pxwebapi/v2/tables?lang=en>

A full vertical slice

* Fetch (Python)
* Persist (?)
* Transform (dbt)
* Visualize (Observable Framework)

Each horizontal can be iterated. For example, once the data is fetched, we can iterate on how to persist it for transform with dbt. We can iterate on the transform for visualizing and exploring with Observable.
