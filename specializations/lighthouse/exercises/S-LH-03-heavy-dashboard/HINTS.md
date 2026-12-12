# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Run it with `--page`, open DevTools, and use the Coverage panel (Command menu, "Show Coverage") on a reload: it shows, per script, how many bytes ran.
</details>

<details><summary>Hint 2: where to look</summary>

Look at what `dashboard.js` actually calls, and compare it with what each library offers.
</details>

<details><summary>Hint 3: what to watch out for</summary>

Making the scripts `defer` or `async` does not change what is downloaded, and the dashboard script runs right after them, so reordering alone breaks the page (the checksum fails).
</details>
