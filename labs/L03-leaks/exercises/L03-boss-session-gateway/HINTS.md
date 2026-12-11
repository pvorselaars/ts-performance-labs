# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

Only the **retained** budget fails, so the tool is a heap snapshot. Take one after two or three runs and sort by **Retained size**. There is more than one kind of large thing in there. Write each one down, and for each, open **Retainers** and note the first entry in the chain that is *your* code or a Node object (`Timeout`, `WeakMap`, a `system / Context`).
</details>

<details><summary>Hint 2: how to proceed</summary>

A retainer path ends at a root, but what holds a root's children can be *another* leak. If you fix a leak and the number barely moves, take a new snapshot and look at the **same objects** again: what keeps them now? Fixes that look right and do nothing are the signature of two leaks protecting each other.
</details>

<details><summary>Hint 3: how to know you are done</summary>

Run `npm run lab -- run L03-boss` and read the kept row: it should be near zero, not just lower. Then take one last snapshot: no object per session, of any kind, should remain. If you still see one per session, find out which `system / Context` or timer is holding it.
</details>
