# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Two counters fail, and they are different questions: how many requests reach the server, and how many bytes come back. Look at the response headers the stand-in server sends for each URL, and at what the request would need to carry to let it answer with less.
</details>

<details><summary>Hint 2: where to look</summary>

There are two separate things the server is telling you. One says "you don't need to ask me again for a while". The other says "ask me, but tell me which version you have, and I'll answer briefly if it is the current one". Which header is which, and which counter does each help?
</details>

<details><summary>Hint 3: which direction</summary>

A small cache in an interceptor, keyed by URL, that remembers the body, the validator and until when it is fresh. After you pass, switch off each of the two halves in turn and see which budget fails.
</details>
