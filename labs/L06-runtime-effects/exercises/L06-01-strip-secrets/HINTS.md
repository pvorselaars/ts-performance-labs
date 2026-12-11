# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Both budgets failed. Start with a **sampling** CPU profile (`npm run lab -- profile L06-01 --cpu-prof`) and `npm run lab -- lines`. Notice which line holds the most samples: is it the line that does the removal, or a different one?
</details>

<details><summary>Hint 2: where?</summary>

Most of the time is in the *ranking* loop, not in the code that changes the objects: three property reads per account. Reads like these are normally almost free. What would V8 have to know about an object to read `.score` in a single instruction, and what might the earlier step have done to that knowledge? Look at how the objects are modified before the loop sees them.
</details>

<details><summary>Hint 3: why?</summary>

Run Node with `--allow-natives-syntax` and call `%HasFastProperties(obj)` on an account before and after `toPublic` (in a scratch file). What do you see? Objects normally have a *layout* (hidden class) shared by every object built the same way, which makes reads fast. What kind of storage does V8 fall back to when it can no longer describe an object by a layout? What else could produce an object without the two fields, and without ever having had them?
</details>
