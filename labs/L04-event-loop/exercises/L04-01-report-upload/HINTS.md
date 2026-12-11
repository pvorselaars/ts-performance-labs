# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Time and allocation both pass: the work itself is not too slow. The failing row is **loop stall**, which is a measurement of *other people's* waiting time, so a CPU profile will only show you where the time goes inside this function, not who it hurts. The tool for this question is **event-loop delay**: `perf_hooks.monitorEventLoopDelay()` (that is what the harness uses), or a timer that fires every few milliseconds and records how late it ran.
</details>

<details><summary>Hint 2: where?</summary>

Take a CPU profile anyway (`npm run lab -- profile L04-01 --cpu-prof`, then `lines`). One line holds almost all the self time. Now compare it with the loop-stall number: is the longest stall about as long as the time spent on that line in a single call? What does that tell you about how many times the event loop got a turn while it ran?
</details>

<details><summary>Hint 3: why?</summary>

JavaScript on the event loop runs each piece of synchronous code to completion before anything else can run. `await` does not help if the work between two `await`s is itself long. The call that parses the whole upload is one single uninterruptible step. How could the same work be done as many *small* steps, with the loop getting a turn between them? What do you need to split on so that every piece is still valid JSON, and which function lets the event loop run before you continue?
</details>
