# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

The time budget failed by a wide margin; allocation is fine. That is CPU, so use a **sampling** profile (`npm run lab -- profile L01-02 --cpu-prof`) and sort by **self time**. A heap tool would show you nothing useful here.
</details>

<details><summary>Hint 2: where?</summary>

Look at the top frame's *name*. Not every frame is a JavaScript function: V8 reports regular-expression execution as its own frame, named after the pattern. Which pattern is it, and where in `workload.ts` is it used? (`npm run lab -- lines` can't place it on a source line, because the frame has no file.) Then time the validator on a few individual tags: which ones are slow, and what do they have in common?
</details>

<details><summary>Hint 3: why?</summary>

Take a tag of letters that ends in a character the pattern doesn't allow. The group `([a-z0-9]+-?)+` can split a run of n letters into pieces in many different ways, because the inner `+` and the outer `+` can both claim the same letters, and the optional hyphen never forces a boundary. When the final `$` fails, the engine backs up and tries every other split before it gives up. How many splits does a run of 10 letters have? 20? What does that do to a tag that is one character longer? Then ask how you could write the same language so that every letter can only be matched in one way.
</details>
