# L09-03: Message feed - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `renders` | Median time | Allocated |
|---|---|---|---|
| Exercise | 12,200 | about 358 ms | about 16 MB |
| Solution | 260 | about 17 ms | about 3.5 MB |

## Root cause
The list says `track $index`: "row N is the same row as before". When a new message is added at the top, the message at index 5 is now a different message, so every one of the 200 rows receives a new input and, being `OnPush`, re-runs its template. 60 arrivals x 200 rows + the first 200 = 12,200.

## The fix
`track m.id`: "a row is the same row if it is the same message". When a message arrives, 199 rows keep their component and their input, and only one new component is created. 200 + 60 = 260.

## Take-aways
1. **`OnPush` does not save a list whose identity is the position.** The input *is* different for every row, as far as Angular can tell.
2. **`track` is the answer to "same row as before?"**; the right key is something that stays with the item when the list shifts.
3. **The time was not in the formatting itself.** 12,200 calls of a cheap function cost 360 ms because each also comes with the cost of updating a component and a DOM node.

## Go further
- Messages are also deleted from the middle. Compare `track $index` and `track m.id` for that.
- What would go wrong if two messages could share an id?
- This test only counts renders, not DOM nodes created. How would you count the DOM operations in a browser?

## Further reading
- [[46]](../../../../docs/READING-LIST.md#ref46): control flow and `track`.
- [[44]](../../../../docs/READING-LIST.md#ref44): `ChangeDetectionStrategy`.
