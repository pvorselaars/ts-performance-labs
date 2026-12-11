# L12-02: Widget requests - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, RxJS 7.8.2):

| Version | `backendRequests` | Median time |
|---|---|---|
| Exercise | 120 | about 34 ms |
| Solution | 48 | about 33 ms |

6 pages x 5 widgets x (3 GETs + 1 POST) = 120. After the fix: 6 pages x (3 GETs shared by five widgets + 5 POSTs) = 48.

## Root cause
Each widget asks for the same three GETs, and `HttpClient` sends one request per call. Nothing in the app knows that several callers want the same answer.

## The fix
An interceptor that, for GET requests only, keeps the observable of the request in flight for each URL and hands the same one to every caller who asks while it is still running (`shareReplay` with `refCount`, removed when the request ends). A request that arrives later starts a new one.

## What not to do
I tried de-duplicating **every** method by URL: the checksum is wrong, because five POSTs to `/api/views` collapse into one and four widgets never get their own receipt. A POST is an action, not a question; the interceptor must leave it alone.

## Take-aways
1. **De-duplicate questions, not actions.** GET (and only GET) is safe to share.
2. **An interceptor fixes it for every caller at once**, including code you cannot change.
3. **The checksum guards the behaviour.** A cheaper but wrong answer fails there.

## Go further
- The shared response object is the *same object* for all five widgets. What happens if one of them mutates it?
- This only shares requests that overlap in time. How would you also share them across the six page views, and when must that cache be thrown away?
- What happens to the other callers if the shared request fails?

## Further reading
- [[52]](../../../../docs/READING-LIST.md#ref52): interceptors.
- [[48]](../../../../docs/READING-LIST.md#ref48): `shareReplay`.
