# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Run with `--analyze`. The list is sorted by size: what is the biggest entry, and how does its size compare with the size of your own code?
</details>

<details><summary>Hint 2: where to look</summary>

Look at the `import` line at the top of the file. What does it ask the bundler to include, and what does the code actually use? The library is installed in more than one form: check which of them a bundler can take apart.
</details>

<details><summary>Hint 3: which direction</summary>

Import only the functions you use, from a form of the library that can be tree-shaken. After you pass, see how much smaller it can get if you write the eight calls with plain JavaScript, and decide whether that is worth it.
</details>
