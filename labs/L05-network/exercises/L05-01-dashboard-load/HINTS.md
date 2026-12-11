# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Time is over budget and nothing else is. A CPU profile is almost all `(idle)`: the code is *waiting*, so the question is how the waits are arranged, not what is slow. In a browser you would look at the **network panel's waterfall**. Here, write down the requests `loadDashboard` makes, in order, and draw the timeline.
</details>

<details><summary>Hint 2: where?</summary>

Count the requests per dashboard and multiply by the 10 ms round trip: does it equal the time you measure? Now, for each request, ask: **what does it need before it can start?** Does `getPermissions` need the result of `getTeam`? Does any widget request need another widget?
</details>

<details><summary>Hint 3: why?</summary>

Only one request in the function actually depends on an earlier one: everything else just needs the user, which comes from the first call. Requests that don't depend on each other can all be in flight together. The stand-in network allows 6 at a time and queues the rest, like a browser does, so look closely at what the 12 widget requests cost even when they are all started at once. Is there a call in `api` that lets you ask for them differently?
</details>
