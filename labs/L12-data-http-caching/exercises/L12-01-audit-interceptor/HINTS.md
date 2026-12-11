# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

The profile is mostly Angular's own HTTP code plus your interceptor, so count instead: how many times does the interceptor's body run, and how many times does each helper it calls run? `policyParses` is one of those counts; add your own next to anything else you suspect.
</details>

<details><summary>Hint 2: where to look</summary>

Read the interceptor line by line and ask of each one: does this depend on *this* request? What would it cost if it ran once instead of 1,200 times? How big is the data each line touches?
</details>

<details><summary>Hint 3: which direction</summary>

One of the lines handles a document much bigger than the responses. Fix that first and measure; then check whether the other work in the interceptor is needed by anything that is read afterwards.
</details>
