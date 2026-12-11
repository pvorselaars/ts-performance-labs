# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Read the counters: `serializations` is how often an update was turned into text, and `peakBufferedKB` is the most the send buffers held at one moment. An allocation profile (`--heap-prof`) shows what the 110 MB are.
</details>

<details><summary>Hint 2: where to look</summary>

Compare the number of updates with the number of times one was serialized, and ask what changes between one client and the next. For the buffers, look at what the server does when a client has not read what it was sent before.
</details>

<details><summary>Hint 3: what to watch out for</summary>

A slow client must still end up with the newest update: the checksum is the last update each client received. Dropping a client or never sending it anything would be a different behaviour.
</details>
