# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Five counters are over budget (or nearly), so read them one at a time and find which `valueChanges` subscription feeds each. Count how many times each subscriber runs for a single edit.
</details>

<details><summary>Hint 2: where to look</summary>

One subscriber does work for every field when one field changed. Two others call `setValue` on controls that notify everybody again. The last one starts a request for every keystroke and does not care about the answer's age.
</details>

<details><summary>Hint 3: which direction</summary>

Any single fix helps and none of them is enough alone. After each fix check the checksum: validation messages, derived prices, the saved draft and the address must all still be the same on screen.
</details>
