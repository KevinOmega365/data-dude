# How much memory and disk may the lab use?

Type: grilling
Status: open
Blocked by: none
Map: [The first lab](../map.md)

## Question

How much memory and disk may the whole lab use on a laptop, does the YAML set requests and limits to match, and what does the README tell the reader to have free?

Raised by [How do you change one step and see the result quickly?](11-development-loop.md):

- Rebuilding an image under the same tag can leave older, untagged images on the laptop and in the kind node. Does the lab do anything about them, given that it does not suggest `docker system prune`?
