# L10-07: Address lookup - Solution

## What the measurements show
Counters over one run (8 postcodes, typed one character at a time, 1 ms apart), measured three times in this repository's harness with identical results:

| Version | `backendRequests` | `staleResponses` |
|---|---|---|
| Exercise | 48 | 40 |
| Solution | 8 | 0 |

## Root cause
Every `valueChanges` emission starts a request: six per postcode, five of them for incomplete postcodes that the server answers with 404. The code guards against showing a stale answer, but only *after* the answer has travelled, so the request is still sent and handled.

## The fix
`debounceTime(15)` waits for a pause in typing; `filter` drops values that are not a complete postcode; `switchMap` cancels the request in flight when a new value arrives, so an old answer can never arrive late.

## Which part does what
I did not measure the three operators separately. On this input, with 1 ms between keystrokes, the filter alone would also give 8 requests, because only the sixth character makes a complete postcode. The debounce matters when a user pauses mid-code or edits a complete postcode, and `switchMap` matters when answers can arrive out of order; this workload does not exercise those cases, so try them in *Go further*.

## Take-aways
1. **Decide when a value is worth a request**: validity, debounce, and distinct values.
2. **Cancel, don't ignore.** `switchMap` stops the request; a guard only hides its result.
3. **Timing-based fixes need a settle time in the test.** The 15 ms debounce works here because the driver waits 40 ms; a real keyboard is slower than the 1 ms in this simulation.

## Go further
- Add `distinctUntilChanged()`. Which input sequence does it help with?
- Make the server answer slower for longer postcodes, so responses arrive out of order. Which version shows the wrong address?
- Use `updateOn: 'blur'` for the control instead, and compare.

## Further reading
See Levels 10 and 11 in [the reading list](../../../../docs/READING-LIST.md).
