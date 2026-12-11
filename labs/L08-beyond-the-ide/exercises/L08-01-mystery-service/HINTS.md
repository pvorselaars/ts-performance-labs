# Hints (open one at a time)

<details><summary>Hint 1: a toolbox, by symptom</summary>

Run the entry file directly with Node flags (`main.ts` accepts `--profile --seconds N`, which loops the traffic so a tool has time to look):

| Symptom | Tool | Command |
|---|---|---|
| "Slow" (where is the CPU time?) | CPU profile | `npm run lab -- profile L08-01 --seconds 5 --cpu-prof`, then `npm run lab -- lines` |
| "Memory climbs" (what is kept?) | Heap snapshot on demand | `node --heapsnapshot-signal=SIGUSR1 labs/L08-beyond-the-ide/exercises/L08-01-mystery-service/main.ts --profile --seconds 20`, then `kill -USR1 <pid>` twice a few seconds apart |
| "Freezes" (what is the process doing *right now*?) | Diagnostic report | `node --report-on-signal --report-signal=SIGUSR2 --report-dir=. labs/.../main.ts --profile --seconds 20`, then `kill -USR2 <pid>`. Read the JSON: `javascriptStack`, `libuv`, `javascriptHeap` |
| "How busy is the garbage collector?" | GC trace | `node --trace-gc labs/.../main.ts --profile --seconds 5` |
| "Is it the loop?" | The harness's *loop stall* row | `npm run lab -- run L08-01` |

Find the process id with `pgrep -f main.ts`. Snapshots are large (hundreds of MB); delete them afterwards.
</details>

<details><summary>Hint 2: what each tool can and cannot see</summary>

A CPU profile shows where **time** goes, and nothing about what is *kept*. Run the CPU profile first and write down the top two entries: one is a line of your own code, the other is a Node built-in. Then notice that after fixing both the memory row still fails: that symptom has to come from a different tool. Compare the two heap snapshots (counts of `Array` and `Object`, and who retains them) or read the retained row after each change.
</details>

<details><summary>Hint 3: what to ask of each finding</summary>

For each of the three symptoms, answer: **what is the unit of cost** (one request? the number of requests so far? the size of the dataset?), and **what could the code do with that unit that costs less**? One of them blocks the thread even though no single line looks slow; for that one, ask what the Node API offers that does the same thing without holding the thread. Another does a perfectly reasonable thing for one request and forgets to *undo* it. The third is a loop over a list.
</details>
