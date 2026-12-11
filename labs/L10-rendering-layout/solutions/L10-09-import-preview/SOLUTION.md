# L10-09: Import preview - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | Median time | Longest event-loop stall |
|---|---|---|
| Exercise | about 54 ms | about 53 ms |
| Solution | about 55 ms | about 5 ms |

The total work is the same, which is why the time is the same. The solution cuts it into pieces.

## Root cause
`load` is an `async` function with no `await` in it, so it behaves like a plain function: all 40,000 lines are parsed in one run of the JavaScript thread. Nothing else can run during that time, and in a browser that includes input handling and painting. Making a function `async` does not make it yield.

## The fix
Process the lines in chunks of 2,000 and give the event loop a turn between chunks (`await new Promise((r) => setImmediate(r))` here; in a browser, `scheduler.yield()` where available or `setTimeout(0)`). The longest piece of uninterrupted work is now one chunk, about 5 ms, and the result is the same.

## Take-aways
1. **A long task is a stall for everybody.** The time of the whole job can stay the same and the page still feels different.
2. **`async` is not a yield point.** Only an `await` on something that really gives up the thread is.
3. **Chunk size is a trade-off.** Smaller chunks give more turns and more overhead.

## Go further
- Try chunks of 200 and of 20,000. Which numbers change, and which don't?
- Move the parsing into a `worker_threads` Worker (in a browser, a Web Worker). What does it cost to send the result back?
- Show progress ("12,000 of 40,000") between chunks. What does that need to be correct?

## Further reading
See the Lab 4 and Lab 10 entries of the [reading list](../../../../docs/READING-LIST.md).
