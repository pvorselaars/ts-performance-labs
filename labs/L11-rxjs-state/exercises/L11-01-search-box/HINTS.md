# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Two counters, two questions: how many requests does one *typing session* make, and what is still subscribed when the page is destroyed? The `tracked()` wrapper in the file counts live subscriptions; use the same idea on anything you add.
</details>

<details><summary>Hint 2: where to look</summary>

Read `ngOnInit`. What happens each time the user types a character, and what happens to the previous query's work when the next one starts? Then ask what ends each long-lived stream you find.
</details>

<details><summary>Hint 3: which direction</summary>

There are three separate problems: too many queries *started*, older queries *not replaced* by newer ones, and nothing that *ends* the streams when the component does. Each has its own operator. After each change, read **both** counters: fixing one does not fix the others.
</details>
