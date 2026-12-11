# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Four counters, and each is moved by a different thing. Make a list of the requests the page sends and group them by URL: which ones are asked for several times at the same moment, which ones come back unchanged, and which interceptor does work on every one of them?
</details>

<details><summary>Hint 2: where to look</summary>

Look at what the audit interceptor does per request and per response, and at the headers the API sends with the catalog and the configuration. An interceptor can answer a request itself, change it before it goes out, or share one request between several callers.
</details>

<details><summary>Hint 3: which direction</summary>

Any single fix helps and none of them is enough alone. A write is not safe to share or to cache, so look at the method before you do either. If the checksum changes, you have answered with something that was out of date.
</details>
