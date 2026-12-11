# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Count the validator calls for a single `setValue`. How many should one change cause, and how many do you get?
</details>

<details><summary>Hint 2: where to look</summary>

Angular already keeps each control's validity up to date when its value changes, and updates the parents. Look for code that does this *again*, from outside, and ask what it is for.
</details>

<details><summary>Hint 3: which direction</summary>

One field really does depend on another (the confirmation depends on the password). Revalidate that one, when that one's source changes, and nothing else.
</details>
