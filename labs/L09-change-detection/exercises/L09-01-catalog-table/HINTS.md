# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

The profile is flat, so count instead. Add a counter next to the work you suspect (or read the `formatCalls` row) and compare it with what you expect: 400 products, one price each. Then ask *when* Angular runs the code that calls it.
</details>

<details><summary>Hint 2: where to look</summary>

Read the template, not the class. Which expressions in it are not plain property reads? Change one thing (the clock) and count the calls again: how many of them are about the clock?
</details>

<details><summary>Hint 3: which direction</summary>

The text shown for a product depends only on the product. If it is worked out where Angular runs the template, it is worked out again every tick. There are at least two ways to work it out only when the product changes; making the component `OnPush` is *not* one of them here, because the clock is part of this component's own template. Check that claim with the counter before you believe it.
</details>
