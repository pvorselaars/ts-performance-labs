# L06-01 - Solution

## What the profile shows
Measured with the harness, a raw `.cpuprofile` and `%HasFastProperties` (`--allow-natives-syntax`), on Node 24.22 (V8 13.6):

- **Harness output:** about 255 ms against a budget of about 70 ms, and about 124 MB allocated against a budget of 90 MB. Both failed.
- **Sampling:** the ranking loop `for (const a of accounts) total += a.score * 3 + a.age + a.plan` holds **61%** of samples; the two `delete`s hold **13%**; the garbage collector is about **12%**. The code that *looks* expensive is the smaller part: the cost has moved into the loop that reads the objects.
- **Object state:** `%HasFastProperties` on a returned account is **`false`**: V8 has switched it to *dictionary mode*, a per-object hash table. After the fix it is **`true`**.

## Root cause
V8 describes the objects of a program with **hidden classes** (shapes): objects created the same way share one, so a read such as `a.score` becomes a load at a fixed offset. `delete` of a property is not something a hidden class can describe cheaply, so removing a property that is not the *last one added* makes V8 give that object its own dictionary: the slow, hash-table form of property storage. Every account in this workload ends up as its own little hash table.

That has three costs, all visible here: every read in the loop is a hash lookup instead of a load; every dictionary is allocated separately (the extra 75 MB); and the garbage collector has more, larger objects to scan.

## Fix
Don't remove properties from existing objects; build the object you want to hand out:

```ts
return { id: account.id, score: account.score, age: account.age, plan: account.plan };
```

Every public account is created by the same literal, so they all share one hidden class and the loop is back to loads at fixed offsets. Median time drops from about 255 ms to about 22 ms, and allocation from about 124 MB to about 49 MB. The checksum is identical.

## Take-aways
1. **`delete` is an operation on the object's layout, not just on its contents.** It can turn a fast object into a slow one, and the slowness shows up later, wherever the object is read.
2. **A profile can point at the victim instead of the cause.** The loop was hot because of what happened to its input earlier.
3. **Prefer construction to mutation.** Build the object you need with one literal or class; set a property to `undefined` if you must keep the layout, or use a `Map` if keys come and go.
4. **Check object state directly:** `%HasFastProperties`, or `%DebugPrint`, under `--allow-natives-syntax`.

## Break your own fix
Building a new object copies the fields you list, so a field added to the type later is silently left out of the public view (an allow-list; usually what you want for secrets). Setting the field to `undefined` keeps the layout and is cheaper than copying, but the key is still there: `JSON.stringify` skips it, while `Object.keys` and `in` still see it. And on a handful of objects the effect is invisible: measure at the real volume.

## Go further
- Replace the `delete`s with `account.password = undefined; account.notes = undefined`. How do the time and `%HasFastProperties` compare with the original and with the fix?
- Delete only the *last* property that was added. Is the object still fast?
- Use object rest (`const { password, notes, ...rest } = account`). Where does it land between the other three?

## Further reading
- [[16]](../../../../docs/READING-LIST.md#ref16): "Fast properties in V8": what fast and dictionary modes are, and what pushes an object between them.
- [[35]](../../../../docs/READING-LIST.md#ref35): monomorphism and why uniform shapes make property access fast.
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading "self time" at a glance.
