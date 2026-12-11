# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

`--analyze` lists what is in the initial download. Which of the entries belong to the page that everybody opens, and which to pages most people never see?
</details>

<details><summary>Hint 2: where to look</summary>

How are the pages brought into the router? A page that is imported with a normal `import` at the top of the file is part of the entry's download, whether or not anyone navigates to it.
</details>

<details><summary>Hint 3: which direction</summary>

There is a form of import that the bundler turns into a separate file, fetched when the line runs. The router already awaits the page, so it can wait for a download as well. Check `--analyze` after each page you move: one page alone is not enough to pass.
</details>
