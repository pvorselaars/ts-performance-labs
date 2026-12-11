# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

`--analyze` groups the initial download by file. How many of the widget files are listed, and which does the login page actually call?
</details>

<details><summary>Hint 2: where to look</summary>

Bundlers remove code nobody uses ("tree-shaking"), but only code that is safe to remove. Look at what each widget file does *when it is loaded*, apart from defining its function.
</details>

<details><summary>Hint 3: which direction</summary>

There are at least two ways out: change how the app imports from the library, or change what loading a widget file does. Try both and compare the numbers. A third option lives in `package.json`; consider whether it is honest for this library.
</details>
